import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, Code2, Search, X } from 'lucide-react';
import type { CurriculumDay, CurriculumModule } from '../types/portal';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  days: CurriculumDay[];
  modules: CurriculumModule[];
  onSelectDay: (day: CurriculumDay) => void;
  onNavigateTab: (tab: 'TODAY' | 'ROADMAP' | 'MCQ' | 'SNIPPETS' | 'CREATOR') => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  days,
  modules,
  onSelectDay,
  onNavigateTab,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (open) onClose();
      } else if (e.key === 'Escape' && open) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const matchingDays = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return days.slice(0, 6);
    return days
      .filter((d) =>
        [d.day_code, d.primary_track, d.calendar_date, ...d.problems.map((p) => p.name)]
          .join(' ')
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 8);
  }, [days, query]);

  const matchingSnippets = useMemo(() => {
    const q = query.trim().toLowerCase();
    const withSnippets = modules.filter((m) => m.coding_snippet);
    if (!q) return withSnippets.slice(0, 3);
    return withSnippets
      .filter((m) => m.title.toLowerCase().includes(q) || `w${m.week_num}`.includes(q))
      .slice(0, 4);
  }, [modules, query]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4" role="dialog" aria-modal="true" aria-label="Quick search">
      <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]" onClick={onClose} />

      <div className="relative w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden z-10">
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-slate-200">
          <Search className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
          <input
            autoFocus
            type="text"
            placeholder="Jump to day (D45), problem (LRU Cache), or pattern..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-slate-700"
            aria-label="Close search"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-3 text-xs">
          <div>
            <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Schedule Days
            </div>
            {matchingDays.length === 0 ? (
              <div className="px-2.5 py-2 text-slate-500">No matching days</div>
            ) : (
              matchingDays.map((d) => (
                <button
                  key={d.day_code}
                  onClick={() => {
                    onSelectDay(d);
                    onClose();
                  }}
                  className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg hover:bg-slate-100 text-left transition-colors"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Calendar className="h-3.5 w-3.5 text-blue-600 shrink-0" aria-hidden="true" />
                    <span className="font-mono font-bold text-slate-900">{d.day_code}</span>
                    <span className="text-slate-700 truncate">{d.primary_track}</span>
                  </div>
                  <span className="text-[11px] text-slate-400 shrink-0">{d.calendar_date}</span>
                </button>
              ))
            )}
          </div>

          {matchingSnippets.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Coding Snippets
              </div>
              {matchingSnippets.map((m) => (
                <button
                  key={m.id}
                  onClick={() => {
                    onNavigateTab('SNIPPETS');
                    onClose();
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-slate-100 text-left transition-colors"
                >
                  <Code2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                  <span className="font-mono font-semibold text-slate-700">W{m.week_num}</span>
                  <span className="text-slate-700 truncate">{m.title}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
