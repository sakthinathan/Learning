import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  Search,
  Circle,
} from 'lucide-react';
import type { CurriculumDay, CurriculumModule } from '../types/portal';
import { VocalTimer } from './VocalTimer';

interface RoadmapTabProps {
  modules: CurriculumModule[];
  days: CurriculumDay[];
  completedDays: string[];
  onToggleDayComplete: (dayCode: string) => void;
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];

export const RoadmapTab: React.FC<RoadmapTabProps> = ({
  modules,
  days,
  completedDays,
  onToggleDayComplete,
}) => {
  const [selectedMonth, setSelectedMonth] = useState<number>(1);
  const [selectedWeek, setSelectedWeek] = useState<number | 'ALL'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'COMPLETED'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showTimer, setShowTimer] = useState(false);
  const [expandedDay, setExpandedDay] = useState<string | null>(null);

  const moduleMap = useMemo(() => {
    const map = new Map<string, CurriculumModule>();
    modules.forEach((m) => map.set(m.id, m));
    return map;
  }, [modules]);

  const completedSet = useMemo(() => new Set(completedDays), [completedDays]);

  const nextPendingDay = useMemo(
    () => days.find((d) => !completedSet.has(d.day_code)) ?? null,
    [days, completedSet]
  );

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
    <div className="space-y-5">
      {/* Next Up Focus Card (Gives immediate clarity on what to do today) */}
      {nextPendingDay && (
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wide bg-blue-50 text-blue-700 border border-blue-200">
                  Next Up
                </span>
                <span className="font-mono text-sm font-bold text-slate-900">
                  {nextPendingDay.day_code} &bull; {nextPendingDay.calendar_date} ({nextPendingDay.weekday})
                </span>
              </div>
              <h2 className="text-base font-bold text-slate-900 mt-1.5">
                {nextPendingDay.primary_track}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowTimer((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold transition-colors ${
                  showTimer
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {showTimer ? 'Hide 42m Timer' : '42m Vocal Timer'}
              </button>
              <button
                onClick={() => onToggleDayComplete(nextPendingDay.day_code)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Complete {nextPendingDay.day_code}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pt-1 border-t border-slate-100">
            <div>
              <span className="font-semibold text-slate-500 block mb-0.5">Morning (No IDE)</span>
              <span className="text-slate-800">{nextPendingDay.morning_task}</span>
            </div>
            <div>
              <span className="font-semibold text-slate-500 block mb-0.5">Evening / Weekend</span>
              <span className="text-slate-800">
                {nextPendingDay.weekend_ai_task ?? nextPendingDay.evening_task}
              </span>
            </div>
            <div>
              <span className="font-semibold text-slate-500 block mb-1">Target Problems</span>
              <div className="flex flex-wrap gap-1.5">
                {nextPendingDay.problems.map((prob) => (
                  <a
                    key={prob.name}
                    href={prob.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-50 border border-slate-200 hover:border-blue-400 text-slate-800 font-medium transition-colors"
                  >
                    <span>{prob.name}</span>
                    <ExternalLink className="h-3 w-3 text-slate-400" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Learning References for Next Up Day */}
          {moduleMap.get(nextPendingDay.module_id)?.open_source_links && (
            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
              <span className="text-[11px] font-semibold text-slate-500 mr-1">References:</span>
              {moduleMap.get(nextPendingDay.module_id)!.open_source_links.map((link) => (
                <a
                  key={link.label}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 hover:bg-blue-50 text-[11px] font-medium text-slate-700 hover:text-blue-700 transition-colors"
                >
                  <span>{link.label}</span>
                  <ExternalLink className="h-2.5 w-2.5 text-slate-400" aria-hidden="true" />
                </a>
              ))}
            </div>
          )}
        </div>
      )}

      {showTimer && <VocalTimer />}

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
            <option value="COMPLETED">Completed ({filteredCompletedCount})</option>
          </select>
        </div>
      </div>

      {/* Clean White Schedule Table */}
      <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
        <div className="hidden md:grid md:grid-cols-12 gap-4 px-5 py-2.5 bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          <div className="col-span-2">Day &amp; Date</div>
          <div className="col-span-3">Pattern / Track</div>
          <div className="col-span-5">Problems &amp; Focus</div>
          <div className="col-span-2 text-right">Status</div>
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
              const isExpanded = expandedDay === day.day_code;

              return (
                <div
                  key={day.day_code}
                  className={`transition-colors ${
                    isDone ? 'bg-emerald-50/40' : 'hover:bg-slate-50/80'
                  }`}
                >
                  <div className="px-5 py-3.5 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-center">
                    {/* Col 1: Day & Date */}
                    <div className="md:col-span-2">
                      <div className="font-mono text-xs font-bold text-slate-900 tabular-nums">
                        {day.day_code} &bull; {day.calendar_date.slice(5)}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {day.weekday} {mod ? `• W${mod.week_num}` : ''}
                      </div>
                    </div>

                    {/* Col 2: Pattern */}
                    <div className="md:col-span-3">
                      <div className="text-xs font-semibold text-slate-800">
                        {day.primary_track}
                      </div>
                      {day.weekend_ai_task && (
                        <span className="inline-block mt-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                          Spring AI + React
                        </span>
                      )}
                    </div>

                    {/* Col 3: Problems */}
                    <div className="md:col-span-5 flex flex-wrap items-center gap-1.5">
                      {day.problems.map((prob) => (
                        <a
                          key={prob.name}
                          href={prob.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-50 border border-slate-200 hover:border-blue-400 text-[11px] font-medium text-slate-700 transition-colors"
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
                            {prob.difficulty[0]}
                          </span>
                          <ExternalLink className="h-2.5 w-2.5 text-slate-400" aria-hidden="true" />
                        </a>
                      ))}
                    </div>

                    {/* Col 4: Actions */}
                    <div className="md:col-span-2 flex items-center justify-end gap-2 pt-1 md:pt-0">
                      <button
                        onClick={() => setExpandedDay(isExpanded ? null : day.day_code)}
                        className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1 px-3 py-2 md:py-1 rounded-lg text-xs font-medium text-slate-600 bg-slate-50 md:bg-transparent border border-slate-200 md:border-transparent hover:text-slate-900 hover:bg-slate-100 active:scale-[0.98] transition-all"
                        aria-expanded={isExpanded}
                      >
                        <span>Plan</span>
                        {isExpanded ? (
                          <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </button>

                      <button
                        onClick={() => onToggleDayComplete(day.day_code)}
                        className={`flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2 md:py-1.5 rounded-lg text-xs font-semibold border active:scale-[0.98] transition-all ${
                          isDone
                            ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        {isDone ? (
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Circle className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        )}
                        {isDone ? 'Done' : 'Mark'}
                      </button>
                    </div>
                  </div>

                  {/* Expanded Hourly Plan */}
                  {isExpanded && (
                    <div className="px-5 pb-4 pt-2 bg-slate-50/90 border-t border-slate-100 text-xs text-slate-700 grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      <div>
                        <span className="font-semibold text-slate-900">Morning: </span>
                        {day.morning_task}
                      </div>
                      <div>
                        <span className="font-semibold text-slate-900">Work / Comm: </span>
                        {day.work_comm_task}
                      </div>
                      <div className="md:col-span-2">
                        <span className="font-semibold text-slate-900">Evening: </span>
                        {day.evening_task}
                      </div>
                      {day.weekend_ai_task && (
                        <div className="md:col-span-2">
                          <span className="font-semibold text-blue-700">Weekend AI: </span>
                          {day.weekend_ai_task}
                        </div>
                      )}
                      {mod && mod.open_source_links.length > 0 && (
                        <div className="md:col-span-2 flex flex-wrap items-center gap-2 pt-1">
                          <span className="font-semibold text-slate-500">Resources:</span>
                          {mod.open_source_links.map((link) => (
                            <a
                              key={link.label}
                              href={link.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-blue-600 hover:underline"
                            >
                              {link.label}
                              <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
