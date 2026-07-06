import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';
import { summarizeGuestEmail } from '../lib/api';
import SummaryCard from '../components/SummaryCard';

export default function Landing() {
  const [emailText, setEmailText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleTryIt = async (e) => {
    e.preventDefault();
    if (!emailText.trim()) return;
    
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await summarizeGuestEmail(emailText);
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col">
      <main className="flex-1">
        <div className="max-w-5xl mx-auto px-4 py-20 text-center">
          <h1 className="text-5xl font-bold tracking-tight text-zinc-900 mb-6">
            Conquer your inbox with AI
          </h1>
          <p className="text-xl text-zinc-600 mb-10 max-w-2xl mx-auto">
            Gistly uses Google's Gemini to instantly summarize long emails, extract key action items, and detect urgency. Never miss a deadline again.
          </p>
          <div className="flex items-center justify-center gap-4 mb-16">
            <Link to="/register" className="inline-flex items-center justify-center gap-2 bg-zinc-900 text-white px-6 py-3 rounded-lg font-medium hover:bg-zinc-800 transition-colors">
              Get Started for Free <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-zinc-200 p-8 text-left">
            <div className="flex items-center gap-2 mb-6">
              <Sparkles className="w-5 h-5 text-zinc-900" />
              <h2 className="text-lg font-semibold text-zinc-900">Try it now (No account needed)</h2>
            </div>
            
            <form onSubmit={handleTryIt} className="mb-8">
              <textarea
                value={emailText}
                onChange={(e) => setEmailText(e.target.value)}
                placeholder="Paste a long email here..."
                className="w-full h-40 p-4 border border-zinc-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-zinc-900 resize-none mb-4"
                disabled={loading}
              />
              <button 
                type="submit" 
                disabled={loading || !emailText.trim()}
                className="w-full bg-zinc-900 text-white py-3 rounded-lg font-medium hover:bg-zinc-800 disabled:opacity-50 transition-colors"
              >
                {loading ? 'Summarizing...' : 'Summarize Email'}
              </button>
            </form>

            {error && (
              <div className="p-4 bg-red-50 text-red-600 rounded-lg mb-8">
                {error}
              </div>
            )}

            {(loading || result) && (
              <div className="mt-8 border-t border-zinc-100 pt-8">
                <SummaryCard data={result} isLoading={loading} loadingText="Reading email..." />
              </div>
            )}
          </div>
        </div>

        <div className="py-20 bg-white border-t border-zinc-200">
          <div className="max-w-5xl mx-auto px-4 grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-12 h-12 bg-zinc-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-6 h-6 text-zinc-900" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Instant Summaries</h3>
              <p className="text-zinc-600">Get 2-3 sentence TL;DRs of the most convoluted email threads.</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-zinc-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-6 h-6 text-zinc-900" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Action Items</h3>
              <p className="text-zinc-600">Automatically extracts tasks so you know exactly what to do next.</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-zinc-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-6 h-6 text-zinc-900" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Smart Tagging</h3>
              <p className="text-zinc-600">Detects urgency and sentiment to help you prioritize your day.</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
