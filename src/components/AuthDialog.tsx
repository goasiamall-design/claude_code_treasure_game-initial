import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { signUp, signIn } from '../db/auth';
import { toast } from 'sonner';

interface AuthDialogProps {
  onAuth: (userId: number, username: string) => void;
  onGuest: () => void;
}

type Tab = 'signin' | 'signup';

export default function AuthDialog({ onAuth, onGuest }: AuthDialogProps) {
  const [tab, setTab] = useState<Tab>('signin');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      toast.error('Please fill in all fields');
      return;
    }
    setLoading(true);
    try {
      const result = tab === 'signup'
        ? await signUp(username.trim(), password)
        : await signIn(username.trim(), password);

      if (result.ok) {
        toast.success(tab === 'signup' ? 'Account created!' : 'Welcome back!');
        onAuth(result.userId, username.trim());
      } else {
        toast.error(result.error);
      }
    } catch (err) {
      toast.error('Something went wrong. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-amber-100 flex flex-col items-center justify-center p-8">
      <h1 className="text-4xl mb-2 text-amber-900">🏴‍☠️ Treasure Hunt</h1>
      <p className="text-amber-700 mb-8 text-sm">Sign in to save your scores</p>

      <div className="w-full max-w-sm bg-white rounded-xl shadow-lg border-2 border-amber-300 overflow-hidden">
        {/* Tabs */}
        <div className="flex border-b-2 border-amber-200">
          {(['signin', 'signup'] as Tab[]).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-3 text-sm font-medium transition-colors ${
                tab === t
                  ? 'bg-amber-100 text-amber-900 border-b-2 border-amber-500'
                  : 'text-amber-600 hover:bg-amber-50'
              }`}
            >
              {t === 'signin' ? 'Sign In' : 'Sign Up'}
            </button>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-1">
            <Label htmlFor="username" className="text-amber-800">Username</Label>
            <Input
              id="username"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="Enter username"
              disabled={loading}
              autoFocus
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="password" className="text-amber-800">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter password"
              disabled={loading}
            />
          </div>
          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-amber-600 hover:bg-amber-700 text-white"
          >
            {loading ? 'Please wait…' : tab === 'signin' ? 'Sign In' : 'Sign Up'}
          </Button>
        </form>
      </div>

      <button
        onClick={onGuest}
        className="mt-6 text-amber-600 hover:text-amber-800 underline text-sm"
      >
        Play as Guest (no score saved)
      </button>
    </div>
  );
}
