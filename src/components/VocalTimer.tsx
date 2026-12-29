import React, { useEffect, useState } from 'react';
import { Clock, Pause, Play, RotateCcw, SkipForward } from 'lucide-react';

interface Phase {
  name: string;
  minutes: number;
  color: string;
  barColor: string;
  prompt: string;
}

const PHASES: Phase[] = [
  {
    name: '1. Clarify',
    minutes: 4,
    color: 'text-blue-600',
    barColor: 'bg-blue-600',
    prompt: 'Confirm input bounds (N), duplicates, negatives, sortedness, mutability, and return format.',
  },
  {
    name: '2. Plan',
    minutes: 6,
    color: 'text-amber-600',
    barColor: 'bg-amber-500',
    prompt: 'Compare brute-force vs optimal. State Time & Space Big-O aloud before writing code.',
  },
  {
    name: '3. Code',
    minutes: 25,
    color: 'text-emerald-600',
    barColor: 'bg-emerald-600',
    prompt: 'Write clean Java without autocomplete. Narrate loop invariants and helper boundaries.',
  },
  {
    name: '4. Test',
    minutes: 7,
    color: 'text-teal-600',
    barColor: 'bg-teal-600',
    prompt: 'Dry-run empty input, 1-element, duplicates, and boundary indices line by line.',
  },
];

export const VocalTimer: React.FC = () => {
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(PHASES[0].minutes * 60);
  const [running, setRunning] = useState(false);

  const currentPhase = PHASES[phaseIdx];

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          if (phaseIdx < PHASES.length - 1) {
            const nextIdx = phaseIdx + 1;
            setPhaseIdx(nextIdx);
            return PHASES[nextIdx].minutes * 60;
          }
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, phaseIdx]);

  const handleSelectPhase = (idx: number) => {
    setRunning(false);
    setPhaseIdx(idx);
    setSecondsLeft(PHASES[idx].minutes * 60);
  };

  const handleReset = () => {
    setRunning(false);
    setPhaseIdx(0);
    setSecondsLeft(PHASES[0].minutes * 60);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const totalPhaseSeconds = currentPhase.minutes * 60;
  const elapsedPct = Math.round(((totalPhaseSeconds - secondsLeft) / totalPhaseSeconds) * 100);

  return (
    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Clock className="h-5 w-5 text-blue-600" aria-hidden="true" />
          <div>
            <h3 className="text-sm font-bold text-slate-900">42-Minute Vocal Interview Timer</h3>
            <p className="text-xs text-slate-500">
              Clarify (4m) &rarr; Plan (6m) &rarr; Code (25m) &rarr; Test (7m)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            aria-live="polite"
            className={`font-mono tabular-nums text-2xl font-bold ${currentPhase.color}`}
          >
            {mins}:{secs}
          </span>
          <button
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
          >
            {running ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
            {running ? 'Pause' : 'Start'}
          </button>
          <button
            onClick={() => handleSelectPhase((phaseIdx + 1) % PHASES.length)}
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors"
            title="Next Phase"
            aria-label="Skip to next phase"
          >
            <SkipForward className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            onClick={handleReset}
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors"
            title="Reset Timer"
            aria-label="Reset timer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {PHASES.map((p, idx) => (
          <button
            key={p.name}
            onClick={() => handleSelectPhase(idx)}
            className={`px-3 py-2 rounded-lg text-xs font-semibold border text-left transition-colors ${
              idx === phaseIdx
                ? 'bg-blue-50 border-blue-300 text-slate-900'
                : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
            }`}
          >
            {p.name} ({p.minutes}m)
          </button>
        ))}
      </div>

      <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
        <div
          className={`h-full transition-all duration-200 ${currentPhase.barColor}`}
          style={{ width: `${elapsedPct}%` }}
        />
      </div>

      <p className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 leading-relaxed">
        <span className={`font-semibold ${currentPhase.color}`}>{currentPhase.name}:</span>{' '}
        {currentPhase.prompt}
      </p>
    </div>
  );
};
