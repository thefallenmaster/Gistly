import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, RotateCcw } from 'lucide-react';

const LOADING_STATES = [
  "Reading email...",
  "Extracting key points...",
  "Almost done..."
];

export default function SummaryCard({ data, isLoading, isError, onRetry, loadingText }) {
  const [loadingIndex, setLoadingIndex] = useState(0);

  useEffect(() => {
    if (isLoading) {
      const interval = setInterval(() => {
        setLoadingIndex((prev) => (prev + 1) % LOADING_STATES.length);
      }, 1200);
      return () => clearInterval(interval);
    }
  }, [isLoading]);

  const getUrgencyColor = (urgency) => {
    switch (urgency?.toLowerCase()) {
      case 'urgent': return 'bg-red-100 text-red-700 border-red-200';
      case 'low priority': return 'bg-green-100 text-green-700 border-green-200';
      default: return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    }
  };

  const getSentimentColor = (sentiment) => {
    switch (sentiment?.toLowerCase()) {
      case 'positive': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'negative': return 'bg-rose-100 text-rose-700 border-rose-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden shadow-sm">
      <AnimatePresence mode="wait">
        {isLoading && (
          <motion.div
            key="loading"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="p-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-zinc-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-zinc-500"></span>
              </span>
              <span className="text-sm font-medium text-zinc-500">
                {loadingText || LOADING_STATES[loadingIndex]}
              </span>
            </div>
            
            <div className="space-y-4 animate-pulse">
              <div className="h-4 bg-zinc-200 rounded w-3/4"></div>
              <div className="h-4 bg-zinc-200 rounded w-full"></div>
              <div className="h-4 bg-zinc-200 rounded w-5/6"></div>
              
              <div className="pt-4 space-y-2">
                <div className="h-4 bg-zinc-200 rounded w-1/2"></div>
                <div className="h-4 bg-zinc-200 rounded w-1/3"></div>
              </div>

              <div className="pt-4 flex gap-2">
                <div className="h-6 w-16 bg-zinc-200 rounded-full"></div>
                <div className="h-6 w-16 bg-zinc-200 rounded-full"></div>
              </div>
            </div>
          </motion.div>
        )}

        {isError && (
          <motion.div
            key="error"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="p-6 bg-red-50 flex flex-col items-center justify-center text-center space-y-4"
          >
            <AlertCircle className="w-8 h-8 text-red-500" />
            <p className="text-red-700 font-medium">Failed to generate summary</p>
            {onRetry && (
              <button
                onClick={onRetry}
                className="flex items-center gap-2 px-4 py-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg transition-colors font-medium text-sm"
              >
                <RotateCcw className="w-4 h-4" />
                Retry
              </button>
            )}
          </motion.div>
        )}

        {!isLoading && !isError && data && (
          <motion.div
            key="content"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="p-6"
          >
            <div className="flex gap-2 mb-4">
              {data.urgency && (
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${getUrgencyColor(data.urgency)}`}>
                  {data.urgency}
                </span>
              )}
              {data.sentiment && (
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${getSentimentColor(data.sentiment)}`}>
                  {data.sentiment}
                </span>
              )}
              {data.is_spam && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-medium border bg-red-100 text-red-700 border-red-200">
                  Spam
                </span>
              )}
              {data.likely_ad && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-medium border bg-orange-100 text-orange-700 border-orange-200">
                  Ad
                </span>
              )}
              {data.bias_label && data.bias_label !== 'None' && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-medium border bg-purple-100 text-purple-700 border-purple-200">
                  Bias: {data.bias_label}
                </span>
              )}
            </div>

            <h3 className="text-lg font-semibold text-zinc-900 mb-2">Summary</h3>
            <p className="text-zinc-700 mb-6 leading-relaxed">
              {data.summary}
            </p>

            {data.action_items && data.action_items.length > 0 && (
              <>
                <h3 className="text-sm font-semibold text-zinc-900 mb-3 uppercase tracking-wider">Action Items</h3>
                <ul className="space-y-2">
                  {data.action_items.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-zinc-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-zinc-900 mt-2 flex-shrink-0"></span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
