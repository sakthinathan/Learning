import React, { useCallback, useEffect, useState } from 'react';
import {
  Brain,
  Calendar,
  Code2,
  Compass,
  Settings2,
  Shield,
  Terminal,
  Users,
  X,
} from 'lucide-react';
import { supabase } from './lib/supabase';
import { storageAdapter } from './lib/storageAdapter';
import type {
  CurriculumDay,
  CurriculumModule,
  FriendSummary,
  McqItem,
  QuizHistoryEntry,
  UserProfile,
  UserProgress,
} from './types/portal';
import { HeaderBar } from './components/HeaderBar';
import { TodayCockpitTab } from './components/TodayCockpitTab';
import { RoadmapTab } from './components/RoadmapTab';
import { McqEngineTab } from './components/McqEngineTab';
import { SnippetArenaTab } from './components/SnippetArenaTab';
import { CreatorManagerTab } from './components/CreatorManagerTab';
import { DayDetailDrawer } from './components/DayDetailDrawer';
import { CommandPalette } from './components/CommandPalette';
import { SignInModal } from './components/SignInModal';

type ActiveTab = 'TODAY' | 'ROADMAP' | 'MCQ' | 'SNIPPETS' | 'CREATOR';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('TODAY');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [drawerDay, setDrawerDay] = useState<CurriculumDay | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [signInDismissed, setSignInDismissed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [creatorMode, setCreatorMode] = useState(false);

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userId, setUserId] = useState<string | undefined>(undefined);
  const [isEmptyInCloud, setIsEmptyInCloud] = useState(false);
  const [seedingCloud, setSeedingCloud] = useState(false);

  const [modules, setModules] = useState<CurriculumModule[]>([]);
  const [days, setDays] = useState<CurriculumDay[]>([]);
  const [mcqs, setMcqs] = useState<McqItem[]>([]);

  const [profile, setProfile] = useState<UserProfile>({
    id: 'local-player-1',
    display_name: 'Player 1 (You)',
    avatar_url: null,
    streak_count: 0,
    last_active_date: null,
    is_admin: true,
  });

  const [progress, setProgress] = useState<UserProgress>({
    id: 'local-progress-1',
    user_id: 'local-player-1',
    completed_days: [],
    wrong_mcq_ids: [],
    quiz_history: [],
    snippet_completed_ids: [],
    updated_at: new Date().toISOString(),
  });

  const [friends, setFriends] = useState<FriendSummary[]>([]);

  const loadAllData = useCallback(async (uid?: string) => {
    const [curriculum, userState, friendList] = await Promise.all([
      storageAdapter.fetchCurriculum(),
      storageAdapter.getMyProfileAndProgress(uid),
      storageAdapter.getAllFriendsProgress(),
    ]);

    setModules(curriculum.modules);
    setDays(curriculum.days);
    setMcqs(curriculum.mcqs);
    setIsEmptyInCloud(curriculum.isEmptyInCloud);
    setProfile(userState.profile);
    setProgress(userState.progress);
    setFriends(friendList);
    setLoading(false);
  }, []);

  useEffect(() => {
    let unsubscribeAuth: (() => void) | undefined;

    const init = async () => {
      if (supabase) {
        const user = await storageAdapter.getCurrentUser();
        setIsAuthenticated(Boolean(user));
        setUserId(user?.id);
        await loadAllData(user?.id);

        const { data } = supabase.auth.onAuthStateChange((_event, session) => {
          const nextUser = session?.user ?? null;
          setIsAuthenticated(Boolean(nextUser));
          setUserId(nextUser?.id);
          loadAllData(nextUser?.id);
        });
        unsubscribeAuth = () => data.subscription.unsubscribe();
      } else {
        await loadAllData(undefined);
      }
    };

    init();
    const unsubscribeRealtime = storageAdapter.subscribeToFriendsProgress(() => {
      storageAdapter.getAllFriendsProgress().then(setFriends);
    });

    return () => {
      unsubscribeAuth?.();
      unsubscribeRealtime();
    };
  }, [loadAllData]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSeedCloud = async () => {
    setSeedingCloud(true);
    const { error } = await storageAdapter.seedCloudDatabase();
    setSeedingCloud(false);
    if (!error) {
      await loadAllData(userId);
    }
  };

  const handleToggleDayComplete = async (dayCode: string) => {
    const exists = progress.completed_days.includes(dayCode);
    const nextCompleted = exists
      ? progress.completed_days.filter((d) => d !== dayCode)
      : [...progress.completed_days, dayCode];

    const updated = await storageAdapter.saveMyProgress(
      { ...progress, completed_days: nextCompleted },
      profile,
      days
    );
    setProfile(updated.profile);
    setProgress(updated.progress);
    setFriends(await storageAdapter.getAllFriendsProgress());
  };

  const handleRecordQuizResult = async (
    entry: QuizHistoryEntry,
    newlyWrongIds: string[],
    resolvedWrongIds: string[]
  ) => {
    const wrongSet = new Set(progress.wrong_mcq_ids);
    resolvedWrongIds.forEach((id) => wrongSet.delete(id));
    newlyWrongIds.forEach((id) => wrongSet.add(id));

    const updated = await storageAdapter.saveMyProgress(
      {
        ...progress,
        wrong_mcq_ids: Array.from(wrongSet),
        quiz_history: [...progress.quiz_history, entry],
      },
      profile,
      days
    );
    setProfile(updated.profile);
    setProgress(updated.progress);
    setFriends(await storageAdapter.getAllFriendsProgress());
  };

  const handleToggleSnippetMastered = async (moduleId: string) => {
    const exists = progress.snippet_completed_ids.includes(moduleId);
    const nextIds = exists
      ? progress.snippet_completed_ids.filter((id) => id !== moduleId)
      : [...progress.snippet_completed_ids, moduleId];

    const updated = await storageAdapter.saveMyProgress(
      { ...progress, snippet_completed_ids: nextIds },
      profile,
      days
    );
    setProfile(updated.profile);
    setProgress(updated.progress);
    setFriends(await storageAdapter.getAllFriendsProgress());
  };

  const handleUpdateDisplayName = async (name: string) => {
    const updatedProf = await storageAdapter.updateDisplayName(profile, name);
    setProfile(updatedProf);
    setFriends(await storageAdapter.getAllFriendsProgress());
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-600 text-sm">
        Loading SWE &amp; AI 181-Day Challenge Portal...
      </div>
    );
  }

  const navItems = [
    { id: 'TODAY' as const, label: "Today's Cockpit", icon: Compass },
    { id: 'ROADMAP' as const, label: '181-Day Schedule', icon: Calendar },
    { id: 'MCQ' as const, label: 'Snowball MCQ Engine', icon: Brain },
    { id: 'SNIPPETS' as const, label: 'No-IDE Snippet Arena', icon: Code2 },
    { id: 'CREATOR' as const, label: 'Topic & Question Manager', icon: Settings2 },
  ];

  const activeTitle = navItems.find((t) => t.id === activeTab)?.label ?? "Today's Cockpit";

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="h-14 px-4 border-b border-slate-200 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
            <Terminal className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <div className="text-sm font-bold text-slate-900 leading-tight">SWE &amp; AI 181</div>
            <div className="text-[10px] text-slate-500">Jan–Jun 2027</div>
          </div>
        </div>
        <button
          onClick={() => setMobileMenuOpen(false)}
          className="md:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
          aria-label="Close navigation menu"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Main Left Menu */}
      <nav aria-label="Primary navigation" className="flex-1 p-3 space-y-1">
        {navItems.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                active
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Sidebar: 2-Player Accountability + Creator Toggle */}
      <div className="p-3 border-t border-slate-200 space-y-3">
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2.5">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700">
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
              2-Player Progress
            </span>
          </div>
          {friends.slice(0, 2).map((f) => {
            const daysDone = f.progress.completed_days.length;
            const pct = Math.min(100, Math.round((daysDone / 181) * 100));
            const isMe = f.profile.id === profile.id;
            return (
              <div key={f.profile.id} className="space-y-1">
                <div className="flex items-center justify-between text-[11px] gap-1">
                  <span className="font-medium text-slate-800 truncate">
                    {f.profile.display_name}
                  </span>
                  <span className="font-mono text-slate-500 tabular-nums shrink-0">
                    {daysDone}/181
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-200 ${
                      isMe ? 'bg-blue-600' : 'bg-emerald-500'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <button
          onClick={() => setCreatorMode((v) => !v)}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
            creatorMode
              ? 'bg-blue-50 text-blue-700 border-blue-200'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            <Shield className="h-3.5 w-3.5" aria-hidden="true" />
            Creator Mode
          </span>
          <span className="font-mono text-[11px]">{creatorMode ? 'ON' : 'OFF'}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden md:flex md:w-60 lg:w-64 shrink-0 bg-white border-r border-slate-200 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Slide-out Sidebar */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] bg-white h-full shadow-xl z-10">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Right Shell: Top Header (with Top-Right Profile) + Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <HeaderBar
          pageTitle={activeTitle}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenSearch={() => setPaletteOpen(true)}
          isCloudMode={storageAdapter.isCloudMode()}
          isAuthenticated={isAuthenticated}
          isEmptyInCloud={isEmptyInCloud}
          seedingCloud={seedingCloud}
          onSeedCloud={handleSeedCloud}
          profile={profile}
          progress={progress}
          onUpdateDisplayName={handleUpdateDisplayName}
          onGoogleSignIn={() => storageAdapter.signInWithGoogle()}
          onMagicLinkSignIn={async (email) => {
            const { error } = await storageAdapter.signInWithMagicLink(email);
            return error;
          }}
          onSignOut={() => storageAdapter.signOut()}
        />

        <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-5 pb-24 md:pb-8">
          {activeTab === 'TODAY' && (
            <TodayCockpitTab
              modules={modules}
              days={days}
              completedDays={progress.completed_days}
              wrongMcqCount={progress.wrong_mcq_ids.length}
              completedSnippetCount={progress.snippet_completed_ids.length}
              onToggleDayComplete={handleToggleDayComplete}
              onOpenDayDrawer={(day) => setDrawerDay(day)}
              onNavigateTab={(tab) => setActiveTab(tab)}
            />
          )}

          {activeTab === 'ROADMAP' && (
            <RoadmapTab
              modules={modules}
              days={days}
              completedDays={progress.completed_days}
              onToggleDayComplete={handleToggleDayComplete}
              onOpenDayDrawer={(day) => setDrawerDay(day)}
            />
          )}

        {activeTab === 'MCQ' && (
          <McqEngineTab
            modules={modules}
            mcqs={mcqs}
            wrongMcqIds={progress.wrong_mcq_ids}
            quizHistory={progress.quiz_history}
            onRecordQuizResult={handleRecordQuizResult}
          />
        )}

        {activeTab === 'SNIPPETS' && (
          <SnippetArenaTab
            modules={modules}
            completedSnippetIds={progress.snippet_completed_ids}
            onToggleSnippetMastered={handleToggleSnippetMastered}
          />
        )}

        {activeTab === 'CREATOR' && (
          <CreatorManagerTab
            creatorMode={creatorMode}
            modules={modules}
            days={days}
            mcqs={mcqs}
            onSaveModule={async (mod) => {
              await storageAdapter.upsertModule(mod);
              await loadAllData(userId);
            }}
            onDeleteModule={async (id) => {
              await storageAdapter.deleteModule(id);
              await loadAllData(userId);
            }}
            onSaveDay={async (day) => {
              await storageAdapter.upsertDay(day);
              await loadAllData(userId);
            }}
            onDeleteDay={async (dayCode) => {
              await storageAdapter.deleteDay(dayCode);
              await loadAllData(userId);
            }}
            onSaveMcq={async (mcq) => {
              await storageAdapter.upsertMcq(mcq);
              await loadAllData(userId);
            }}
            onDeleteMcq={async (id) => {
              await storageAdapter.deleteMcq(id);
              await loadAllData(userId);
            }}
            onImportBackup={async (backup) => {
              await storageAdapter.importBackup(backup);
              await loadAllData(userId);
            }}
          />
        )}
      </main>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-5"
      >
        {[
          { id: 'TODAY' as const, label: 'Today', icon: Compass },
          { id: 'ROADMAP' as const, label: 'Plan', icon: Calendar },
          { id: 'MCQ' as const, label: 'MCQ', icon: Brain },
          { id: 'SNIPPETS' as const, label: 'Code', icon: Code2 },
          { id: 'CREATOR' as const, label: 'Manage', icon: Settings2 },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center justify-center py-2.5 gap-1 text-[10px] font-semibold active:bg-slate-100 transition-colors ${
                active ? 'text-blue-600' : 'text-slate-500'
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Slide-Over Day Detail Drawer */}
      <DayDetailDrawer
        day={drawerDay}
        module={drawerDay ? modules.find((m) => m.id === drawerDay.module_id) : undefined}
        isDone={drawerDay ? progress.completed_days.includes(drawerDay.day_code) : false}
        onClose={() => setDrawerDay(null)}
        onToggleComplete={handleToggleDayComplete}
      />

      {/* Global Cmd+K Command Palette */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        days={days}
        modules={modules}
        onSelectDay={(day) => setDrawerDay(day)}
        onNavigateTab={(tab) => setActiveTab(tab)}
      />

      {/* Auto Sign-In Popup when Cloud Mode is active & user is not signed in */}
      <SignInModal
        open={storageAdapter.isCloudMode() && !isAuthenticated && !signInDismissed}
        onClose={() => setSignInDismissed(true)}
        onGoogleSignIn={() => storageAdapter.signInWithGoogle()}
        onMagicLinkSignIn={async (email) => {
          const { error } = await storageAdapter.signInWithMagicLink(email);
          return error;
        }}
      />
      </div>
    </div>
  );
};

export default App;
