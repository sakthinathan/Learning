import type { User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from './supabase';
import { SEED_DAYS, SEED_MCQS, SEED_MODULES } from '../data/seedData';
import type {
  CurriculumDay,
  CurriculumModule,
  FriendSummary,
  McqItem,
  PortalBackup,
  UserProfile,
  UserProgress,
} from '../types/portal';

const LS_KEYS = {
  MODULES: 'swe_ai_181_modules_v1',
  DAYS: 'swe_ai_181_days_v1',
  MCQS: 'swe_ai_181_mcqs_v1',
  PROFILE: 'swe_ai_181_profile_v1',
  PROGRESS: 'swe_ai_181_progress_v1',
  PARTNER_PROFILE: 'swe_ai_181_partner_profile_v1',
  PARTNER_PROGRESS: 'swe_ai_181_partner_progress_v1',
};

const LOCAL_USER_ID = 'local-player-1';
const LOCAL_PARTNER_ID = 'local-player-2';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

function ensureLocalSeed(): void {
  if (!localStorage.getItem(LS_KEYS.MODULES)) {
    writeJson(LS_KEYS.MODULES, SEED_MODULES);
  }
  if (!localStorage.getItem(LS_KEYS.DAYS)) {
    writeJson(LS_KEYS.DAYS, SEED_DAYS);
  }
  if (!localStorage.getItem(LS_KEYS.MCQS)) {
    writeJson(LS_KEYS.MCQS, SEED_MCQS);
  }
  if (!localStorage.getItem(LS_KEYS.PROFILE)) {
    const defaultProfile: UserProfile = {
      id: LOCAL_USER_ID,
      display_name: 'Player 1 (You)',
      avatar_url: null,
      streak_count: 0,
      last_active_date: null,
      is_admin: true,
    };
    writeJson(LS_KEYS.PROFILE, defaultProfile);
  }
  if (!localStorage.getItem(LS_KEYS.PROGRESS)) {
    const defaultProgress: UserProgress = {
      id: 'local-progress-1',
      user_id: LOCAL_USER_ID,
      completed_days: [],
      wrong_mcq_ids: [],
      quiz_history: [],
      snippet_completed_ids: [],
      updated_at: new Date().toISOString(),
    };
    writeJson(LS_KEYS.PROGRESS, defaultProgress);
  }
  if (!localStorage.getItem(LS_KEYS.PARTNER_PROFILE)) {
    const partnerProfile: UserProfile = {
      id: LOCAL_PARTNER_ID,
      display_name: 'Player 2 (Partner)',
      avatar_url: null,
      streak_count: 3,
      last_active_date: '2027-01-03',
      is_admin: true,
    };
    writeJson(LS_KEYS.PARTNER_PROFILE, partnerProfile);
  }
  if (!localStorage.getItem(LS_KEYS.PARTNER_PROGRESS)) {
    const partnerProgress: UserProgress = {
      id: 'local-progress-2',
      user_id: LOCAL_PARTNER_ID,
      completed_days: ['D1', 'D2', 'D3'],
      wrong_mcq_ids: [],
      quiz_history: [{ date: '2027-01-03', type: 'DAILY', week: 1, score: 4, total: 5 }],
      snippet_completed_ids: ['m1-w1'],
      updated_at: new Date().toISOString(),
    };
    writeJson(LS_KEYS.PARTNER_PROGRESS, partnerProgress);
  }
}

export function computeStreak(completedDays: string[], days: CurriculumDay[]): { streak: number; lastDate: string | null } {
  if (completedDays.length === 0) return { streak: 0, lastDate: null };
  const completedSet = new Set(completedDays);
  const sortedCompleted = days
    .filter((d) => completedSet.has(d.day_code))
    .sort((a, b) => a.calendar_date.localeCompare(b.calendar_date));

  if (sortedCompleted.length === 0) return { streak: 0, lastDate: null };

  let streak = 1;
  for (let i = sortedCompleted.length - 1; i > 0; i--) {
    const curr = new Date(sortedCompleted[i].calendar_date + 'T00:00:00Z').getTime();
    const prev = new Date(sortedCompleted[i - 1].calendar_date + 'T00:00:00Z').getTime();
    const diffDays = Math.round((curr - prev) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      streak += 1;
    } else if (diffDays > 1) {
      break;
    }
  }

  return {
    streak,
    lastDate: sortedCompleted[sortedCompleted.length - 1].calendar_date,
  };
}

export const storageAdapter = {
  isCloudMode(): boolean {
    return isSupabaseConfigured && supabase !== null;
  },

  async getCurrentUser(): Promise<User | null> {
    if (!supabase) return null;
    const { data } = await supabase.auth.getUser();
    return data.user ?? null;
  },

  async signInWithGoogle(): Promise<{ error: string | null }> {
    if (!supabase) return { error: 'Supabase is not configured.' };
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin + window.location.pathname,
      },
    });
    return { error: error ? error.message : null };
  },

  async signInWithMagicLink(email: string): Promise<{ error: string | null }> {
    if (!supabase) return { error: 'Supabase is not configured.' };
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: window.location.origin + window.location.pathname,
      },
    });
    return { error: error ? error.message : null };
  },

  async signOut(): Promise<void> {
    if (supabase) {
      await supabase.auth.signOut();
    }
  },

  async fetchCurriculum(): Promise<{
    modules: CurriculumModule[];
    days: CurriculumDay[];
    mcqs: McqItem[];
    isEmptyInCloud: boolean;
  }> {
    if (!supabase) {
      ensureLocalSeed();
      return {
        modules: readJson<CurriculumModule[]>(LS_KEYS.MODULES, SEED_MODULES).sort((a, b) => a.sort_order - b.sort_order),
        days: readJson<CurriculumDay[]>(LS_KEYS.DAYS, SEED_DAYS).sort((a, b) => a.calendar_date.localeCompare(b.calendar_date)),
        mcqs: readJson<McqItem[]>(LS_KEYS.MCQS, SEED_MCQS),
        isEmptyInCloud: false,
      };
    }

    const [modRes, dayRes, mcqRes] = await Promise.all([
      supabase.from('curriculum_modules').select('*').order('sort_order', { ascending: true }),
      supabase.from('curriculum_days').select('*').order('calendar_date', { ascending: true }),
      supabase.from('mcq_bank').select('*'),
    ]);

    if (modRes.error || dayRes.error || mcqRes.error) {
      console.error('Supabase fetchCurriculum error:', modRes.error || dayRes.error || mcqRes.error);
      ensureLocalSeed();
      return {
        modules: readJson<CurriculumModule[]>(LS_KEYS.MODULES, SEED_MODULES),
        days: readJson<CurriculumDay[]>(LS_KEYS.DAYS, SEED_DAYS),
        mcqs: readJson<McqItem[]>(LS_KEYS.MCQS, SEED_MCQS),
        isEmptyInCloud: false,
      };
    }

    const modules = (modRes.data ?? []) as CurriculumModule[];
    const days = (dayRes.data ?? []) as CurriculumDay[];
    const mcqs = (mcqRes.data ?? []) as McqItem[];

    return {
      modules,
      days,
      mcqs,
      isEmptyInCloud: modules.length === 0 && days.length === 0,
    };
  },

  async seedCloudDatabase(): Promise<{ error: string | null }> {
    if (!supabase) return { error: 'Not in cloud mode.' };

    const { error: modErr } = await supabase
      .from('curriculum_modules')
      .upsert(SEED_MODULES, { onConflict: 'id' });
    if (modErr) return { error: modErr.message };

    // Upsert days in chunks of 50
    for (let i = 0; i < SEED_DAYS.length; i += 50) {
      const chunk = SEED_DAYS.slice(i, i + 50);
      const { error: dayErr } = await supabase
        .from('curriculum_days')
        .upsert(chunk, { onConflict: 'day_code' });
      if (dayErr) return { error: dayErr.message };
    }

    const { error: mcqErr } = await supabase
      .from('mcq_bank')
      .upsert(SEED_MCQS, { onConflict: 'id' });
    if (mcqErr) return { error: mcqErr.message };

    return { error: null };
  },

  async upsertModule(mod: CurriculumModule): Promise<void> {
    if (!supabase) {
      const existing = readJson<CurriculumModule[]>(LS_KEYS.MODULES, SEED_MODULES);
      const idx = existing.findIndex((m) => m.id === mod.id);
      if (idx >= 0) existing[idx] = mod;
      else existing.push(mod);
      writeJson(LS_KEYS.MODULES, existing.sort((a, b) => a.sort_order - b.sort_order));
      return;
    }
    const { error } = await supabase.from('curriculum_modules').upsert(mod, { onConflict: 'id' });
    if (error) throw new Error(error.message);
  },

  async deleteModule(moduleId: string): Promise<void> {
    if (!supabase) {
      const mods = readJson<CurriculumModule[]>(LS_KEYS.MODULES, SEED_MODULES).filter((m) => m.id !== moduleId);
      const days = readJson<CurriculumDay[]>(LS_KEYS.DAYS, SEED_DAYS).filter((d) => d.module_id !== moduleId);
      const mcqs = readJson<McqItem[]>(LS_KEYS.MCQS, SEED_MCQS).filter((q) => q.module_id !== moduleId);
      writeJson(LS_KEYS.MODULES, mods);
      writeJson(LS_KEYS.DAYS, days);
      writeJson(LS_KEYS.MCQS, mcqs);
      return;
    }
    const { error } = await supabase.from('curriculum_modules').delete().eq('id', moduleId);
    if (error) throw new Error(error.message);
  },

  async upsertDay(day: CurriculumDay): Promise<void> {
    if (!supabase) {
      const existing = readJson<CurriculumDay[]>(LS_KEYS.DAYS, SEED_DAYS);
      const idx = existing.findIndex((d) => d.day_code === day.day_code);
      if (idx >= 0) existing[idx] = day;
      else existing.push(day);
      writeJson(LS_KEYS.DAYS, existing.sort((a, b) => a.calendar_date.localeCompare(b.calendar_date)));
      return;
    }
    const { error } = await supabase.from('curriculum_days').upsert(day, { onConflict: 'day_code' });
    if (error) throw new Error(error.message);
  },

  async deleteDay(dayCode: string): Promise<void> {
    if (!supabase) {
      const days = readJson<CurriculumDay[]>(LS_KEYS.DAYS, SEED_DAYS).filter((d) => d.day_code !== dayCode);
      writeJson(LS_KEYS.DAYS, days);
      return;
    }
    const { error } = await supabase.from('curriculum_days').delete().eq('day_code', dayCode);
    if (error) throw new Error(error.message);
  },

  async upsertMcq(mcq: McqItem): Promise<void> {
    if (!supabase) {
      const existing = readJson<McqItem[]>(LS_KEYS.MCQS, SEED_MCQS);
      const idx = existing.findIndex((q) => q.id === mcq.id);
      if (idx >= 0) existing[idx] = mcq;
      else existing.push(mcq);
      writeJson(LS_KEYS.MCQS, existing);
      return;
    }
    const { error } = await supabase.from('mcq_bank').upsert(mcq, { onConflict: 'id' });
    if (error) throw new Error(error.message);
  },

  async deleteMcq(mcqId: string): Promise<void> {
    if (!supabase) {
      const mcqs = readJson<McqItem[]>(LS_KEYS.MCQS, SEED_MCQS).filter((q) => q.id !== mcqId);
      writeJson(LS_KEYS.MCQS, mcqs);
      return;
    }
    const { error } = await supabase.from('mcq_bank').delete().eq('id', mcqId);
    if (error) throw new Error(error.message);
  },

  async importBackup(backup: PortalBackup): Promise<void> {
    if (!supabase) {
      writeJson(LS_KEYS.MODULES, backup.modules);
      writeJson(LS_KEYS.DAYS, backup.days);
      writeJson(LS_KEYS.MCQS, backup.mcqs);
      return;
    }
    if (backup.modules.length > 0) {
      const { error } = await supabase.from('curriculum_modules').upsert(backup.modules, { onConflict: 'id' });
      if (error) throw new Error(error.message);
    }
    for (let i = 0; i < backup.days.length; i += 50) {
      const { error } = await supabase.from('curriculum_days').upsert(backup.days.slice(i, i + 50), { onConflict: 'day_code' });
      if (error) throw new Error(error.message);
    }
    if (backup.mcqs.length > 0) {
      const { error } = await supabase.from('mcq_bank').upsert(backup.mcqs, { onConflict: 'id' });
      if (error) throw new Error(error.message);
    }
  },

  async getMyProfileAndProgress(userId?: string): Promise<{ profile: UserProfile; progress: UserProgress }> {
    if (!supabase || !userId) {
      ensureLocalSeed();
      return {
        profile: readJson<UserProfile>(LS_KEYS.PROFILE, {
          id: LOCAL_USER_ID,
          display_name: 'Player 1 (You)',
          avatar_url: null,
          streak_count: 0,
          last_active_date: null,
          is_admin: true,
        }),
        progress: readJson<UserProgress>(LS_KEYS.PROGRESS, {
          id: 'local-progress-1',
          user_id: LOCAL_USER_ID,
          completed_days: [],
          wrong_mcq_ids: [],
          quiz_history: [],
          snippet_completed_ids: [],
          updated_at: new Date().toISOString(),
        }),
      };
    }

    const [profRes, progRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
      supabase.from('user_progress').select('*').eq('user_id', userId).maybeSingle(),
    ]);

    let profile = profRes.data as UserProfile | null;
    if (!profile) {
      const newProf: UserProfile = {
        id: userId,
        display_name: 'Challenger',
        avatar_url: null,
        streak_count: 0,
        last_active_date: null,
        is_admin: true,
      };
      await supabase.from('profiles').upsert(newProf, { onConflict: 'id' });
      profile = newProf;
    }

    let progress = progRes.data as UserProgress | null;
    if (!progress) {
      const { data: inserted } = await supabase
        .from('user_progress')
        .upsert(
          {
            user_id: userId,
            completed_days: [],
            wrong_mcq_ids: [],
            quiz_history: [],
            snippet_completed_ids: [],
          },
          { onConflict: 'user_id' }
        )
        .select('*')
        .single();
      progress = inserted as UserProgress;
    }

    return { profile, progress };
  },

  async saveMyProgress(
    progress: UserProgress,
    profile: UserProfile,
    allDays: CurriculumDay[]
  ): Promise<{ profile: UserProfile; progress: UserProgress }> {
    const { streak, lastDate } = computeStreak(progress.completed_days, allDays);
    const updatedProfile: UserProfile = {
      ...profile,
      streak_count: streak,
      last_active_date: lastDate,
    };
    const updatedProgress: UserProgress = {
      ...progress,
      updated_at: new Date().toISOString(),
    };

    if (!supabase) {
      writeJson(LS_KEYS.PROFILE, updatedProfile);
      writeJson(LS_KEYS.PROGRESS, updatedProgress);
      return { profile: updatedProfile, progress: updatedProgress };
    }

    await Promise.all([
      supabase.from('user_progress').update({
        completed_days: updatedProgress.completed_days,
        wrong_mcq_ids: updatedProgress.wrong_mcq_ids,
        quiz_history: updatedProgress.quiz_history,
        snippet_completed_ids: updatedProgress.snippet_completed_ids,
      }).eq('user_id', updatedProgress.user_id),
      supabase.from('profiles').update({
        display_name: updatedProfile.display_name,
        streak_count: updatedProfile.streak_count,
        last_active_date: updatedProfile.last_active_date,
      }).eq('id', updatedProfile.id),
    ]);

    return { profile: updatedProfile, progress: updatedProgress };
  },

  async updateDisplayName(profile: UserProfile, displayName: string): Promise<UserProfile> {
    const updated = { ...profile, display_name: displayName };
    if (!supabase) {
      writeJson(LS_KEYS.PROFILE, updated);
      return updated;
    }
    await supabase.from('profiles').update({ display_name: displayName }).eq('id', profile.id);
    return updated;
  },

  async getAllFriendsProgress(): Promise<FriendSummary[]> {
    if (!supabase) {
      ensureLocalSeed();
      const p1 = readJson<UserProfile>(LS_KEYS.PROFILE, {
        id: LOCAL_USER_ID,
        display_name: 'Player 1 (You)',
        avatar_url: null,
        streak_count: 0,
        last_active_date: null,
        is_admin: true,
      });
      const prog1 = readJson<UserProgress>(LS_KEYS.PROGRESS, {
        id: 'local-progress-1',
        user_id: LOCAL_USER_ID,
        completed_days: [],
        wrong_mcq_ids: [],
        quiz_history: [],
        snippet_completed_ids: [],
        updated_at: new Date().toISOString(),
      });
      const p2 = readJson<UserProfile>(LS_KEYS.PARTNER_PROFILE, {
        id: LOCAL_PARTNER_ID,
        display_name: 'Player 2 (Partner)',
        avatar_url: null,
        streak_count: 3,
        last_active_date: '2027-01-03',
        is_admin: true,
      });
      const prog2 = readJson<UserProgress>(LS_KEYS.PARTNER_PROGRESS, {
        id: 'local-progress-2',
        user_id: LOCAL_PARTNER_ID,
        completed_days: ['D1', 'D2', 'D3'],
        wrong_mcq_ids: [],
        quiz_history: [{ date: '2027-01-03', type: 'DAILY', week: 1, score: 4, total: 5 }],
        snippet_completed_ids: ['m1-w1'],
        updated_at: new Date().toISOString(),
      });
      return [
        { profile: p1, progress: prog1 },
        { profile: p2, progress: prog2 },
      ];
    }

    const [profRes, progRes] = await Promise.all([
      supabase.from('profiles').select('*').order('created_at', { ascending: true }),
      supabase.from('user_progress').select('*'),
    ]);

    const profiles = (profRes.data ?? []) as UserProfile[];
    const progresses = (progRes.data ?? []) as UserProgress[];

    return profiles.map((prof) => {
      const prog = progresses.find((p) => p.user_id === prof.id) ?? {
        id: prof.id,
        user_id: prof.id,
        completed_days: [],
        wrong_mcq_ids: [],
        quiz_history: [],
        snippet_completed_ids: [],
        updated_at: new Date().toISOString(),
      };
      return { profile: prof, progress: prog };
    });
  },

  subscribeToFriendsProgress(onUpdate: () => void): () => void {
    if (!supabase) return () => {};
    const channel = supabase
      .channel('friends-progress-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'user_progress' }, () => {
        onUpdate();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => {
        onUpdate();
      })
      .subscribe();

    return () => {
      supabase?.removeChannel(channel);
    };
  },
};
