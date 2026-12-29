import React, { useEffect } from 'react';
import {
  CheckCircle2,
  Circle,
  Cpu,
  ExternalLink,
  MessageSquare,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import type { CurriculumDay, CurriculumModule } from '../types/portal';
import { GroupedResources } from './GroupedResources';

interface DayDetailDrawerProps {
  day: CurriculumDay | null;
  module?: CurriculumModule;
  isDone: boolean;
  onClose: () => void;
  onToggleComplete: (dayCode: string) => void;
}

export const DayDetailDrawer: React.FC<DayDetailDrawerProps> = ({
  day,
  module,
  isDone,
  onClose,
  onToggleComplete,
}) => {
  useEffect(() => {
    if (!day) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [day, onClose]);

  if (!day) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={`${day.day_code} details`}>
      <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]" onClick={onClose} />

      <div className="relative w-full max-w-lg bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col z-10 overflow-hidden">
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-start justify-between gap-3 bg-slate-50/70">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-bold text-blue-700">{day.day_code}</span>
              <span className="text-xs text-slate-500">
                {day.calendar_date} ({day.weekday})
              </span>
              {module && (
                <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-200/70 text-slate-700">
                  Week {module.week_num}
                </span>
              )}
            </div>
            <h3 className="text-base font-bold text-slate-900 mt-1">{day.primary_track}</h3>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/70 hover:text-slate-900"
            aria-label="Close detail drawer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-sm sm:text-xs">
          {/* Hourly Blocks */}
          <div className="space-y-3">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-amber-700">
                <Sun className="h-3.5 w-3.5" aria-hidden="true" /> Morning (No IDE)
              </div>
              <p className="text-slate-700 leading-relaxed">{day.morning_task}</p>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-teal-700">
                <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" /> Work Communication
              </div>
              <p className="text-slate-700 leading-relaxed">{day.work_comm_task}</p>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2">
              <div className="flex items-center gap-1.5 font-semibold text-blue-700">
                <Moon className="h-3.5 w-3.5" aria-hidden="true" /> Evening LeetCode &amp; Revision
              </div>
              <p className="text-slate-700 leading-relaxed">{day.evening_task}</p>
              {day.problems.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {day.problems.map((prob) => (
                    <a
                      key={prob.name}
                      href={prob.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-blue-400 text-slate-800 font-medium transition-colors"
                    >
                      <span>{prob.name}</span>
                      <span
                        className={`text-[10px] font-bold ${
                          prob.difficulty === 'Easy'
                            ? 'text-emerald-600'
                            : prob.difficulty === 'Medium'
                            ? 'text-amber-600'
                            : 'text-rose-600'
                        }`}
                      >
                        {prob.difficulty}
                      </span>
                      <ExternalLink className="h-3 w-3 text-slate-400" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              )}
            </div>

            {day.weekend_ai_task && (
              <div className="rounded-xl bg-blue-50/70 border border-blue-200 p-3.5 space-y-1">
                <div className="flex items-center gap-1.5 font-semibold text-blue-800">
                  <Cpu className="h-3.5 w-3.5" aria-hidden="true" /> Weekend AI + React Build
                </div>
                <p className="text-blue-950 leading-relaxed">{day.weekend_ai_task}</p>
              </div>
            )}
          </div>

          {/* Grouped Resources */}
          {module && module.open_source_links.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-900">Learning References</h4>
              <GroupedResources links={module.open_source_links} />
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        <div className="px-5 py-3.5 border-t border-slate-200 bg-white flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>
          <button
            onClick={() => onToggleComplete(day.day_code)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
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
            {isDone ? 'Completed' : `Mark ${day.day_code} Complete`}
          </button>
        </div>
      </div>
    </div>
  );
};
