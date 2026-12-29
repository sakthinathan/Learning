import type { CurriculumModule, McqItem, QuizType } from '../types/portal';

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export interface QuizGenerationParams {
  mode: QuizType;
  targetWeek: number;
  targetMonth: number;
  allMcqs: McqItem[];
  modules: CurriculumModule[];
  wrongMcqIds: string[];
}

/**
 * Cumulative Snowball MCQ Generator:
 * - DAILY (5 Qs): Prioritizes targetWeek + wrong_mcq_ids from <= targetWeek.
 * - WEEKLY (15 Qs): 60% (9 Qs) from targetWeek N, 40% (6 Qs) from Weeks 1..(N-1),
 *   strongly prioritizing questions in wrong_mcq_ids so past weak areas resurface.
 * - MONTHLY (30 Qs): Cumulative exam across all weeks in Months 1..M,
 *   weighting wrong_mcq_ids first.
 */
export function generateSnowballQuiz({
  mode,
  targetWeek,
  targetMonth,
  allMcqs,
  modules,
  wrongMcqIds,
}: QuizGenerationParams): McqItem[] {
  const wrongSet = new Set(wrongMcqIds);

  if (mode === 'DAILY') {
    const weekPool = allMcqs.filter((q) => q.week_num === targetWeek);
    const priorWrong = allMcqs.filter((q) => q.week_num < targetWeek && wrongSet.has(q.id));
    const fallbackPool = allMcqs.filter((q) => q.week_num <= targetWeek && q.week_num !== targetWeek);

    const selected: McqItem[] = [];
    const usedIds = new Set<string>();

    // Prioritize wrong answers in targetWeek, then remaining in targetWeek
    const weekWrong = shuffle(weekPool.filter((q) => wrongSet.has(q.id)));
    const weekRest = shuffle(weekPool.filter((q) => !wrongSet.has(q.id)));

    for (const q of [...weekWrong, ...weekRest, ...shuffle(priorWrong), ...shuffle(fallbackPool)]) {
      if (selected.length >= 5) break;
      if (!usedIds.has(q.id)) {
        selected.push(q);
        usedIds.add(q.id);
      }
    }
    return selected;
  }

  if (mode === 'WEEKLY') {
    const totalTarget = 15;
    const currentWeekTarget = 9; // 60%
    const priorWeeksTarget = 6; // 40%

    const currentWeekPool = allMcqs.filter((q) => q.week_num === targetWeek);
    const priorWeeksPool = allMcqs.filter((q) => q.week_num < targetWeek);

    const currentPrioritized = [
      ...shuffle(currentWeekPool.filter((q) => wrongSet.has(q.id))),
      ...shuffle(currentWeekPool.filter((q) => !wrongSet.has(q.id))),
    ];

    const priorPrioritized = [
      ...shuffle(priorWeeksPool.filter((q) => wrongSet.has(q.id))),
      ...shuffle(priorWeeksPool.filter((q) => !wrongSet.has(q.id))),
    ];

    const selected: McqItem[] = [];
    const usedIds = new Set<string>();

    for (const q of currentPrioritized) {
      if (selected.length >= currentWeekTarget) break;
      if (!usedIds.has(q.id)) {
        selected.push(q);
        usedIds.add(q.id);
      }
    }

    let priorAdded = 0;
    for (const q of priorPrioritized) {
      if (priorAdded >= priorWeeksTarget || selected.length >= totalTarget) break;
      if (!usedIds.has(q.id)) {
        selected.push(q);
        usedIds.add(q.id);
        priorAdded++;
      }
    }

    // Backfill if bank has fewer than 9 in current week or fewer than 6 in prior weeks
    const remainingPool = shuffle(
      allMcqs.filter((q) => q.week_num <= targetWeek && !usedIds.has(q.id))
    );
    for (const q of remainingPool) {
      if (selected.length >= totalTarget) break;
      selected.push(q);
      usedIds.add(q.id);
    }

    return shuffle(selected);
  }

  // MONTHLY (30 Qs) across Months 1..targetMonth
  const allowedModuleIds = new Set(
    modules.filter((m) => m.month_num <= targetMonth).map((m) => m.id)
  );
  const monthPool = allMcqs.filter((q) => allowedModuleIds.has(q.module_id));
  const poolToUse = monthPool.length > 0 ? monthPool : allMcqs;

  const wrongFirst = [
    ...shuffle(poolToUse.filter((q) => wrongSet.has(q.id))),
    ...shuffle(poolToUse.filter((q) => !wrongSet.has(q.id))),
  ];

  return wrongFirst.slice(0, Math.min(30, wrongFirst.length));
}
