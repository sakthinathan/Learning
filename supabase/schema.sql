-- SWE & AI 181-Day Challenge Portal — Supabase PostgreSQL Schema & RLS Policies
-- Run this in your Supabase SQL Editor to set up tables, triggers, and Realtime.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Profiles (2-player challenge participants)
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT 'Challenger',
  avatar_url text,
  streak_count int NOT NULL DEFAULT 0,
  last_active_date date,
  is_admin boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Curriculum Modules (Data-driven 26-week roadmap)
CREATE TABLE IF NOT EXISTS public.curriculum_modules (
  id text PRIMARY KEY,
  month_num int NOT NULL CHECK (month_num BETWEEN 1 AND 6),
  week_num int NOT NULL CHECK (week_num BETWEEN 1 AND 26),
  title text NOT NULL,
  dsa_topics jsonb NOT NULL DEFAULT '[]'::jsonb,
  ai_weekend_topic text NOT NULL DEFAULT '',
  comm_goal text NOT NULL DEFAULT '',
  open_source_links jsonb NOT NULL DEFAULT '[]'::jsonb,
  coding_snippet jsonb,
  sort_order int NOT NULL DEFAULT 0
);

-- 3. Curriculum Days (181 days from 2027-01-01 to 2027-06-30)
CREATE TABLE IF NOT EXISTS public.curriculum_days (
  day_code text PRIMARY KEY,
  calendar_date date NOT NULL,
  weekday text NOT NULL,
  module_id text NOT NULL REFERENCES public.curriculum_modules(id) ON DELETE CASCADE,
  primary_track text NOT NULL,
  morning_task text NOT NULL,
  work_comm_task text NOT NULL,
  evening_task text NOT NULL,
  weekend_ai_task text,
  problems jsonb NOT NULL DEFAULT '[]'::jsonb
);

-- 4. MCQ Bank (Cumulative Snowball Engine)
CREATE TABLE IF NOT EXISTS public.mcq_bank (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id text NOT NULL REFERENCES public.curriculum_modules(id) ON DELETE CASCADE,
  week_num int NOT NULL CHECK (week_num BETWEEN 1 AND 26),
  track text NOT NULL CHECK (track IN ('DSA', 'AI_JAVA_REACT', 'COMM')),
  question text NOT NULL,
  options jsonb NOT NULL,
  answer_index int NOT NULL CHECK (answer_index BETWEEN 0 AND 3),
  explanation text NOT NULL
);

-- 5. User Progress (Synced per participant, readable by partner for leaderboard)
CREATE TABLE IF NOT EXISTS public.user_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  completed_days jsonb NOT NULL DEFAULT '[]'::jsonb,
  wrong_mcq_ids jsonb NOT NULL DEFAULT '[]'::jsonb,
  quiz_history jsonb NOT NULL DEFAULT '[]'::jsonb,
  snippet_completed_ids jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Auto-update updated_at timestamp on user_progress
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS on_user_progress_updated ON public.user_progress;
CREATE TRIGGER on_user_progress_updated
  BEFORE UPDATE ON public.user_progress
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Auto-create profile and user_progress row when a new user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name, avatar_url, is_admin)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1), 'Challenger'),
    NEW.raw_user_meta_data->>'avatar_url',
    true
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_progress (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Enable Row-Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.curriculum_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.curriculum_days ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mcq_bank ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;

-- Profiles Policies: Authenticated users can read all profiles (2-player leaderboard) & update own profile
CREATE POLICY "Authenticated users can read all profiles"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Curriculum Modules Policies: Authenticated users can read and manage (Creator/Admin Mode)
CREATE POLICY "Authenticated users can read curriculum_modules"
  ON public.curriculum_modules FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert curriculum_modules"
  ON public.curriculum_modules FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update curriculum_modules"
  ON public.curriculum_modules FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete curriculum_modules"
  ON public.curriculum_modules FOR DELETE
  TO authenticated
  USING (true);

-- Curriculum Days Policies
CREATE POLICY "Authenticated users can read curriculum_days"
  ON public.curriculum_days FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert curriculum_days"
  ON public.curriculum_days FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update curriculum_days"
  ON public.curriculum_days FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete curriculum_days"
  ON public.curriculum_days FOR DELETE
  TO authenticated
  USING (true);

-- MCQ Bank Policies
CREATE POLICY "Authenticated users can read mcq_bank"
  ON public.mcq_bank FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert mcq_bank"
  ON public.mcq_bank FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update mcq_bank"
  ON public.mcq_bank FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete mcq_bank"
  ON public.mcq_bank FOR DELETE
  TO authenticated
  USING (true);

-- User Progress Policies: Read all for Friend Comparison Card, write only own row
CREATE POLICY "Authenticated users can read all user_progress"
  ON public.user_progress FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert own user_progress"
  ON public.user_progress FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own user_progress"
  ON public.user_progress FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Enable Realtime for Live Friend Comparison
ALTER PUBLICATION supabase_realtime ADD TABLE public.user_progress;
ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;
