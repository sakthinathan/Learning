import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  Cloud,
  CloudOff,
  Database,
  Flame,
  LogIn,
  LogOut,
  Mail,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Search,
  User,
} from 'lucide-react';
import type { UserProfile, UserProgress } from '../types/portal';

interface HeaderBarProps {
  pageTitle: string;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  onOpenSearch: () => void;
  isCloudMode: boolean;
  isAuthenticated: boolean;
  isEmptyInCloud: boolean;
  seedingCloud: boolean;
  onSeedCloud: () => void;
  profile: UserProfile;
  progress: UserProgress;
  onUpdateDisplayName: (name: string) => void;
  onGoogleSignIn: () => void;
  onMagicLinkSignIn: (email: string) => Promise<string | null>;
  onSignOut: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  pageTitle,
  sidebarOpen,
  onToggleSidebar,
  onOpenSearch,
  isCloudMode,
  isAuthenticated,
  isEmptyInCloud,
  seedingCloud,
  onSeedCloud,
  profile,
  progress,
  onUpdateDisplayName,
  onGoogleSignIn,
  onMagicLinkSignIn,
  onSignOut,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(profile.display_name);
  const [emailInput, setEmailInput] = useState('');
  const [authMsg, setAuthMsg] = useState<string | null>(null);

  const totalDays = progress.completed_days.length;
  const totalQuizQuestions = progress.quiz_history.reduce((acc, q) => acc + q.total, 0);
  const totalQuizCorrect = progress.quiz_history.reduce((acc, q) => acc + q.score, 0);
  const accuracyPct = totalQuizQuestions > 0 ? Math.round((totalQuizCorrect / totalQuizQuestions) * 100) : 0;

  const initials = profile.display_name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSaveName = () => {
    const trimmed = nameDraft.trim();
    if (trimmed) {
      onUpdateDisplayName(trimmed);
    }
    setEditingName(false);
  };

  const handleSendMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) return;
    const err = await onMagicLinkSignIn(emailInput.trim());
    setAuthMsg(err ? `Sign-in failed: ${err}` : 'Magic link sent. Check your inbox.');
  };

  return (
    <header className="h-14 bg-white border-b border-slate-200 sticky top-0 z-30 px-4 sm:px-6 flex items-center justify-between gap-3">
      {/* Left: Unified Show/Hide Menu Button (Web + Mobile) + Page Title */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          onClick={onToggleSidebar}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200 text-xs font-semibold transition-colors"
          aria-label={sidebarOpen ? 'Hide menu' : 'Show menu'}
          aria-expanded={sidebarOpen}
        >
          <span className="md:hidden">
            <Menu className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="hidden md:inline-flex">
            {sidebarOpen ? (
              <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
            ) : (
              <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
            )}
          </span>
          <span className="hidden sm:inline">{sidebarOpen ? 'Hide' : 'Menu'}</span>
        </button>
        <h2 className="text-sm sm:text-base font-bold text-slate-900 truncate">{pageTitle}</h2>
      </div>

      {/* Right: Search (Cmd+K) + Seed CTA + Top-Right Profile Pill */}
      <div className="flex items-center gap-2 shrink-0 relative">
        <button
          onClick={onOpenSearch}
          className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs text-slate-500 transition-colors"
          aria-label="Quick search (Command+K)"
        >
          <Search className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Search...</span>
          <kbd className="hidden md:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-white border border-slate-200 rounded text-slate-500">
            ⌘K
          </kbd>
        </button>

        {isCloudMode && isEmptyInCloud && (
          <button
            onClick={onSeedCloud}
            disabled={seedingCloud}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-colors disabled:opacity-50"
          >
            <Database className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{seedingCloud ? 'Seeding...' : 'Seed Supabase'}</span>
          </button>
        )}

        <button
          onClick={() => setMenuOpen((v) => !v)}
          className="inline-flex items-center gap-2.5 pl-1.5 pr-2.5 py-1 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-colors"
          aria-expanded={menuOpen}
          aria-label="Open profile menu"
        >
          <div className="h-7 w-7 rounded-full bg-blue-600 text-white text-[11px] font-bold flex items-center justify-center">
            {initials || <User className="h-3.5 w-3.5" />}
          </div>
          <div className="hidden sm:flex items-center gap-2 text-xs">
            <span className="font-semibold text-slate-800 max-w-[120px] truncate">
              {profile.display_name}
            </span>
            <span className="text-slate-300">|</span>
            <span className="font-mono text-slate-600 tabular-nums inline-flex items-center gap-0.5">
              <Flame className="h-3 w-3 text-amber-500" aria-hidden="true" />
              {profile.streak_count}d
            </span>
            <span className="font-mono text-emerald-700 font-semibold tabular-nums">
              {totalDays}/181
            </span>
          </div>
          <ChevronDown className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
        </button>

        {/* Top-Right Profile Dropdown */}
        {menuOpen && (
          <div className="absolute right-0 top-12 w-72 rounded-2xl bg-white border border-slate-200 shadow-lg p-4 space-y-3 z-50">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="min-w-0 flex-1">
                {editingName ? (
                  <div className="flex gap-1.5 items-center">
                    <input
                      aria-label="Display name"
                      value={nameDraft}
                      onChange={(e) => setNameDraft(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
                      className="w-full px-2 py-1 text-xs bg-slate-50 border border-slate-300 rounded text-slate-900"
                    />
                    <button
                      onClick={handleSaveName}
                      className="text-xs text-blue-600 font-semibold shrink-0"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setNameDraft(profile.display_name);
                      setEditingName(true);
                    }}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900 hover:text-blue-600"
                  >
                    <span className="truncate">{profile.display_name}</span>
                    <Pencil className="h-3 w-3 text-slate-400" aria-hidden="true" />
                  </button>
                )}
                <div className="flex items-center gap-1.5 mt-1 text-[11px] text-slate-500">
                  {isCloudMode && isAuthenticated ? (
                    <>
                      <Cloud className="h-3 w-3 text-emerald-600" aria-hidden="true" /> Supabase Synced
                    </>
                  ) : (
                    <>
                      <CloudOff className="h-3 w-3 text-amber-500" aria-hidden="true" /> Local Mode
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Stats inside Profile Dropdown */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg bg-slate-50 p-2 border border-slate-100">
                <div className="text-[10px] text-slate-500">Days</div>
                <div className="font-mono text-xs font-bold text-slate-900 tabular-nums inline-flex items-center gap-0.5">
                  <CheckCircle2 className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                  {totalDays}/181
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 p-2 border border-slate-100">
                <div className="text-[10px] text-slate-500">Streak</div>
                <div className="font-mono text-xs font-bold text-slate-900 tabular-nums">
                  {profile.streak_count}d
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 p-2 border border-slate-100">
                <div className="text-[10px] text-slate-500">MCQ</div>
                <div className="font-mono text-xs font-bold text-slate-900 tabular-nums">
                  {accuracyPct}%
                </div>
              </div>
            </div>

            {/* Auth Actions */}
            {isCloudMode &&
              (isAuthenticated ? (
                <button
                  onClick={() => {
                    onSignOut();
                    setMenuOpen(false);
                  }}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" /> Sign Out
                </button>
              ) : (
                <div className="space-y-2 pt-1 border-t border-slate-100">
                  <button
                    onClick={onGoogleSignIn}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
                  >
                    <LogIn className="h-3.5 w-3.5" aria-hidden="true" /> Continue with Google
                  </button>
                  <form onSubmit={handleSendMagicLink} className="flex gap-1.5">
                    <input
                      type="email"
                      aria-label="Email for magic link"
                      placeholder="you@example.com"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900"
                    />
                    <button
                      type="submit"
                      className="px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                      title="Send Magic Link"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </form>
                  {authMsg && <p className="text-[11px] text-blue-700">{authMsg}</p>}
                </div>
              ))}
          </div>
        )}
      </div>
    </header>
  );
};
