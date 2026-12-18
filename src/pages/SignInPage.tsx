import { useState, type FormEvent } from 'react';
import { useAuth } from '@/lib/auth';
import { CONTACT, STORE_NAME } from '@/lib/store-info';
import { Mail, Lock, User as UserIcon, Gem, ArrowRight, ShieldCheck } from 'lucide-react';

interface Props {
  onSuccess: () => void;
  onBack: () => void;
}

export default function SignInPage({ onSuccess, onBack }: Props) {
  const { user, signUp, signIn, configured } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (user) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-3xl border border-stone-200 p-8 max-w-md w-full text-center">
          <span className="w-12 h-12 rounded-full bg-green-100 text-green-700 flex items-center justify-center mx-auto mb-4">
            <ShieldCheck size={22} />
          </span>
          <h1 className="text-xl font-semibold">You are signed in</h1>
          <p className="text-sm text-stone-600 mt-2">{user.email}</p>
          <button onClick={onSuccess} className="mt-6 w-full bg-stone-900 text-white py-3 rounded-full hover:bg-amber-700 transition-colors text-sm">
            Continue shopping
          </button>
        </div>
      </div>
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);
    if (mode === 'signup') {
      const { error: err } = await signUp(email.trim(), password);
      setBusy(false);
      if (err) { setError(err); return; }
      setNotice('Account created. Welcome to ' + STORE_NAME + '!');
      onSuccess();
    } else {
      const { error: err } = await signIn(email.trim(), password);
      setBusy(false);
      if (err) { setError(err); return; }
      onSuccess();
    }
  }

  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <span className="w-12 h-12 rounded-full bg-stone-900 text-white items-center justify-center mx-auto flex">
            <Gem size={20} />
          </span>
          <h1 className="mt-4 text-2xl font-semibold tracking-wide">{STORE_NAME}</h1>
          <p className="text-sm text-stone-600 mt-1">
            {mode === 'signin' ? 'Sign in to place your order' : 'Create an account to start shopping'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-stone-200 p-6 sm:p-8 space-y-4">
          {!configured && (
            <p className="text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5">
              Accounts are temporarily unavailable. You can still browse the store, or place an order by calling {CONTACT.phoneDisplay}.
            </p>
          )}
          <label className="block">
            <span className="text-xs font-medium text-stone-600 flex items-center gap-1.5 mb-1.5">
              <Mail size={13} /> Email
            </span>
            <input
              type="email" required value={email} onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full border border-stone-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600 focus:border-transparent"
            />
          </label>

          <label className="block">
            <span className="text-xs font-medium text-stone-600 flex items-center gap-1.5 mb-1.5">
              <Lock size={13} /> Password
            </span>
            <input
              type="password" required minLength={6} value={password} onChange={e => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full border border-stone-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600 focus:border-transparent"
            />
          </label>

          {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5">{error}</p>}
          {notice && <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-xl px-4 py-2.5">{notice}</p>}

          <button
            type="submit" disabled={busy}
            className="w-full flex items-center justify-center gap-2 bg-stone-900 text-white py-3 rounded-full text-sm font-medium hover:bg-amber-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {busy ? 'Please wait…' : (
              <>
                <UserIcon size={15} />
                {mode === 'signin' ? 'Sign in' : 'Create account'} <ArrowRight size={15} />
              </>
            )}
          </button>

          <p className="text-center text-sm text-stone-600">
            {mode === 'signin' ? "New to the store? " : 'Already have an account? '}
            <button type="button" onClick={() => { setMode(m => (m === 'signin' ? 'signup' : 'signin')); setError(null); }} className="text-amber-700 font-medium hover:underline">
              {mode === 'signin' ? 'Create an account' : 'Sign in'}
            </button>
          </p>
        </form>

        <div className="text-center mt-6 space-y-1">
          <button onClick={onBack} className="text-sm text-stone-500 hover:text-stone-900 transition-colors">← Back to store</button>
          <p className="text-xs text-stone-400">Need help? {CONTACT.phoneDisplay} · {CONTACT.email}</p>
        </div>
      </div>
    </div>
  );
}
