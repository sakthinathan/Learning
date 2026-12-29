import React, { useState } from 'react';
import { LogIn, Mail, Terminal, X } from 'lucide-react';

interface SignInModalProps {
  open: boolean;
  onClose: () => void;
  onGoogleSignIn: () => void;
  onMagicLinkSignIn: (email: string) => Promise<string | null>;
}

export const SignInModal: React.FC<SignInModalProps> = ({
  open,
  onClose,
  onGoogleSignIn,
  onMagicLinkSignIn,
}) => {
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  if (!open) return null;

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSending(true);
    const err = await onMagicLinkSignIn(email.trim());
    setSending(false);
    setMsg(err ? `Sign-in failed: ${err}` : 'Magic link sent! Check your email inbox.');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Sign in to SWE & AI 181-Day Challenge"
    >
      <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px]" onClick={onClose} />

      <div className="relative w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 space-y-5 z-10">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          aria-label="Close sign in modal"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm shrink-0">
            <Terminal className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Sign in to sync progress</h2>
            <p className="text-xs text-slate-500">
              Save your 181-day streak &amp; compare live with your partner.
            </p>
          </div>
        </div>

        <button
          onClick={onGoogleSignIn}
          className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm sm:text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
        >
          <LogIn className="h-4 w-4" aria-hidden="true" />
          Continue with Google
        </button>

        <div className="relative flex items-center justify-center">
          <div className="border-t border-slate-200 w-full" />
          <span className="bg-white px-2.5 text-[11px] font-medium text-slate-400 uppercase">
            or email
          </span>
          <div className="border-t border-slate-200 w-full" />
        </div>

        <form onSubmit={handleMagicLink} className="space-y-2.5">
          <input
            type="email"
            required
            aria-label="Email address for magic link"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 placeholder:text-slate-400"
          />
          <button
            type="submit"
            disabled={sending}
            className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm sm:text-xs font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            {sending ? 'Sending...' : 'Send Magic Link'}
          </button>
        </form>

        {msg && (
          <p className="text-xs text-center font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
            {msg}
          </p>
        )}

        <div className="text-center pt-1">
          <button
            onClick={onClose}
            className="text-xs font-medium text-slate-500 hover:text-slate-800 underline underline-offset-2"
          >
            Continue without signing in (Local Mode)
          </button>
        </div>
      </div>
    </div>
  );
};
