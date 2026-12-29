import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Brain,
  CheckCircle2,
  Play,
  RefreshCw,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import type { CurriculumModule, McqItem, QuizHistoryEntry, QuizType } from '../types/portal';
import { generateSnowballQuiz } from '../utils/quizGenerator';

interface McqEngineTabProps {
  modules: CurriculumModule[];
  mcqs: McqItem[];
  wrongMcqIds: string[];
  quizHistory: QuizHistoryEntry[];
  onRecordQuizResult: (
    entry: QuizHistoryEntry,
    newlyWrongIds: string[],
    resolvedWrongIds: string[]
  ) => void;
}

export const McqEngineTab: React.FC<McqEngineTabProps> = ({
  modules,
  mcqs,
  wrongMcqIds,
  quizHistory,
  onRecordQuizResult,
}) => {
  const [mode, setMode] = useState<QuizType>('WEEKLY');
  const [targetWeek, setTargetWeek] = useState<number>(1);
  const [targetMonth, setTargetMonth] = useState<number>(1);
  const [activeQuiz, setActiveQuiz] = useState<McqItem[] | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const wrongSet = useMemo(() => new Set(wrongMcqIds), [wrongMcqIds]);

  const handleStartQuiz = () => {
    const generated = generateSnowballQuiz({
      mode,
      targetWeek,
      targetMonth,
      allMcqs: mcqs,
      modules,
      wrongMcqIds,
    });
    setActiveQuiz(generated);
    setAnswers({});
    setSubmitted(false);
  };

  const handleSelectOption = (mcqId: string, optionIdx: number) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [mcqId]: optionIdx }));
  };

  const handleSubmitQuiz = () => {
    if (!activeQuiz || activeQuiz.length === 0) return;
    let score = 0;
    const newlyWrong: string[] = [];
    const resolvedWrong: string[] = [];

    for (const q of activeQuiz) {
      const picked = answers[q.id];
      if (picked === q.answer_index) {
        score += 1;
        if (wrongSet.has(q.id)) {
          resolvedWrong.push(q.id);
        }
      } else {
        newlyWrong.push(q.id);
      }
    }

    setSubmitted(true);
    onRecordQuizResult(
      {
        date: new Date().toISOString().slice(0, 10),
        type: mode,
        week: mode === 'MONTHLY' ? targetMonth * 4 : targetWeek,
        score,
        total: activeQuiz.length,
      },
      newlyWrong,
      resolvedWrong
    );
  };

  const currentScore = useMemo(() => {
    if (!activeQuiz) return 0;
    return activeQuiz.reduce((acc, q) => acc + (answers[q.id] === q.answer_index ? 1 : 0), 0);
  }, [activeQuiz, answers]);

  const answeredCount = activeQuiz ? Object.keys(answers).length : 0;

  return (
    <div className="space-y-5">
      {/* Config Card */}
      <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Brain className="h-5 w-5 text-blue-600" aria-hidden="true" />
            <div>
              <h2 className="text-base font-bold text-slate-900">Cumulative Snowball MCQ Engine</h2>
              <p className="text-xs text-slate-500">
                Spaced repetition resurfaces your {wrongMcqIds.length} missed question(s)
              </p>
            </div>
          </div>

          <span className="px-2.5 py-1 rounded-md text-xs font-mono font-semibold tabular-nums bg-rose-50 text-rose-700 border border-rose-200">
            Weak Queue: {wrongMcqIds.length} Qs
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <button
            onClick={() => setMode('DAILY')}
            className={`p-3.5 rounded-xl border text-left transition-colors ${
              mode === 'DAILY'
                ? 'bg-blue-50 border-blue-400 text-slate-900'
                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <div className="text-xs font-bold text-blue-700">1. Daily Micro-Quiz (5 Qs)</div>
            <div className="text-[11px] text-slate-600 mt-1">
              Focused on Week N DSA, Java internals, AI, and Comm concepts.
            </div>
          </button>

          <button
            onClick={() => setMode('WEEKLY')}
            className={`p-3.5 rounded-xl border text-left transition-colors ${
              mode === 'WEEKLY'
                ? 'bg-blue-50 border-blue-400 text-slate-900'
                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <div className="text-xs font-bold text-blue-700">2. Weekly Cumulative Mock (15 Qs)</div>
            <div className="text-[11px] text-slate-600 mt-1">
              60% (9 Qs) Week N + 40% (6 Qs) Weeks 1..N-1 prioritizing missed Qs.
            </div>
          </button>

          <button
            onClick={() => setMode('MONTHLY')}
            className={`p-3.5 rounded-xl border text-left transition-colors ${
              mode === 'MONTHLY'
                ? 'bg-blue-50 border-blue-400 text-slate-900'
                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <div className="text-xs font-bold text-blue-700">3. Monthly Master Exam (30 Qs)</div>
            <div className="text-[11px] text-slate-600 mt-1">
              Cumulative assessment across all weeks in Months 1..M.
            </div>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {mode === 'MONTHLY' ? (
            <div className="flex items-center gap-2">
              <label htmlFor="target-month" className="text-xs text-slate-700 font-medium">
                Target Month (1–M):
              </label>
              <select
                id="target-month"
                value={targetMonth}
                onChange={(e) => setTargetMonth(Number(e.target.value))}
                className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900"
              >
                {[1, 2, 3, 4, 5, 6].map((m) => (
                  <option key={m} value={m}>
                    Months 1 – {m}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <label htmlFor="target-week" className="text-xs text-slate-700 font-medium">
                Target Week (N):
              </label>
              <select
                id="target-week"
                value={targetWeek}
                onChange={(e) => setTargetWeek(Number(e.target.value))}
                className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900"
              >
                {Array.from({ length: 26 }, (_, i) => i + 1).map((w) => (
                  <option key={w} value={w}>
                    Week {w}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            onClick={handleStartQuiz}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            {activeQuiz ? 'New Quiz Set' : 'Start Quiz'}
          </button>
        </div>
      </div>

      {/* Active Quiz */}
      {activeQuiz && (
        <div className="space-y-4">
          {!submitted && (
            <div className="rounded-xl bg-white border border-slate-200 px-4 py-3 flex items-center justify-between gap-4">
              <span className="text-xs text-slate-700 font-medium tabular-nums">
                Answered {answeredCount} of {activeQuiz.length}
              </span>
              <div className="flex-1 max-w-xs h-1.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-blue-600 transition-all duration-200"
                  style={{
                    width: `${Math.round((answeredCount / Math.max(1, activeQuiz.length)) * 100)}%`,
                  }}
                />
              </div>
            </div>
          )}

          {submitted && (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 tabular-nums">
                  Quiz Complete: {currentScore} / {activeQuiz.length} (
                  {Math.round((currentScore / activeQuiz.length) * 100)}%)
                </h3>
                <p className="text-xs text-slate-600">
                  Missed questions were added to your weak queue; resolved ones were cleared.
                </p>
              </div>
              <button
                onClick={handleStartQuiz}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-xs font-semibold text-slate-800 transition-colors"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Retry Quiz
              </button>
            </div>
          )}

          {activeQuiz.map((q, idx) => {
            const picked = answers[q.id];
            const isCorrect = picked === q.answer_index;
            const wasWrongBefore = wrongSet.has(q.id);

            return (
              <div key={q.id} className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-blue-600">Q{idx + 1}</span>
                    <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-700">
                      Week {q.week_num}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-blue-50 text-blue-700">
                      {q.track}
                    </span>
                    {wasWrongBefore && (
                      <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-rose-50 text-rose-700">
                        Weak Queue
                      </span>
                    )}
                  </div>
                  {submitted &&
                    (isCorrect ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Correct
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700">
                        <XCircle className="h-4 w-4" aria-hidden="true" /> Incorrect
                      </span>
                    ))}
                </div>

                <p className="text-sm font-medium text-slate-900 leading-relaxed">{q.question}</p>

                <div className="grid grid-cols-1 gap-2">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = picked === optIdx;
                    const isAnswer = q.answer_index === optIdx;
                    let cls = 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100';

                    if (submitted) {
                      if (isAnswer) {
                        cls = 'bg-emerald-50 border-emerald-500 text-emerald-900 font-medium';
                      } else if (isSelected && !isAnswer) {
                        cls = 'bg-rose-50 border-rose-400 text-rose-900';
                      }
                    } else if (isSelected) {
                      cls = 'bg-blue-50 border-blue-500 text-blue-950 font-medium';
                    }

                    return (
                      <button
                        key={optIdx}
                        onClick={() => handleSelectOption(q.id, optIdx)}
                        className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs transition-colors ${cls}`}
                      >
                        <span className="font-mono font-bold mr-2">
                          {String.fromCharCode(65 + optIdx)}.
                        </span>
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {submitted && (
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-700 leading-relaxed">
                    <span className="font-semibold text-slate-900">Explanation: </span>
                    {q.explanation}
                  </div>
                )}
              </div>
            );
          })}

          {!submitted && (
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setActiveQuiz(null)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-xs font-semibold text-slate-700 transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Cancel
              </button>
              <button
                onClick={handleSubmitQuiz}
                className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
              >
                Submit &amp; Grade
              </button>
            </div>
          )}
        </div>
      )}

      {/* History */}
      <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5 space-y-3">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-blue-600" aria-hidden="true" />
          <h3 className="text-sm font-bold text-slate-900">Quiz Performance History</h3>
        </div>
        {quizHistory.length === 0 ? (
          <p className="text-xs text-slate-500">Complete your first quiz to track accuracy trends here.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
            {quizHistory.slice(-12).map((h, i) => {
              const pct = Math.round((h.score / Math.max(1, h.total)) * 100);
              return (
                <div key={i} className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-blue-700">{h.type}</span>
                    <span className="text-slate-500 font-mono">W{h.week}</span>
                  </div>
                  <div className="h-14 flex items-end bg-white border border-slate-200 rounded-md p-1">
                    <div
                      className={`w-full rounded ${
                        pct >= 80 ? 'bg-emerald-500' : pct >= 60 ? 'bg-amber-400' : 'bg-rose-500'
                      }`}
                      style={{ height: `${Math.max(10, pct)}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                    <span className="text-slate-900 font-bold">{pct}%</span>
                    <span className="text-slate-500">
                      {h.score}/{h.total}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
