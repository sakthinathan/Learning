import React, { useState } from 'react';
import { Download, Plus, Shield, Trash2, Upload } from 'lucide-react';
import type {
  CurriculumDay,
  CurriculumModule,
  McqItem,
  McqTrack,
  PortalBackup,
} from '../types/portal';

interface CreatorManagerTabProps {
  creatorMode: boolean;
  modules: CurriculumModule[];
  days: CurriculumDay[];
  mcqs: McqItem[];
  onSaveModule: (mod: CurriculumModule) => Promise<void>;
  onDeleteModule: (id: string) => Promise<void>;
  onSaveDay: (day: CurriculumDay) => Promise<void>;
  onDeleteDay: (dayCode: string) => Promise<void>;
  onSaveMcq: (mcq: McqItem) => Promise<void>;
  onDeleteMcq: (id: string) => Promise<void>;
  onImportBackup: (backup: PortalBackup) => Promise<void>;
}

export const CreatorManagerTab: React.FC<CreatorManagerTabProps> = ({
  creatorMode,
  modules,
  days,
  mcqs,
  onSaveModule,
  onDeleteModule,
  onSaveDay,
  onDeleteDay,
  onSaveMcq,
  onDeleteMcq,
  onImportBackup,
}) => {
  const [section, setSection] = useState<'MODULES' | 'DAYS' | 'MCQS'>('MODULES');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [modId, setModId] = useState('');
  const [modMonth, setModMonth] = useState(1);
  const [modWeek, setModWeek] = useState(1);
  const [modTitle, setModTitle] = useState('');
  const [modDsa, setModDsa] = useState('');
  const [modAi, setModAi] = useState('');
  const [modComm, setModComm] = useState('');

  const [dayCode, setDayCode] = useState('');
  const [dayDate, setDayDate] = useState('2027-01-01');
  const [dayWeekday, setDayWeekday] = useState('Fri');
  const [dayModuleId, setDayModuleId] = useState(modules[0]?.id ?? 'm1-w1');
  const [dayTrack, setDayTrack] = useState('');
  const [dayMorning, setDayMorning] = useState('');
  const [dayComm, setDayComm] = useState('');
  const [dayEvening, setDayEvening] = useState('');

  const [mcqModuleId, setMcqModuleId] = useState(modules[0]?.id ?? 'm1-w1');
  const [mcqWeek, setMcqWeek] = useState(1);
  const [mcqTrack, setMcqTrack] = useState<McqTrack>('DSA');
  const [mcqQuestion, setMcqQuestion] = useState('');
  const [opt0, setOpt0] = useState('');
  const [opt1, setOpt1] = useState('');
  const [opt2, setOpt2] = useState('');
  const [opt3, setOpt3] = useState('');
  const [answerIdx, setAnswerIdx] = useState(0);
  const [explanation, setExplanation] = useState('');

  if (!creatorMode) {
    return (
      <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-8 text-center space-y-2">
        <Shield className="h-8 w-8 text-blue-600 mx-auto" aria-hidden="true" />
        <h3 className="text-base font-bold text-slate-900">Creator Mode is Off</h3>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          Enable &ldquo;Creator: On&rdquo; in the top header to add or remove modules, days, MCQs,
          or export and import JSON curriculum backups.
        </p>
      </div>
    );
  }

  const handleExportJson = () => {
    const backup: PortalBackup = {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      modules,
      days,
      mcqs,
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `swe-ai-181-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as PortalBackup;
      if (!Array.isArray(parsed.modules) || !Array.isArray(parsed.days) || !Array.isArray(parsed.mcqs)) {
        throw new Error('Invalid backup schema.');
      }
      await onImportBackup(parsed);
      setStatusMsg('Backup imported successfully.');
    } catch (err) {
      setStatusMsg(`Import failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
  };

  const handleCreateModule = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = modId.trim() || `m${modMonth}-w${modWeek}-${Date.now()}`;
    await onSaveModule({
      id,
      month_num: modMonth,
      week_num: modWeek,
      title: modTitle.trim() || `Week ${modWeek} Module`,
      dsa_topics: modDsa.split(',').map((s) => s.trim()).filter(Boolean),
      ai_weekend_topic: modAi.trim(),
      comm_goal: modComm.trim(),
      open_source_links: [],
      coding_snippet: null,
      sort_order: modules.length + 1,
    });
    setModId('');
    setModTitle('');
    setModDsa('');
    setModAi('');
    setModComm('');
    setStatusMsg(`Saved module ${id}`);
  };

  const handleCreateDay = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = dayCode.trim().toUpperCase() || `D${days.length + 1}`;
    await onSaveDay({
      day_code: code,
      calendar_date: dayDate,
      weekday: dayWeekday,
      module_id: dayModuleId,
      primary_track: dayTrack.trim() || 'Custom Drill',
      morning_task: dayMorning.trim() || '7:30 AM: Java template drill',
      work_comm_task: dayComm.trim() || 'Work: Standup/PR clarity',
      evening_task: dayEvening.trim() || '8:30 PM: LeetCode practice',
      weekend_ai_task: null,
      problems: [],
    });
    setDayCode('');
    setDayTrack('');
    setStatusMsg(`Saved day ${code}`);
  };

  const handleCreateMcq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mcqQuestion.trim()) return;
    const id = crypto.randomUUID();
    await onSaveMcq({
      id,
      module_id: mcqModuleId,
      week_num: mcqWeek,
      track: mcqTrack,
      question: mcqQuestion.trim(),
      options: [opt0.trim(), opt1.trim(), opt2.trim(), opt3.trim()],
      answer_index: answerIdx,
      explanation: explanation.trim(),
    });
    setMcqQuestion('');
    setOpt0('');
    setOpt1('');
    setOpt2('');
    setOpt3('');
    setExplanation('');
    setStatusMsg('Added new MCQ to bank.');
  };

  const inputCls =
    'px-3 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400';

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {(['MODULES', 'DAYS', 'MCQS'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setSection(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold tabular-nums transition-colors ${
                section === tab
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {tab} ({tab === 'MODULES' ? modules.length : tab === 'DAYS' ? days.length : mcqs.length})
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 border border-slate-300 transition-colors"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" /> Export JSON
          </button>
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer transition-colors">
            <Upload className="h-3.5 w-3.5" aria-hidden="true" /> Import JSON
            <input type="file" accept="application/json" onChange={handleImportJson} className="hidden" />
          </label>
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2 text-xs text-emerald-800">
          {statusMsg}
        </div>
      )}

      {section === 'MODULES' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form
            onSubmit={handleCreateModule}
            className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 shadow-sm p-4 space-y-3 h-fit"
          >
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Plus className="h-4 w-4 text-blue-600" aria-hidden="true" /> Add / Update Module
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <input
                aria-label="Module ID"
                placeholder="ID (e.g. m1-w1)"
                value={modId}
                onChange={(e) => setModId(e.target.value)}
                className={inputCls}
              />
              <div className="flex gap-2">
                <input
                  aria-label="Month number"
                  type="number"
                  min={1}
                  max={6}
                  value={modMonth}
                  onChange={(e) => setModMonth(Number(e.target.value))}
                  className={`w-1/2 ${inputCls}`}
                  placeholder="Month"
                />
                <input
                  aria-label="Week number"
                  type="number"
                  min={1}
                  max={26}
                  value={modWeek}
                  onChange={(e) => setModWeek(Number(e.target.value))}
                  className={`w-1/2 ${inputCls}`}
                  placeholder="Week"
                />
              </div>
            </div>
            <input
              required
              aria-label="Module title"
              placeholder="Module Title"
              value={modTitle}
              onChange={(e) => setModTitle(e.target.value)}
              className={`w-full ${inputCls}`}
            />
            <input
              aria-label="DSA topics"
              placeholder="DSA Topics (comma-separated)"
              value={modDsa}
              onChange={(e) => setModDsa(e.target.value)}
              className={`w-full ${inputCls}`}
            />
            <input
              aria-label="Weekend AI topic"
              placeholder="Weekend AI Topic"
              value={modAi}
              onChange={(e) => setModAi(e.target.value)}
              className={`w-full ${inputCls}`}
            />
            <input
              aria-label="Communication goal"
              placeholder="Communication Goal"
              value={modComm}
              onChange={(e) => setModComm(e.target.value)}
              className={`w-full ${inputCls}`}
            />
            <button
              type="submit"
              className="w-full py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors"
            >
              Save Module
            </button>
          </form>

          <div className="lg:col-span-7 space-y-2 max-h-[520px] overflow-y-auto pr-1">
            {modules.map((m) => (
              <div
                key={m.id}
                className="rounded-xl bg-white border border-slate-200 p-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 truncate">
                    {m.id} &bull; M{m.month_num}/W{m.week_num}: {m.title}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">{m.ai_weekend_topic}</div>
                </div>
                <button
                  onClick={() => onDeleteModule(m.id)}
                  className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 shrink-0 transition-colors"
                  title="Delete Module"
                  aria-label={`Delete module ${m.id}`}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'DAYS' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form
            onSubmit={handleCreateDay}
            className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 shadow-sm p-4 space-y-3 h-fit"
          >
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Plus className="h-4 w-4 text-blue-600" aria-hidden="true" /> Add / Update Day
            </h3>
            <div className="grid grid-cols-3 gap-2">
              <input
                aria-label="Day code"
                placeholder="D182"
                value={dayCode}
                onChange={(e) => setDayCode(e.target.value)}
                className={inputCls}
              />
              <input
                aria-label="Calendar date"
                type="date"
                value={dayDate}
                onChange={(e) => setDayDate(e.target.value)}
                className={inputCls}
              />
              <input
                aria-label="Weekday"
                placeholder="Mon"
                value={dayWeekday}
                onChange={(e) => setDayWeekday(e.target.value)}
                className={inputCls}
              />
            </div>
            <select
              aria-label="Target module"
              value={dayModuleId}
              onChange={(e) => setDayModuleId(e.target.value)}
              className={`w-full ${inputCls}`}
            >
              {modules.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.id} - {m.title}
                </option>
              ))}
            </select>
            <input
              aria-label="Primary pattern or track"
              placeholder="Primary Pattern / Track"
              value={dayTrack}
              onChange={(e) => setDayTrack(e.target.value)}
              className={`w-full ${inputCls}`}
            />
            <input
              aria-label="Morning task"
              placeholder="Morning Task"
              value={dayMorning}
              onChange={(e) => setDayMorning(e.target.value)}
              className={`w-full ${inputCls}`}
            />
            <input
              aria-label="Work communication task"
              placeholder="Work Comm Task"
              value={dayComm}
              onChange={(e) => setDayComm(e.target.value)}
              className={`w-full ${inputCls}`}
            />
            <input
              aria-label="Evening task"
              placeholder="Evening Task"
              value={dayEvening}
              onChange={(e) => setDayEvening(e.target.value)}
              className={`w-full ${inputCls}`}
            />
            <button
              type="submit"
              className="w-full py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors"
            >
              Save Day
            </button>
          </form>

          <div className="lg:col-span-7 space-y-2 max-h-[520px] overflow-y-auto pr-1">
            {days.map((d) => (
              <div
                key={d.day_code}
                className="rounded-xl bg-white border border-slate-200 p-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 font-mono">
                    {d.day_code} &bull; {d.calendar_date} ({d.weekday}) &bull; {d.primary_track}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">{d.evening_task}</div>
                </div>
                <button
                  onClick={() => onDeleteDay(d.day_code)}
                  className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 shrink-0 transition-colors"
                  title="Delete Day"
                  aria-label={`Delete day ${d.day_code}`}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'MCQS' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form
            onSubmit={handleCreateMcq}
            className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 shadow-sm p-4 space-y-3 h-fit"
          >
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Plus className="h-4 w-4 text-blue-600" aria-hidden="true" /> Add New MCQ
            </h3>
            <div className="grid grid-cols-3 gap-2">
              <select
                aria-label="MCQ module"
                value={mcqModuleId}
                onChange={(e) => setMcqModuleId(e.target.value)}
                className={inputCls}
              >
                {modules.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.id}
                  </option>
                ))}
              </select>
              <input
                aria-label="MCQ week"
                type="number"
                min={1}
                max={26}
                value={mcqWeek}
                onChange={(e) => setMcqWeek(Number(e.target.value))}
                className={inputCls}
              />
              <select
                aria-label="MCQ track"
                value={mcqTrack}
                onChange={(e) => setMcqTrack(e.target.value as McqTrack)}
                className={inputCls}
              >
                <option value="DSA">DSA</option>
                <option value="AI_JAVA_REACT">AI_JAVA_REACT</option>
                <option value="COMM">COMM</option>
              </select>
            </div>
            <textarea
              required
              aria-label="Question prompt"
              rows={2}
              placeholder="Question prompt..."
              value={mcqQuestion}
              onChange={(e) => setMcqQuestion(e.target.value)}
              className={`w-full ${inputCls}`}
            />
            <input
              required
              aria-label="Option A"
              placeholder="Option A"
              value={opt0}
              onChange={(e) => setOpt0(e.target.value)}
              className={`w-full ${inputCls}`}
            />
            <input
              required
              aria-label="Option B"
              placeholder="Option B"
              value={opt1}
              onChange={(e) => setOpt1(e.target.value)}
              className={`w-full ${inputCls}`}
            />
            <input
              required
              aria-label="Option C"
              placeholder="Option C"
              value={opt2}
              onChange={(e) => setOpt2(e.target.value)}
              className={`w-full ${inputCls}`}
            />
            <input
              required
              aria-label="Option D"
              placeholder="Option D"
              value={opt3}
              onChange={(e) => setOpt3(e.target.value)}
              className={`w-full ${inputCls}`}
            />
            <select
              aria-label="Correct option"
              value={answerIdx}
              onChange={(e) => setAnswerIdx(Number(e.target.value))}
              className={`w-full ${inputCls}`}
            >
              <option value={0}>Correct: Option A</option>
              <option value={1}>Correct: Option B</option>
              <option value={2}>Correct: Option C</option>
              <option value={3}>Correct: Option D</option>
            </select>
            <textarea
              required
              aria-label="Explanation"
              rows={2}
              placeholder="Detailed explanation..."
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              className={`w-full ${inputCls}`}
            />
            <button
              type="submit"
              className="w-full py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors"
            >
              Add MCQ
            </button>
          </form>

          <div className="lg:col-span-7 space-y-2 max-h-[520px] overflow-y-auto pr-1">
            {mcqs.map((q) => (
              <div
                key={q.id}
                className="rounded-xl bg-white border border-slate-200 p-3 flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-[11px] font-mono font-semibold text-blue-700">
                    W{q.week_num} &bull; {q.track}
                  </div>
                  <div className="text-xs text-slate-900 mt-0.5">{q.question}</div>
                </div>
                <button
                  onClick={() => onDeleteMcq(q.id)}
                  className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 shrink-0 transition-colors"
                  title="Delete MCQ"
                  aria-label="Delete MCQ"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
