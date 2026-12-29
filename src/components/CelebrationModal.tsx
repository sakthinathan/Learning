import React, { useEffect, useRef } from 'react';
import { Award, Flame, PartyPopper, Sparkles, X } from 'lucide-react';

interface CelebrationModalProps {
  dayCode: string | null;
  displayName: string;
  completedCount: number;
  streakCount: number;
  onClose: () => void;
}

export const CelebrationModal: React.FC<CelebrationModalProps> = ({
  dayCode,
  displayName,
  completedCount,
  streakCount,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!dayCode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dayCode, onClose]);

  useEffect(() => {
    if (!dayCode) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#2563EB', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6', '#06B6D4'];
    const particles = Array.from({ length: 90 }, (_, idx) => {
      const fromLeft = idx % 2 === 0;
      const startX = fromLeft ? canvas.width * 0.25 : canvas.width * 0.75;
      const startY = canvas.height * 0.55;
      const angle = (fromLeft ? -Math.PI / 3 : (-2 * Math.PI) / 3) + (Math.random() - 0.5) * 0.9;
      const speed = 7 + Math.random() * 9;
      return {
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3,
        size: 5 + Math.random() * 5,
        color: colors[idx % colors.length],
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.2,
        alpha: 1,
      };
    });

    let rafId = 0;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.32; // gravity
        p.vx *= 0.99;
        p.rotation += p.vr;
        if (p.y > canvas.height * 0.85) {
          p.alpha -= 0.03;
        }
        if (p.alpha > 0.02 && p.y < canvas.height + 20) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
          ctx.restore();
        }
      }
      if (alive) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [dayCode]);

  if (!dayCode) return null;

  const firstName = displayName.split(' ')[0] || 'Champion';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Daily completion celebration"
    >
      <div className="fixed inset-0 bg-slate-900/45 backdrop-blur-[2px]" onClick={onClose} />

      <canvas
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none z-20"
        aria-hidden="true"
      />

      <div className="relative w-full max-w-sm rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 text-center space-y-4 z-30">
        <button
          onClick={onClose}
          className="absolute right-3.5 top-3.5 p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          aria-label="Close celebration"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="mx-auto h-14 w-14 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
          <PartyPopper className="h-7 w-7" aria-hidden="true" />
        </div>

        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            {dayCode} Complete
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            Congratulations, {firstName}!
          </h2>
          <p className="text-sm sm:text-xs text-slate-600 leading-relaxed">
            You&apos;ve done it for today &mdash; you are{' '}
            <span className="font-semibold text-slate-900">one step ahead toward Google</span>!
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5">
            <div className="text-[11px] text-slate-500">Progress</div>
            <div className="font-mono text-sm font-bold text-slate-900 tabular-nums inline-flex items-center gap-1 mt-0.5">
              <Award className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              {completedCount} / 181
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5">
            <div className="text-[11px] text-slate-500">Streak</div>
            <div className="font-mono text-sm font-bold text-slate-900 tabular-nums inline-flex items-center gap-1 mt-0.5">
              <Flame className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
              {streakCount}d
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm sm:text-xs font-bold transition-colors"
        >
          Keep Going
        </button>
      </div>
    </div>
  );
};
