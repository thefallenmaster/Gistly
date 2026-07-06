import { useState, useEffect } from 'react';
import { summarizeEmail, getHistory } from '../lib/api';
import SummaryCard from '../components/SummaryCard';
import { Loader2 } from 'lucide-react';

export default function Dashboard() {
  const [emailText, setEmailText] = useState('');
  const [loading, setLoading] = useState(false);
  const [summaries, setSummaries] = useState([]);
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const history = await getHistory();
        setSummaries(history);
      } catch (error) {
        console.error('Failed to fetch history:', error);
      } finally {
        setInitialLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const handleSummarize = async (e) => {
    e.preventDefault();
    if (!emailText.trim()) return;

    const currentText = emailText;
    setEmailText('');
    setLoading(true);

    // Optimistic UI: Add skeleton card to the top
    const tempId = 'temp-' + Date.now();
    const tempSummary = {
      id: tempId,
      isLoading: true,
      isError: false,
    };

    setSummaries((prev) => [tempSummary, ...prev]);

    try {
      const result = await summarizeEmail(currentText);
      // Replace temp with result
      setSummaries((prev) => prev.map((s) => (s.id === tempId ? { ...result, isLoading: false } : s)));
    } catch (error) {
      // Mark as error
      setSummaries((prev) =>
        prev.map((s) => (s.id === tempId ? { ...s, isLoading: false, isError: true, error: error.message, originalText: currentText } : s))
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = async (id, text) => {
    // Set loading again
    setSummaries((prev) => prev.map((s) => (s.id === id ? { ...s, isLoading: true, isError: false } : s)));

    try {
      const result = await summarizeEmail(text);
      setSummaries((prev) => prev.map((s) => (s.id === id ? { ...result, isLoading: false } : s)));
    } catch (error) {
      setSummaries((prev) =>
        prev.map((s) => (s.id === id ? { ...s, isLoading: false, isError: true, error: error.message } : s))
      );
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-10">
        <h1 className="text-2xl font-bold text-zinc-900 mb-2">Summarize Email</h1>
        <form onSubmit={handleSummarize} className="relative">
          <textarea
            value={emailText}
            onChange={(e) => setEmailText(e.target.value)}
            placeholder="Paste raw email text here..."
            className="w-full h-40 p-4 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-900 resize-none shadow-sm"
            disabled={loading}
          />
          <div className="mt-4 flex justify-end">
            <button
              type="submit"
              disabled={loading || !emailText.trim()}
              className="flex items-center gap-2 bg-zinc-900 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-zinc-800 disabled:opacity-50 transition-colors"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? 'Summarizing...' : 'Summarize'}
            </button>
          </div>
        </form>
      </div>

      <div>
        <h2 className="text-xl font-bold text-zinc-900 mb-6">Recent Summaries</h2>
        {initialLoading ? (
          <div className="space-y-6">
            <SummaryCard isLoading={true} loadingText="Loading history..." />
            <SummaryCard isLoading={true} loadingText="Loading history..." />
          </div>
        ) : summaries.length > 0 ? (
          <div className="space-y-6">
            {summaries.map((summary) => (
              <SummaryCard
                key={summary.id}
                data={summary}
                isLoading={summary.isLoading}
                isError={summary.isError}
                onRetry={() => handleRetry(summary.id, summary.originalText)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-xl border border-zinc-200 border-dashed">
            <p className="text-zinc-500">No summaries yet. Paste an email above to get started.</p>
          </div>
        )}
      </div>
    </div>
  );
}
