import { Link, useNavigate } from 'react-router-dom';
import { Mail, Settings, LogOut } from 'lucide-react';
import useAuth from '../store/useAuth';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="border-b border-zinc-200 bg-white">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-zinc-900 font-semibold text-xl">
          <div className="w-8 h-8 bg-zinc-900 rounded-lg flex items-center justify-center">
            <Mail className="w-5 h-5 text-white" />
          </div>
          Gistly
        </Link>
        
        <div className="flex items-center gap-4">
          {user ? (
            <>
              <Link to="/dashboard" className="text-sm font-medium text-zinc-600 hover:text-zinc-900">Dashboard</Link>
              <Link to="/settings" className="text-sm font-medium text-zinc-600 hover:text-zinc-900">
                <Settings className="w-5 h-5" />
              </Link>
              <button onClick={handleLogout} className="text-sm font-medium text-zinc-600 hover:text-zinc-900">
                <LogOut className="w-5 h-5" />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-zinc-600 hover:text-zinc-900">Sign in</Link>
              <Link to="/register" className="text-sm font-medium bg-zinc-900 text-white px-4 py-2 rounded-md hover:bg-zinc-800 transition-colors">
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
