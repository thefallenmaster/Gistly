import { useState, useEffect } from 'react';
import { getUsage } from '../lib/api';
import useAuth from '../store/useAuth';

export default function Settings() {
  const { user } = useAuth();
  const [usage, setUsage] = useState(0);
  const [limit, setLimit] = useState(50);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsage = async () => {
      try {
        const data = await getUsage();
        setUsage(data.usage);
        setLimit(data.limit);
      } catch (error) {
        console.error('Failed to fetch usage:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchUsage();
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-zinc-900 mb-8">Settings</h1>
      
      <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-zinc-200">
          <h2 className="text-lg font-semibold text-zinc-900 mb-1">Account details</h2>
          <p className="text-sm text-zinc-500">Manage your account and subscription.</p>
        </div>
        
        <div className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1">Email address</label>
            <div className="text-zinc-900">{user?.email}</div>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1">Daily Usage</label>
            {loading ? (
              <div className="animate-pulse h-6 bg-zinc-200 rounded w-1/4"></div>
            ) : (
              <div className="space-y-3">
                <div className="text-zinc-900 font-medium">
                  {usage} / {limit} summaries used today
                </div>
                <div className="w-full bg-zinc-100 rounded-full h-2.5">
                  <div 
                    className="bg-zinc-900 h-2.5 rounded-full transition-all duration-500" 
                    style={{ width: `${Math.min((usage / limit) * 100, 100)}%` }}
                  ></div>
                </div>
                <p className="text-xs text-zinc-500">
                  Usage resets at midnight. You are on the free tier.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
