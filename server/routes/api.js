const express = require('express');
const { GoogleGenAI } = require('@google/genai');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

const DAILY_LIMIT = 50;
const GEMINI_MODEL = 'gemini-3.5-flash';

// Simple in-memory store for guest IP rate limiting
const guestRateLimits = new Map();

// In-memory store for free-tier IP usage: IP -> { dateString, count }
const freeTierIpUsage = new Map();

// Utility to sleep
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

const callGeminiWithBackoff = async (emailText, isFreeTier = false) => {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const wordLimit = process.env.FREE_TIER_WORD_LIMIT || 50;
  
  const prompt = `Summarize the following email and return STRICTLY a JSON object with this exact schema:
{
  "summary": "A 2-3 sentence TL;DR summary",
  "action_items": ["Action item 1", "Action item 2"],
  "urgency": "Urgent" | "Normal" | "Low priority",
  "sentiment": "Positive" | "Neutral" | "Negative",
  "is_spam": boolean,
  "likely_ad": boolean,
  "bias_label": "None" | "Slight" | "High"
}
${isFreeTier ? `\nEnsure the summary is strictly under ${wordLimit} words.` : ''}

Email Content:
${emailText}
`;

  let delays = [1000, 2000, 4000];
  let attempt = 0;

  while (true) {
    try {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        }
      });
      return JSON.parse(response.text);
    } catch (error) {
      if (error.status === 429 && attempt < delays.length) {
        await sleep(delays[attempt]);
        attempt++;
      } else {
        throw error;
      }
    }
  }
};

router.post('/summarize-guest', async (req, res) => {
  try {
    const ip = req.ip || req.connection.remoteAddress;
    const { emailText } = req.body;
    
    if (!emailText) {
      return res.status(400).json({ error: 'Email text is required' });
    }

    // Allow 1 request per IP per 24 hours
    const lastRequestTime = guestRateLimits.get(ip);
    const now = Date.now();
    if (lastRequestTime && now - lastRequestTime < 24 * 60 * 60 * 1000) {
      return res.status(429).json({ error: 'Free trial limit reached. Please sign up to continue.' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
    }

    guestRateLimits.set(ip, now);
    const resultJson = await callGeminiWithBackoff(emailText, true); // Guests are free tier
    
    res.json({
      id: 'guest-' + Date.now(),
      ...resultJson,
      created_at: new Date().toISOString()
    });

  } catch (error) {
    console.error('Guest summarize error:', error);
    res.status(500).json({ error: 'Failed to generate summary.' });
  }
});

router.post('/summarize', authenticate, async (req, res) => {
  try {
    const { emailText } = req.body;
    if (!emailText) {
      return res.status(400).json({ error: 'Email text is required' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
    }

    const userId = req.user.id;
    const ip = req.ip || req.connection.remoteAddress;

    // Check tier
    const userStmt = db.prepare('SELECT tier FROM users WHERE id = ?');
    const userRow = userStmt.get(userId);
    const isFreeTier = userRow ? userRow.tier === 'free' : true;

    const today = new Date().toISOString().split('T')[0];

    // IP rate limit for free tier
    if (isFreeTier) {
      let usage = freeTierIpUsage.get(ip) || { dateString: today, count: 0 };
      if (usage.dateString !== today) {
        usage = { dateString: today, count: 0 };
      }
      if (usage.count >= DAILY_LIMIT) {
        return res.status(429).json({ error: 'IP rate limit reached for free tier. Please upgrade.' });
      }
      usage.count += 1;
      freeTierIpUsage.set(ip, usage);
    }

    // Check usage
    const countStmt = db.prepare(`
      SELECT count(*) as count FROM summaries 
      WHERE user_id = ? AND date(created_at) = ?
    `);
    const { count } = countStmt.get(userId, today);

    if (count >= DAILY_LIMIT) {
      return res.status(429).json({ error: 'Daily limit of 50 summaries reached.' });
    }

    // Call Gemini
    const resultJson = await callGeminiWithBackoff(emailText, isFreeTier);

    // Save to DB
    const insertStmt = db.prepare(`
      INSERT INTO summaries (user_id, original_email_text, summary_json)
      VALUES (?, ?, ?)
    `);
    const info = insertStmt.run(userId, emailText, JSON.stringify(resultJson));

    res.json({
      id: info.lastInsertRowid,
      ...resultJson,
      created_at: new Date().toISOString()
    });

  } catch (error) {
    console.error('Summarize error:', error);
    if (error.status === 429) {
      res.status(429).json({ error: 'Rate limit exceeded from Gemini API. Please try again later.' });
    } else if (error.name === 'SyntaxError') {
      res.status(500).json({ error: 'Failed to parse AI response. Try again.' });
    } else {
      res.status(500).json({ error: 'Failed to generate summary.' });
    }
  }
});

router.get('/history', authenticate, (req, res) => {
  try {
    const stmt = db.prepare('SELECT id, summary_json, created_at FROM summaries WHERE user_id = ? ORDER BY created_at DESC');
    const rows = stmt.all(req.user.id);
    
    const history = rows.map(row => ({
      id: row.id,
      ...JSON.parse(row.summary_json),
      created_at: row.created_at
    }));

    res.json(history);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch history' });
  }
});

router.get('/usage', authenticate, (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const countStmt = db.prepare(`
      SELECT count(*) as count FROM summaries 
      WHERE user_id = ? AND date(created_at) = ?
    `);
    const { count } = countStmt.get(req.user.id, today);

    res.json({ usage: count, limit: DAILY_LIMIT });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch usage' });
  }
});

module.exports = router;
