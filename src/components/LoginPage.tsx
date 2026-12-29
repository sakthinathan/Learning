import React, { useState } from 'react';
import { CheckCircle2, LogIn, Mail, Terminal, Users } from 'lucide-react';

interface LoginPageProps {
  onGoogleSignIn: () => void;
  onMagicLinkSignIn: (email: string) => Promise<string | null>;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onGoogleSignIn,
  onMagicLinkSignIn,
}) => {
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSending(true);
    const err = await onMagicLinkSignIn(email.trim());
    setSending(false);
    setMsg(err ? `Sign-in failed: ${err}` : 'Magic link sent! Check your email inbox.');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center px-4 py-10">
      <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        {/* Brand Header */}
        <div className="space-y-3 text-center">
          <div className="mx-auto h-12 w-12 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm">
            <Terminal className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
              <Users className="h-3 w-3" aria-hidden="true" />
              Sakthi &amp; Mythili &bull; Jan 1 – Jun 30, 2027
            </span>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              SWE &amp; AI 181-Day Challenge
            </h1>
            <p className="text-xs text-slate-500 leading-relaxed">
              Sign in to access your 181-day roadmap, snowball MCQ engine, no-IDE coding arena, and
              live 2-player accountability board.
            </p>
          </div>
        </div>

        {/* Track Highlights */}
        <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-2 text-xs text-slate-700">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
            <span>Google SWE DSA (Java) &bull; Daily Drills &amp; Timed Mocks</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
            <span>Full-Stack AI &bull; Spring AI + PGVector + React TS</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
            <span>Interview Communication &bull; 42m Clarify-Plan-Code-Test</span>
          </div>
        </div>

        {/* Sign-In Controls */}
        <div className="space-y-4">
          <button
            onClick={onGoogleSignIn}
            className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            Continue with Google
          </button>

          <div className="relative flex items-center justify-center">
            <div className="border-t border-slate-200 w-full" />
            <span className="bg-white px-2.5 text-[11px] font-medium text-slate-400 uppercase">
              or magic link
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
              className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              {sending ? 'Sending link...' : 'Send Magic Link'}
            </button>
          </form>

          {msg && (
            <p className="text-xs text-center font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
              {msg}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
