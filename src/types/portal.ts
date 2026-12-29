export type ResourceCategory = 'DSA' | 'AI' | 'COMM';
export type McqTrack = 'DSA' | 'AI_JAVA_REACT' | 'COMM';
export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type QuizType = 'DAILY' | 'WEEKLY' | 'MONTHLY';

export interface OpenSourceLink {
  label: string;
  url: string;
  category: ResourceCategory;
}

export interface CodingSnippet {
  prompt: string;
  language: 'java' | 'typescript';
  starterCode: string;
  solution: string;
  hint: string;
}

export interface CurriculumModule {
  id: string;
  month_num: number;
  week_num: number;
  title: string;
  dsa_topics: string[];
  ai_weekend_topic: string;
  comm_goal: string;
  open_source_links: OpenSourceLink[];
  coding_snippet?: CodingSnippet | null;
  sort_order: number;
}

export interface DayProblem {
  name: string;
  difficulty: Difficulty;
  url: string;
}

export interface CurriculumDay {
  day_code: string;
  calendar_date: string;
  weekday: string;
  module_id: string;
  primary_track: string;
  morning_task: string;
  work_comm_task: string;
  evening_task: string;
  weekend_ai_task: string | null;
  problems: DayProblem[];
}

export interface McqItem {
  id: string;
  module_id: string;
  week_num: number;
  track: McqTrack;
  question: string;
  options: [string, string, string, string];
  answer_index: number;
  explanation: string;
}

export interface QuizHistoryEntry {
  date: string;
  type: QuizType;
  week: number;
  score: number;
  total: number;
}

export interface UserProfile {
  id: string;
  display_name: string;
  avatar_url: string | null;
  streak_count: number;
  last_active_date: string | null;
  is_admin: boolean;
}

export interface UserProgress {
  id: string;
  user_id: string;
  completed_days: string[];
  wrong_mcq_ids: string[];
  quiz_history: QuizHistoryEntry[];
  snippet_completed_ids: string[];
  updated_at: string;
}

export interface FriendSummary {
  profile: UserProfile;
  progress: UserProgress;
}

export interface PortalBackup {
  version: string;
  exportedAt: string;
  modules: CurriculumModule[];
  days: CurriculumDay[];
  mcqs: McqItem[];
}
