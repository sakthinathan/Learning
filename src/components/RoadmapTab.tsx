import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  ExternalLink,
  PanelRightOpen,
  Search,
} from 'lucide-react';
import type { CurriculumDay, CurriculumModule } from '../types/portal';

interface RoadmapTabProps {
  modules: CurriculumModule[];
  days: CurriculumDay[];
  completedDays: string[];
  onToggleDayComplete: (dayCode: string) => void;
  onOpenDayDrawer: (day: CurriculumDay) => void;
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];

export const RoadmapTab: React.FC<RoadmapTabProps> = ({
  modules,
  days,
  completedDays,
  onToggleDayComplete,
  onOpenDayDrawer,
}) => {
  const [selectedMonth, setSelectedMonth] = useState<number>(1);
  const [selectedWeek, setSelectedWeek] = useState<number | 'ALL'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'COMPLETED'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const moduleMap = useMemo(() => {
    const map = new Map<string, CurriculumModule>();
    modules.forEach((m) => map.set(m.id, m));
    return map;
  }, [modules]);

  const completedSet = useMemo(() => new Set(completedDays), [completedDays]);

  const filteredDays = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return days.filter((day) => {
      const mod = moduleMap.get(day.module_id);
      if (selectedMonth !== 0 && mod && mod.month_num !== selectedMonth) return false;
      if (selectedWeek !== 'ALL' && mod && mod.week_num !== selectedWeek) return false;

      const isDone = completedSet.has(day.day_code);
      if (statusFilter === 'PENDING' && isDone) return false;
      if (statusFilter === 'COMPLETED' && !isDone) return false;

      if (q) {
        const haystack = [
          day.day_code,
          day.primary_track,
          day.morning_task,
          day.evening_task,
          day.weekend_ai_task ?? '',
          mod?.title ?? '',
          ...day.problems.map((p) => p.name),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [days, moduleMap, selectedMonth, selectedWeek, statusFilter, searchQuery, completedSet]);

  const availableWeeks = useMemo(() => {
    return modules
      .filter((m) => selectedMonth === 0 || m.month_num === selectedMonth)
      .map((m) => m.week_num)
      .sort((a, b) => a - b);
  }, [modules, selectedMonth]);

  const filteredCompletedCount = useMemo(
    () => filteredDays.filter((d) => completedSet.has(d.day_code)).length,
    [filteredDays, completedSet]
  );

  return (
    <div className="space-y-4">
      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-white border border-slate-200 p-3 shadow-sm">
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
          <button
            onClick={() => {
              setSelectedMonth(0);
              setSelectedWeek('ALL');
            }}
            className={`px-3 py-2 sm:py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap active:scale-[0.98] transition-all ${
              selectedMonth === 0
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            All 6M
          </button>
          {MONTH_NAMES.map((label, idx) => {
            const mNum = idx + 1;
            return (
              <button
                key={label}
                onClick={() => {
                  setSelectedMonth(mNum);
                  setSelectedWeek('ALL');
                }}
                className={`px-3 py-2 sm:py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap active:scale-[0.98] transition-all ${
                  selectedMonth === mNum
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 flex-1 justify-end">
          <div className="relative min-w-[160px] flex-1 max-w-xs">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-2.5" aria-hidden="true" />
            <input
              type="text"
              aria-label="Search schedule"
              placeholder="Search problem or pattern..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-2 sm:py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400"
            />
          </div>

          <select
            aria-label="Filter by week"
            value={selectedWeek}
            onChange={(e) => setSelectedWeek(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value))}
            className="px-2.5 py-2 sm:py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800"
          >
            <option value="ALL">All Weeks</option>
            {availableWeeks.map((w) => (
              <option key={w} value={w}>
                Week {w}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | 'PENDING' | 'COMPLETED')}
            className="px-2.5 py-2 sm:py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800"
          >
            <option value="ALL">All ({filteredDays.length})</option>
            <option value="PENDING">Pending</option>
            <option value="COMPLETED">Done ({filteredCompletedCount})</option>
          </select>
        </div>
      </div>

      {/* Clean White Schedule Table */}
      <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
        <div className="hidden md:grid md:grid-cols-12 gap-4 px-5 py-2.5 bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          <div className="col-span-2">Day &amp; Date</div>
          <div className="col-span-3">Pattern / Track</div>
          <div className="col-span-5">Target Problems</div>
          <div className="col-span-2 text-right">Actions</div>
        </div>

        <div className="divide-y divide-slate-100">
          {filteredDays.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No days match these filters.
            </div>
          ) : (
            filteredDays.map((day) => {
              const mod = moduleMap.get(day.module_id);
              const isDone = completedSet.has(day.day_code);

              return (
                <div
                  key={day.day_code}
                  className={`px-5 py-3.5 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-center transition-colors ${
                    isDone ? 'bg-emerald-50/40' : 'hover:bg-slate-50/80'
                  }`}
                >
                  {/* Col 1: Day & Date */}
                  <div className="md:col-span-2">
                    <div className="font-mono text-sm sm:text-xs font-bold text-slate-900 tabular-nums">
                      {day.day_code} &bull; {day.calendar_date.slice(5)}
                    </div>
                    <div className="text-xs sm:text-[11px] text-slate-500">
                      {day.weekday} {mod ? `• W${mod.week_num}` : ''}
                    </div>
                  </div>

                  {/* Col 2: Pattern */}
                  <div className="md:col-span-3">
                    <button
                      onClick={() => onOpenDayDrawer(day)}
                      className="text-left text-sm sm:text-xs font-semibold text-slate-800 hover:text-blue-600 transition-colors"
                    >
                      {day.primary_track}
                    </button>
                    {day.weekend_ai_task && (
                      <div>
                        <span className="inline-block mt-1 px-2 py-0.5 rounded text-[11px] sm:text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                          Spring AI + React
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Col 3: Problems */}
                  <div className="md:col-span-5 flex flex-wrap items-center gap-2 sm:gap-1.5">
                    {day.problems.map((prob) => (
                      <a
                        key={prob.name}
                        href={prob.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-2 sm:py-1 rounded-md bg-slate-50 border border-slate-200 hover:border-blue-400 text-xs sm:text-[11px] font-medium text-slate-700 transition-colors"
                      >
                        <span>{prob.name}</span>
                        <span
                          className={`text-[11px] sm:text-[10px] font-bold ${
                            prob.difficulty === 'Easy'
                              ? 'text-emerald-600'
                              : prob.difficulty === 'Medium'
                              ? 'text-amber-600'
                              : 'text-rose-600'
                          }`}
                        >
                          {prob.difficulty[0]}
                        </span>
                        <ExternalLink className="h-3 w-3 sm:h-2.5 sm:w-2.5 text-slate-400" aria-hidden="true" />
                      </a>
                    ))}
                  </div>

                  {/* Col 4: Actions */}
                  <div className="md:col-span-2 flex items-center justify-end gap-2 pt-1 md:pt-0">
                    <button
                      onClick={() => onOpenDayDrawer(day)}
                      className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2.5 md:py-1.5 rounded-lg text-sm md:text-xs font-medium text-slate-600 bg-slate-50 md:bg-transparent border border-slate-200 md:border-transparent hover:text-slate-900 hover:bg-slate-100 active:scale-[0.98] transition-all"
                      title="Open day details"
                    >
                      <PanelRightOpen className="h-4 w-4 md:h-3.5 md:w-3.5" aria-hidden="true" />
                      <span>Open</span>
                    </button>

                    <button
                      onClick={() => onToggleDayComplete(day.day_code)}
                      className={`flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2.5 md:py-1.5 rounded-lg text-sm md:text-xs font-semibold border active:scale-[0.98] transition-all ${
                        isDone
                          ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="h-4 w-4 md:h-3.5 md:w-3.5" aria-hidden="true" />
                      ) : (
                        <Circle className="h-4 w-4 md:h-3.5 md:w-3.5 text-slate-400" aria-hidden="true" />
                      )}
                      {isDone ? 'Done' : 'Mark'}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
