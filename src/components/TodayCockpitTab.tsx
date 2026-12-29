import React, { useMemo } from 'react';
import {
  ArrowRight,
  Brain,
  CheckCircle2,
  Circle,
  Code2,
  ExternalLink,
} from 'lucide-react';
import type { CurriculumDay, CurriculumModule } from '../types/portal';
import { ActivityHeatmap } from './ActivityHeatmap';
import { GroupedResources } from './GroupedResources';
import { VocalTimer } from './VocalTimer';

interface TodayCockpitTabProps {
  modules: CurriculumModule[];
  days: CurriculumDay[];
  completedDays: string[];
  wrongMcqCount: number;
  completedSnippetCount: number;
  onToggleDayComplete: (dayCode: string) => void;
  onOpenDayDrawer: (day: CurriculumDay) => void;
  onNavigateTab: (tab: 'ROADMAP' | 'MCQ' | 'SNIPPETS' | 'CREATOR') => void;
}

export const TodayCockpitTab: React.FC<TodayCockpitTabProps> = ({
  modules,
  days,
  completedDays,
  wrongMcqCount,
  completedSnippetCount,
  onToggleDayComplete,
  onOpenDayDrawer,
  onNavigateTab,
}) => {
  const completedSet = useMemo(() => new Set(completedDays), [completedDays]);

  const moduleMap = useMemo(() => {
    const map = new Map<string, CurriculumModule>();
    modules.forEach((m) => map.set(m.id, m));
    return map;
  }, [modules]);

  const activeDay = useMemo(
    () => days.find((d) => !completedSet.has(d.day_code)) ?? days[days.length - 1] ?? null,
    [days, completedSet]
  );

  const activeModule = activeDay ? moduleMap.get(activeDay.module_id) : undefined;
  const isDone = activeDay ? completedSet.has(activeDay.day_code) : false;

  const totalSnippets = useMemo(
    () => modules.filter((m) => m.coding_snippet && m.coding_snippet.starterCode).length,
    [modules]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base sm:text-lg font-bold text-slate-900">
          Welcome, Mythili
        </h2>
        <span className="text-xs text-slate-500">
          Jan 1 – Jun 30, 2027 &bull; 181-Day Challenge
        </span>
      </div>

      {/* 1. 181-Day Consistency Heatmap */}
      <ActivityHeatmap
        days={days}
        completedDays={completedDays}
        onSelectDay={onOpenDayDrawer}
      />

      {/* 2. Active Day Focus Card */}
      {activeDay && (
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wide bg-blue-50 text-blue-700 border border-blue-200">
                  Today&apos;s Focus
                </span>
                <span className="font-mono text-sm font-bold text-slate-900">
                  {activeDay.day_code} &bull; {activeDay.calendar_date} ({activeDay.weekday})
                </span>
                {activeModule && (
                  <span className="text-xs text-slate-500">Week {activeModule.week_num}</span>
                )}
              </div>
              <h3 className="text-lg font-bold text-slate-900 mt-1.5">
                {activeDay.primary_track}
              </h3>
            </div>

            <button
              onClick={() => onToggleDayComplete(activeDay.day_code)}
              className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-2 rounded-lg text-sm sm:text-xs font-semibold transition-colors ${
                isDone
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-slate-900 hover:bg-slate-800 text-white'
              }`}
            >
              {isDone ? (
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Circle className="h-4 w-4" aria-hidden="true" />
              )}
              {isDone ? `${activeDay.day_code} Completed` : `Complete ${activeDay.day_code}`}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm sm:text-xs pt-2 border-t border-slate-100">
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 sm:p-3">
              <span className="font-bold text-slate-900 block mb-1">Morning (No IDE)</span>
              <p className="text-slate-600 leading-relaxed">{activeDay.morning_task}</p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 sm:p-3">
              <span className="font-bold text-slate-900 block mb-1">
                {activeDay.weekend_ai_task ? 'Weekend AI + React' : 'Evening & Comm'}
              </span>
              <p className="text-slate-600 leading-relaxed">
                {activeDay.weekend_ai_task ?? activeDay.evening_task}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 sm:p-3">
              <span className="font-bold text-slate-900 block mb-1.5">Target Problems</span>
              <div className="flex flex-wrap gap-2 sm:gap-1.5">
                {activeDay.problems.map((prob) => (
                  <a
                    key={prob.name}
                    href={prob.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-2.5 sm:py-1 rounded-lg bg-white border border-slate-200 hover:border-blue-400 text-slate-800 font-medium transition-colors"
                  >
                    <span>{prob.name}</span>
                    <ExternalLink className="h-3.5 w-3.5 sm:h-3 sm:w-3 text-slate-400" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Grouped Learning References */}
          {activeModule && activeModule.open_source_links.length > 0 && (
            <div className="pt-1">
              <GroupedResources links={activeModule.open_source_links} />
            </div>
          )}
        </div>
      )}

      {/* 3. Vocal Timer + Quick Action Shortcuts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8">
          <VocalTimer />
        </div>

        <div className="lg:col-span-4 space-y-3">
          <button
            onClick={() => onNavigateTab('MCQ')}
            className="w-full text-left rounded-2xl bg-white border border-slate-200 hover:border-blue-400 shadow-sm p-4 transition-colors group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Brain className="h-4 w-4 text-blue-600" aria-hidden="true" />
                Snowball MCQ Quiz
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-blue-600 transition-colors" />
            </div>
            <p className="text-xs text-slate-500 mt-1">
              5-Q Daily or 15-Q Weekly cumulative mock &bull; {wrongMcqCount} weak Qs queued
            </p>
          </button>

          <button
            onClick={() => onNavigateTab('SNIPPETS')}
            className="w-full text-left rounded-2xl bg-white border border-slate-200 hover:border-blue-400 shadow-sm p-4 transition-colors group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Code2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                No-IDE Snippet Arena
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-blue-600 transition-colors" />
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Practice Java &amp; React patterns without autocomplete &bull; {completedSnippetCount}/{totalSnippets} mastered
            </p>
          </button>
        </div>
      </div>
    </div>
  );
};
