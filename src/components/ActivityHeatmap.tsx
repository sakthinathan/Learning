import React, { useMemo } from 'react';
import type { CurriculumDay } from '../types/portal';

interface ActivityHeatmapProps {
  days: CurriculumDay[];
  completedDays: string[];
  onSelectDay: (day: CurriculumDay) => void;
}

export const ActivityHeatmap: React.FC<ActivityHeatmapProps> = ({
  days,
  completedDays,
  onSelectDay,
}) => {
  const completedSet = useMemo(() => new Set(completedDays), [completedDays]);

  // Group 181 days into 26 weekly columns of up to 7 days
  const weeks = useMemo(() => {
    const cols: CurriculumDay[][] = [];
    for (let i = 0; i < days.length; i += 7) {
      cols.push(days.slice(i, i + 7));
    }
    return cols;
  }, [days]);

  const pct = days.length > 0 ? Math.round((completedDays.length / days.length) * 100) : 0;

  return (
    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-slate-900">181-Day Consistency Heatmap</h3>
          <p className="text-xs text-slate-500">
            Click any cell to inspect that day&apos;s plan &bull; {completedDays.length} / {days.length} days ({pct}%)
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
          <span>Pending</span>
          <span className="h-3 w-3 rounded-sm bg-slate-100 border border-slate-200 inline-block" />
          <span className="h-3 w-3 rounded-sm bg-emerald-500 inline-block ml-1" />
          <span>Done</span>
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="inline-flex gap-1">
          {weeks.map((week, wIdx) => (
            <div key={wIdx} className="flex flex-col gap-1">
              {week.map((day) => {
                const isDone = completedSet.has(day.day_code);
                return (
                  <button
                    key={day.day_code}
                    onClick={() => onSelectDay(day)}
                    title={`${day.day_code} • ${day.calendar_date} (${day.weekday}) • ${day.primary_track}`}
                    aria-label={`${day.day_code} ${day.calendar_date} ${isDone ? 'completed' : 'pending'}`}
                    className={`h-3.5 w-3.5 rounded-[3px] transition-transform hover:scale-125 ${
                      isDone
                        ? 'bg-emerald-500 hover:bg-emerald-600'
                        : 'bg-slate-100 border border-slate-200 hover:border-blue-400'
                    }`}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
