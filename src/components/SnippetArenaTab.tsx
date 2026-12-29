import React, { useMemo, useState } from 'react';
import { CheckCircle2, Code2, Eye, EyeOff, Lightbulb, RotateCcw } from 'lucide-react';
import type { CurriculumModule } from '../types/portal';

interface SnippetArenaTabProps {
  modules: CurriculumModule[];
  completedSnippetIds: string[];
  onToggleSnippetMastered: (moduleId: string) => void;
}

export const SnippetArenaTab: React.FC<SnippetArenaTabProps> = ({
  modules,
  completedSnippetIds,
  onToggleSnippetMastered,
}) => {
  const snippetModules = useMemo(
    () => modules.filter((m) => m.coding_snippet && m.coding_snippet.starterCode),
    [modules]
  );

  const [selectedId, setSelectedId] = useState<string>(snippetModules[0]?.id ?? '');
  const activeModule = useMemo(
    () => snippetModules.find((m) => m.id === selectedId) ?? snippetModules[0],
    [snippetModules, selectedId]
  );

  const [codeDrafts, setCodeDrafts] = useState<Record<string, string>>({});
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  if (!activeModule || !activeModule.coding_snippet) {
    return (
      <div className="rounded-2xl bg-white border border-slate-200 p-6 text-xs text-slate-500">
        No coding snippets found. Add one in Creator Mode.
      </div>
    );
  }

  const snippet = activeModule.coding_snippet;
  const currentCode = codeDrafts[activeModule.id] ?? snippet.starterCode;
  const isMastered = completedSnippetIds.includes(activeModule.id);

  const handleSelectModule = (id: string) => {
    setSelectedId(id);
    setShowHint(false);
    setShowSolution(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const updated = currentCode.substring(0, start) + '    ' + currentCode.substring(end);
      setCodeDrafts((prev) => ({ ...prev, [activeModule.id]: updated }));
      window.requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 4;
      });
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Mobile Snippet Picker */}
      <div className="lg:hidden rounded-xl bg-white border border-slate-200 p-3 flex items-center justify-between gap-3">
        <label htmlFor="mobile-snippet-select" className="text-xs font-semibold text-slate-700 shrink-0">
          Snippet ({completedSnippetIds.length}/{snippetModules.length}):
        </label>
        <select
          id="mobile-snippet-select"
          value={activeModule.id}
          onChange={(e) => handleSelectModule(e.target.value)}
          className="flex-1 px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900"
        >
          {snippetModules.map((m) => (
            <option key={m.id} value={m.id}>
              W{m.week_num} ({m.coding_snippet?.language.toUpperCase()}) - {m.title}
            </option>
          ))}
        </select>
      </div>

      {/* Desktop Left Sidebar */}
      <div className="hidden lg:block lg:col-span-4 rounded-2xl bg-white border border-slate-200 shadow-sm p-4 space-y-2 h-fit">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Code2 className="h-4 w-4 text-blue-600" aria-hidden="true" />
            <h2 className="text-sm font-bold text-slate-900">No-Autocomplete Arena</h2>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            {completedSnippetIds.length}/{snippetModules.length}
          </span>
        </div>

        <div className="space-y-1.5 max-h-[560px] overflow-y-auto pr-1">
          {snippetModules.map((m) => {
            const mastered = completedSnippetIds.includes(m.id);
            const isSelected = m.id === activeModule.id;
            return (
              <button
                key={m.id}
                onClick={() => handleSelectModule(m.id)}
                className={`w-full text-left p-3 rounded-xl border transition-colors ${
                  isSelected
                    ? 'bg-blue-50 border-blue-400 text-slate-900'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="font-mono">
                    W{m.week_num} &bull; {m.coding_snippet?.language.toUpperCase()}
                  </span>
                  {mastered && <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{m.title}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Editor Area */}
      <div className="lg:col-span-8 space-y-4">
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-xs font-mono font-bold bg-blue-50 text-blue-700 border border-blue-200">
                  Week {activeModule.week_num}
                </span>
                <span className="px-2 py-0.5 rounded text-xs font-mono bg-slate-100 text-slate-700 border border-slate-200">
                  {snippet.language}
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-900 mt-2">{activeModule.title}</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{snippet.prompt}</p>
            </div>

            <button
              onClick={() => onToggleSnippetMastered(activeModule.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                isMastered
                  ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {isMastered ? 'Mastered' : 'Mark Mastered'}
            </button>
          </div>

          <div className={`grid grid-cols-1 gap-4 ${showSolution ? 'xl:grid-cols-2' : ''}`}>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>Plain Editor (Autocomplete &amp; Spellcheck Off)</span>
                <button
                  onClick={() =>
                    setCodeDrafts((prev) => ({ ...prev, [activeModule.id]: snippet.starterCode }))
                  }
                  className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-900 transition-colors"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" /> Reset Starter
                </button>
              </div>
              <textarea
                aria-label="Plain-text code editor"
                value={currentCode}
                onChange={(e) =>
                  setCodeDrafts((prev) => ({ ...prev, [activeModule.id]: e.target.value }))
                }
                onKeyDown={handleKeyDown}
                spellCheck={false}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                rows={16}
                className="w-full rounded-xl bg-slate-50 border border-slate-300 p-4 font-mono text-xs text-slate-900 leading-relaxed resize-y"
              />
            </div>

            {showSolution && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-blue-700">Reference Solution</div>
                <pre className="rounded-xl bg-slate-50 border border-blue-200 p-4 font-mono text-xs text-slate-900 overflow-x-auto leading-relaxed max-h-[380px]">
                  {snippet.solution}
                </pre>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowHint((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-semibold transition-colors"
            >
              <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
              {showHint ? 'Hide Hint' : 'Show Hint'}
            </button>
            <button
              onClick={() => setShowSolution((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 text-xs font-semibold transition-colors"
            >
              {showSolution ? (
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {showSolution ? 'Hide Solution' : 'Compare Solution'}
            </button>
          </div>

          {showHint && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900 leading-relaxed">
              <span className="font-bold">Hint: </span>
              {snippet.hint}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
