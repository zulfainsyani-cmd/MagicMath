import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  RotateCcw,
  Square,
  Volume2,
  XCircle,
} from 'lucide-react';
import { EXERCISES_DATA } from '../../data/exercisesData';
import { VAK_STYLE_META } from '../../data/vakTestData';
import { ExerciseHint, LearningStyle, MatrixOpId, PageId, VakResult } from '../../types';
import { speakIndonesian, stopSpeaking } from '../../utils/speech';
import { MatrixBracket } from '../MatrixBracket';

const GUIDE_ITEMS = [
  '(1) Baca soal, cari yang diketahui dan yang ditanyakan.',
  '(2) Tentukan operasi matriks yang tepat.',
  '(3) Isi kotak jawaban (desimal dengan koma, bilangan negatif dengan tanda minus), lalu tekan "Periksa jawaban".',
  '(4) Tekan "Butuh petunjuk?" bila kesulitan; petunjuk terbuka bertahap.',
  '(5) Periksa kembali hasilmu sebelum lanjut.',
];

const PLAN_OP_OPTIONS: { id: MatrixOpId; label: string }[] = [
  { id: 'penjumlahan', label: 'Penjumlahan matriks' },
  { id: 'pengurangan', label: 'Pengurangan matriks' },
  { id: 'skalar', label: 'Perkalian skalar' },
  { id: 'perkalian', label: 'Perkalian matriks' },
];

interface PlanState {
  wrongCount: number;
  pickedOp: MatrixOpId | null;
  unlocked: boolean;
  solvedCorrect: boolean;
}

function parseNumericCell(raw: string): number | null {
  const normalized = raw.trim().replace(',', '.');
  if (
    normalized === '' ||
    normalized === '-' ||
    normalized === '.' ||
    normalized === '-.'
  ) {
    return null;
  }
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}

interface ExercisesPageProps {
  vakResult: VakResult | null;
  onNavigate: (page: PageId) => void;
}

export function ExercisesPage({ vakResult, onNavigate }: ExercisesPageProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [guideOpen, setGuideOpen] = useState(false);
  const [userMatrices, setUserMatrices] = useState<Record<number, string[][]>>(() => {
    const initial: Record<number, string[][]> = {};
    EXERCISES_DATA.forEach((q) => {
      if (q.expectedMatrix) {
        initial[q.id] = q.expectedMatrix.map((row) => row.map(() => ''));
      }
    });
    return initial;
  });
  const [mcChoiceByQ, setMcChoiceByQ] = useState<Record<number, 'a' | 'b' | 'c' | 'd' | null>>({});
  const [planStatusByQ, setPlanStatusByQ] = useState<Record<number, PlanState>>({});
  const [recheckChoiceByQ, setRecheckChoiceByQ] = useState<
    Record<number, 'sesuai' | 'periksa' | null>
  >({});

  const [hintLevelByQ, setHintLevelByQ] = useState<Record<number, number>>({});
  const [checkedByQ, setCheckedByQ] = useState<Record<number, boolean>>({});
  const [kinHintChoice, setKinHintChoice] = useState<Record<string, string>>({});
  const [speakingHintKey, setSpeakingHintKey] = useState<string | null>(null);
  const [showFinalScore, setShowFinalScore] = useState(false);

  const activeInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    stopSpeaking();
    setSpeakingHintKey(null);
    activeInputRef.current = null;
  }, [currentIdx, showFinalScore]);

  useEffect(() => {
    const vv = typeof window !== 'undefined' ? window.visualViewport : null;
    if (!vv) return;
    const handleViewportResize = () => {
      const el = activeInputRef.current;
      if (el && window.innerWidth < 1100) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
      }
    };
    vv.addEventListener('resize', handleViewportResize);
    return () => vv.removeEventListener('resize', handleViewportResize);
  }, []);

  const activeStyle: LearningStyle | null =
    vakResult?.completed && vakResult.dominantStyles.length > 0
      ? vakResult.dominantStyles[0]
      : null;

  const totalQuestions = EXERCISES_DATA.length;
  const question = EXERCISES_DATA[currentIdx];
  const expected = question.expectedMatrix ?? [[]];
  const currentInputs = userMatrices[question.id] ?? expected.map((r) => r.map(() => ''));
  const revealedHints = hintLevelByQ[question.id] ?? 0;
  const isChecked = Boolean(checkedByQ[question.id]);
  const progressPct = Math.round(((currentIdx + 1) / totalQuestions) * 100);

  const isMatrixQuestion = question.inputType === 'matrix';
  const isMcQuestion = question.inputType === 'multiple-choice';
  const planState: PlanState = planStatusByQ[question.id] ?? {
    wrongCount: 0,
    pickedOp: null,
    unlocked: false,
    solvedCorrect: false,
  };
  const recheckChoice = recheckChoiceByQ[question.id] ?? null;
  const mcChoice = mcChoiceByQ[question.id] ?? null;

  const isQuestionCorrect = (qId: number): boolean => {
    const q = EXERCISES_DATA.find((item) => item.id === qId);
    if (!q) return false;
    if (q.inputType === 'multiple-choice') {
      return mcChoiceByQ[qId] === q.correctOption;
    }
    if (!q.expectedMatrix) return false;
    const ans = userMatrices[qId];
    if (!ans) return false;
    return q.expectedMatrix.every((row, r) =>
      row.every((expectedVal, c) => {
        const parsed = parseNumericCell(ans[r]?.[c] ?? '');
        if (parsed === null) return false;
        return Math.abs(parsed - expectedVal) < 0.001;
      })
    );
  };

  const currentCorrect = isQuestionCorrect(question.id);
  const allFilled = isMcQuestion
    ? Boolean(mcChoice)
    : currentInputs.every((row) => row.every((cell) => cell.trim() !== ''));

  const awaitingRecheck = isMatrixQuestion && isChecked && currentCorrect && !recheckChoice;

  const handleSelectPlanOp = (op: MatrixOpId) => {
    if (planState.unlocked) return;
    if (op === question.operation) {
      setPlanStatusByQ((prev) => ({
        ...prev,
        [question.id]: {
          ...planState,
          pickedOp: op,
          unlocked: true,
          solvedCorrect: true,
        },
      }));
    } else {
      const nextWrong = planState.wrongCount + 1;
      setPlanStatusByQ((prev) => ({
        ...prev,
        [question.id]: {
          ...planState,
          wrongCount: nextWrong,
          pickedOp: op,
          unlocked: nextWrong >= 2,
          solvedCorrect: false,
        },
      }));
    }
  };

  const handleCellChange = (r: number, c: number, val: string) => {
    setUserMatrices((prev) => {
      const matrix = prev[question.id].map((row) => [...row]);
      matrix[r][c] = val;
      return { ...prev, [question.id]: matrix };
    });
    setCheckedByQ((prev) => ({ ...prev, [question.id]: false }));
    setRecheckChoiceByQ((prev) => ({ ...prev, [question.id]: null }));
  };

  const handleSelectMc = (choiceKey: 'a' | 'b' | 'c' | 'd') => {
    setMcChoiceByQ((prev) => ({ ...prev, [question.id]: choiceKey }));
    setCheckedByQ((prev) => ({ ...prev, [question.id]: false }));
  };

  const handleRevealHint = () => {
    setHintLevelByQ((prev) => {
      const curr = prev[question.id] ?? 0;
      if (curr >= 3) return prev;
      return { ...prev, [question.id]: curr + 1 };
    });
  };

  const handleSpeakHint = (key: string, script: string) => {
    if (speakingHintKey === key) {
      stopSpeaking();
      setSpeakingHintKey(null);
      return;
    }
    speakIndonesian(
      script,
      () => setSpeakingHintKey(key),
      () => setSpeakingHintKey((curr) => (curr === key ? null : curr))
    );
  };

  const handleResetAll = () => {
    stopSpeaking();
    setSpeakingHintKey(null);
    const fresh: Record<number, string[][]> = {};
    EXERCISES_DATA.forEach((q) => {
      if (q.expectedMatrix) {
        fresh[q.id] = q.expectedMatrix.map((row) => row.map(() => ''));
      }
    });
    setUserMatrices(fresh);
    setMcChoiceByQ({});
    setPlanStatusByQ({});
    setRecheckChoiceByQ({});
    setHintLevelByQ({});
    setCheckedByQ({});
    setKinHintChoice({});
    setCurrentIdx(0);
    setShowFinalScore(false);
  };

  const renderHintContent = (hint: ExerciseHint) => {
    const hintKey = `${question.id}-${hint.level}`;

    if (!activeStyle) {
      return <p className="mt-2 text-[16px] leading-[1.6] text-[#1E293B]">{hint.text}</p>;
    }

    if (activeStyle === 'visual' && hint.visualData) {
      const v = hint.visualData;
      return (
        <div className="mt-2 space-y-3">
          <p className="text-[16px] leading-[1.6] text-[#1E293B]">{hint.text}</p>
          <div className="rounded-xl border border-blue-200 bg-white p-4">
            <p className="text-[15px] font-semibold text-blue-700 min-[1100px]:text-[14px]">
              {v.caption}
            </p>
            <div className="mt-3 overflow-x-auto pb-1">
              <div className="mx-auto flex w-fit flex-wrap items-center justify-center gap-3">
                {v.leftMatrix && (
                  <MatrixBracket data={v.leftMatrix} cellColorMode="blue" compact />
                )}
                {v.operator && (
                  <span className="text-[18px] font-bold text-orange-600">
                    {v.operator}
                  </span>
                )}
                {v.rightMatrix && (
                  <MatrixBracket data={v.rightMatrix} cellColorMode="orange" compact />
                )}
                {v.resultMatrix && (
                  <>
                    <span className="text-[18px] font-bold text-[#475569]">=</span>
                    <MatrixBracket data={v.resultMatrix} cellColorMode="emerald" compact />
                  </>
                )}
              </div>
            </div>
            {v.highlightNote && (
              <p className="mt-2 text-center text-[15px] font-semibold text-[#475569] min-[1100px]:text-[14px]">
                {v.highlightNote}
              </p>
            )}
          </div>
        </div>
      );
    }

    if (activeStyle === 'auditori' && hint.auditoryScript) {
      const playing = speakingHintKey === hintKey;
      return (
        <div className="mt-2 space-y-3">
          <p className="text-[16px] leading-[1.6] text-[#1E293B]">{hint.text}</p>
          <button
            type="button"
            onClick={() => handleSpeakHint(hintKey, hint.auditoryScript ?? hint.text)}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-[15px] font-semibold transition-colors min-[1100px]:min-h-[40px] min-[1100px]:text-[14px] ${
              playing
                ? 'bg-[#0F172A] text-white'
                : 'bg-orange-600 text-white hover:bg-orange-700'
            }`}
          >
            {playing ? (
              <>
                <Square className="h-4 w-4 fill-current" />
                <span>Hentikan audio petunjuk</span>
              </>
            ) : (
              <>
                <Volume2 className="h-4 w-4" />
                <span>Dengarkan petunjuk {hint.label.toLowerCase()}</span>
              </>
            )}
          </button>
        </div>
      );
    }

    if (activeStyle === 'kinestetik' && hint.kinestheticPrompt) {
      const kp = hint.kinestheticPrompt;
      const picked = kinHintChoice[hintKey];
      const isRight = picked === kp.correctChoice;

      return (
        <div className="mt-2 space-y-3">
          <p className="text-[16px] leading-[1.6] text-[#1E293B]">{hint.text}</p>
          <div className="rounded-xl border border-emerald-200 bg-white p-4">
            <p className="text-[15px] font-semibold text-emerald-800 min-[1100px]:text-[14px]">
              {kp.instruction}
            </p>
            <p className="tabular-nums mt-2 text-[16px] font-bold text-[#0F172A]">
              {kp.targetLabel}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {kp.choices.map((choice) => {
                const chosenThis = picked === choice;
                let style =
                  'border-slate-200 bg-slate-50 text-[#0F172A] hover:border-emerald-400';
                if (chosenThis && choice === kp.correctChoice) {
                  style = 'border-emerald-600 bg-emerald-600 text-white';
                } else if (chosenThis) {
                  style = 'border-rose-500 bg-rose-50 text-rose-800';
                }
                return (
                  <button
                    key={choice}
                    type="button"
                    onClick={() =>
                      setKinHintChoice((prev) => ({ ...prev, [hintKey]: choice }))
                    }
                    className={`tabular-nums min-h-[44px] rounded-xl border px-4 py-2 text-[15px] font-semibold transition-colors min-[1100px]:min-h-[40px] min-[1100px]:text-[14px] ${style}`}
                  >
                    {choice}
                  </button>
                );
              })}
            </div>
            {picked && (
              <p
                className={`mt-2 text-[15px] font-semibold min-[1100px]:text-[14px] ${
                  isRight ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {isRight
                  ? 'Betul! Masukkan nilai hasil ke kotak jawaban utama.'
                  : 'Coba hitung ulang lalu pilih jawaban yang sesuai.'}
              </p>
            )}
          </div>
        </div>
      );
    }

    return <p className="mt-2 text-[16px] leading-[1.6] text-[#1E293B]">{hint.text}</p>;
  };

  if (showFinalScore) {
    const correctCount = EXERCISES_DATA.filter((q) => isQuestionCorrect(q.id)).length;
    const scorePct = Math.round((correctCount / totalQuestions) * 100);
    const isHighScore = scorePct >= 60;

    return (
      <div className="mb-auto w-full pb-6">
        <header className="mb-3 flex flex-col gap-3 sm:mb-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
          <h1 className="text-[28px] font-bold leading-[1.2] tracking-tight text-[#0F172A] sm:text-[36px] lg:text-[38px]">
            Skor Latihan
          </h1>
        </header>

        <section className="rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-[0_1px_3px_rgba(15,23,42,0.06)] sm:p-5">
          <div className="flex flex-col items-start justify-between gap-3 border-b border-slate-200 pb-3 sm:flex-row sm:items-center sm:gap-4 sm:pb-3.5">
            <div>
              <p className="text-[15px] font-semibold leading-tight text-[#475569] min-[1100px]:text-[14px]">
                Skor akhir kamu
              </p>
              <p className="tabular-nums mt-0.5 text-[32px] font-bold leading-[1.1] text-blue-700 sm:text-[36px]">
                {scorePct} / 100
              </p>
              <p className="mt-1 text-[15px] font-semibold leading-tight text-[#475569] min-[1100px]:text-[14px]">
                Benar {correctCount} dari {totalQuestions} soal
              </p>
            </div>

            <div
              className={`inline-flex shrink-0 items-center rounded-xl border px-3.5 py-2 text-[15px] font-semibold min-[1100px]:text-[14px] ${
                isHighScore
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-orange-200 bg-orange-50 text-orange-800'
              }`}
            >
              {isHighScore
                ? 'Skor baik, siap lanjut ke aktivitas STEM'
                : 'Perlu penguatan, ayo ulangi materi'}
            </div>
          </div>

          <div className="mt-3 space-y-1.5">
            {EXERCISES_DATA.map((q) => {
              const ok = isQuestionCorrect(q.id);
              return (
                <div
                  key={q.id}
                  className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-1.5"
                >
                  <span className="min-w-0 text-[15px] font-medium leading-snug text-[#0F172A] sm:font-semibold">
                    {q.title}
                  </span>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[15px] font-semibold min-[1100px]:text-[14px] ${
                      ok ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {ok ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>Benar</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4 shrink-0" />
                        <span>Belum tepat</span>
                      </>
                    )}
                  </span>
                </div>
              );
            })}
          </div>

          <p className="mt-3 max-w-[65ch] text-[15px] leading-[1.45] text-[#475569] min-[1100px]:text-[14px]">
            {isHighScore
              ? 'Bagus, pemahamanmu tentang operasi matriks sudah kuat. Lanjutkan ke proyek STEM pengelolaan sampah sekolah.'
              : 'Tidak apa-apa, belajar memang butuh proses. Sebaiknya ulangi kembali bagian Materi sebelum mencoba lagi.'}
          </p>
        </section>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-[15px] font-semibold text-[#0F172A] transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600 sm:w-auto"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Kerjakan ulang latihan</span>
          </button>

          {isHighScore ? (
            <button
              type="button"
              onClick={() => onNavigate('stem')}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 sm:w-auto"
            >
              <span>Lanjut ke aktivitas STEM</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('materi')}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 sm:w-auto"
            >
              <span>Ulangi materi terlebih dahulu</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mb-auto flex w-full flex-col pb-4">
      <header className="mb-3 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <h1 className="text-[28px] font-bold leading-[1.18] tracking-tight text-[#0F172A] sm:text-[34px] lg:text-[36px]">
          Latihan Soal
        </h1>

        <div className="flex shrink-0 flex-col items-start gap-1.5 sm:items-end">
          <span className="text-[15px] font-semibold text-[#475569] min-[1100px]:text-[14px]">
            Mode petunjuk:{' '}
            <span className="text-blue-700">
              {activeStyle ? `Gaya ${VAK_STYLE_META[activeStyle].label}` : 'Teks biasa'}
            </span>
          </span>
          <div className="h-2.5 w-48 overflow-hidden rounded-full bg-slate-200 sm:w-52">
            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </header>

      {/* Kartu kecil dapat dilipat: Petunjuk pengerjaan */}
      <section className="mb-3 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-left shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:px-4">
        <button
          type="button"
          aria-expanded={guideOpen}
          onClick={() => setGuideOpen((prev) => !prev)}
          className="flex min-h-[44px] w-full items-center justify-between gap-3 text-left focus:outline-none focus-visible:outline-2 focus-visible:outline-blue-600 min-[1100px]:min-h-[30px]"
        >
          <span className="inline-flex items-center gap-2 text-[15px] font-semibold text-[#0F172A] min-[1100px]:text-[13.5px]">
            <BookOpen className="h-4 w-4 shrink-0 text-blue-600" />
            <span>Petunjuk pengerjaan</span>
          </span>
          {guideOpen ? (
            <ChevronUp className="h-4 w-4 shrink-0 text-[#475569]" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0 text-[#475569]" />
          )}
        </button>

        {guideOpen && (
          <div className="mt-1.5 grid grid-cols-1 gap-x-5 gap-y-1 border-t border-slate-100 pt-2 text-[15px] leading-[1.4] text-[#475569] min-[1100px]:grid-cols-2 min-[1100px]:text-[12.5px] min-[1100px]:leading-[1.35]">
            {GUIDE_ITEMS.map((item, idx) => (
              <p
                key={idx}
                className={idx === 4 ? 'min-[1100px]:col-span-2' : undefined}
              >
                {item}
              </p>
            ))}
          </div>
        )}
      </section>

      <section className="order-1 overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-[0_1px_3px_rgba(15,23,42,0.06)]">
        <div
          key={question.id}
          className="animate-tab-fade grid grid-cols-1 items-stretch lg:grid-cols-[minmax(0,56fr)_minmax(0,44fr)]"
        >
          {/* Kolom kiri: judul soal, cerita, matriks visual berdampingan, instruksi */}
          <div className="flex min-w-0 flex-col justify-between gap-3 p-4 sm:p-5">
            <div className="flex flex-col gap-2.5">
              <h2 className="text-[18px] font-semibold leading-[1.3] text-[#0F172A] sm:text-[19px]">
                {question.title}
              </h2>
              <p className="max-w-[64ch] text-[15px] leading-[1.5] text-[#475569]">
                {question.story}
              </p>

              {question.visualMatrices && question.visualMatrices.length > 0 && (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {question.visualMatrices.map((vm) => (
                    <div
                      key={vm.title}
                      className="min-w-0 rounded-xl border border-slate-200 bg-slate-50/80 p-2.5"
                    >
                      <p className="mb-1.5 text-[15px] font-semibold text-blue-700 min-[1100px]:text-[12.5px]">
                        {vm.title}
                      </p>

                      {vm.rows.length > 0 ? (
                        <div className="w-full overflow-x-auto">
                          <table className="w-full border-separate border-spacing-1 text-center">
                            {vm.colLabels && vm.colLabels.length > 0 && (
                              <thead>
                                <tr>
                                  {vm.rowLabels && vm.rowLabels.length > 0 && (
                                    <th className="p-0" aria-label="Baris" />
                                  )}
                                  {vm.colLabels.map((cLbl) => (
                                    <th
                                      key={cLbl}
                                      className="whitespace-nowrap px-1 pb-0.5 text-[13px] font-semibold text-[#64748B] min-[1100px]:text-[11px]"
                                    >
                                      {cLbl}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                            )}
                            <tbody>
                              {vm.rows.map((row, rIdx) => (
                                <tr key={rIdx}>
                                  {vm.rowLabels && vm.rowLabels[rIdx] && (
                                    <th
                                      scope="row"
                                      className="whitespace-nowrap pr-1.5 text-left text-[13px] font-semibold text-[#0F172A] min-[1100px]:text-[11.5px]"
                                    >
                                      {vm.rowLabels[rIdx]}
                                    </th>
                                  )}
                                  {row.map((cell, cIdx) => (
                                    <td
                                      key={cIdx}
                                      className="tabular-nums rounded-md border border-slate-200 bg-white px-2 py-1 text-[15px] font-semibold text-[#0F172A] min-[1100px]:px-1.5 min-[1100px]:py-0.5 min-[1100px]:text-[13px]"
                                    >
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        vm.badgeText && (
                          <p className="text-[15px] font-medium leading-[1.4] text-[#334155] min-[1100px]:text-[13px]">
                            {vm.badgeText}
                          </p>
                        )
                      )}
                    </div>
                  ))}
                </div>
              )}

              {question.contextTable && (
                <div className="w-full overflow-x-auto rounded-xl border border-slate-200 bg-white">
                  <table className="w-full min-w-[440px] table-fixed border-collapse text-left sm:min-w-0">
                    <colgroup>
                      <col style={{ width: '36%' }} />
                      {question.contextTable.headers.slice(1).map((h) => (
                        <col
                          key={h}
                          style={{
                            width: `${64 / Math.max(1, question.contextTable!.headers.length - 1)}%`,
                          }}
                        />
                      ))}
                    </colgroup>
                    <thead className="bg-slate-50 text-[15px] font-semibold text-[#475569] min-[1100px]:text-[14px]">
                      <tr>
                        {question.contextTable.headers.map((h, hIdx) => (
                          <th
                            key={h}
                            className={`border-b border-slate-200 px-3 py-2.5 ${
                              hIdx === 0 ? 'whitespace-nowrap' : 'break-words'
                            }`}
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-[15px] min-[1100px]:text-[14px]">
                      {question.contextTable.rows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={`px-3 py-2.5 ${
                                cIdx === 0
                                  ? 'whitespace-nowrap font-semibold text-[#0F172A]'
                                  : 'tabular-nums break-words text-[#1E293B]'
                              }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <p className="rounded-xl border border-blue-100 bg-blue-50/70 px-3.5 py-2.5 text-[15px] font-semibold leading-[1.45] text-blue-800">
              {question.questionPrompt}
            </p>
          </div>

          {/* Kolom kanan: Rencanakan + Selesaikan + Periksa kembali (Soal 1-5) atau Pilihan ganda (Soal 6-7) */}
          <div className="flex min-w-0 flex-col justify-start gap-3.5 border-t border-slate-200 bg-slate-50/70 p-4 sm:p-5 lg:justify-center lg:border-t-0 lg:border-l">
            {isMatrixQuestion && (
              <div className="flex flex-col gap-3">
                {!planState.unlocked ? (
                  <div className="flex flex-col gap-2.5">
                    <div>
                      <span className="block text-[15px] font-semibold leading-tight text-blue-700 min-[1100px]:text-[13px]">
                        Tahap 1: Rencanakan
                      </span>
                      <p className="mt-1 text-[16px] font-semibold leading-[1.35] text-[#0F172A] min-[1100px]:text-[15px]">
                        Operasi apa yang tepat untuk soal ini?
                      </p>
                    </div>

                    <div className="grid grid-cols-1 items-stretch gap-2 sm:grid-cols-2">
                      {PLAN_OP_OPTIONS.map((opt) => {
                        const isPickedWrong =
                          planState.wrongCount > 0 && planState.pickedOp === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleSelectPlanOp(opt.id)}
                            className={`flex min-h-[48px] w-full items-center rounded-xl border px-3.5 py-2.5 text-left text-[15px] font-semibold leading-[1.3] transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 min-[1100px]:min-h-[48px] min-[1100px]:text-[13.5px] ${
                              isPickedWrong
                                ? 'border-rose-300 bg-rose-50 text-rose-900'
                                : 'border-slate-300 bg-white text-[#0F172A] hover:border-blue-400 hover:bg-blue-50/50'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>

                    {planState.wrongCount > 0 && (
                      <p
                        aria-live="polite"
                        className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[15px] font-medium leading-[1.4] text-amber-900 min-[1100px]:text-[13px]"
                      >
                        Baca lagi soalnya: data apa yang digabung, dikurangkan, diperbesar, atau dikalikan?
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    <div
                      className={`rounded-lg border px-3 py-1.5 text-[15px] font-semibold min-[1100px]:text-[13px] ${
                        planState.solvedCorrect
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'border-amber-200 bg-amber-50 text-amber-900'
                      }`}
                    >
                      {planState.solvedCorrect ? (
                        <span className="inline-flex items-center gap-1.5">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                          <span>Tepat!</span>
                        </span>
                      ) : (
                        <span>
                          Baca lagi soalnya: data apa yang digabung, dikurangkan, diperbesar, atau dikalikan?
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-center py-0.5">
                      <div className="w-full max-w-full overflow-x-auto pb-1">
                        <div className="mx-auto flex w-fit items-end gap-3 sm:gap-4">
                          {question.rowLabels && (
                            <div className="flex flex-col gap-2 py-2 text-right text-[15px] font-semibold text-[#475569] min-[1100px]:text-[13.5px]">
                              {question.rowLabels.map((rowLbl) => (
                                <span
                                  key={rowLbl}
                                  className="flex h-12 items-center justify-end whitespace-nowrap min-[1100px]:h-11"
                                >
                                  {rowLbl}
                                </span>
                              ))}
                            </div>
                          )}

                          <div className="inline-flex flex-col items-stretch">
                            {question.colLabels && (
                              <div
                                className="mb-1.5 grid gap-2 px-3 text-center text-[15px] font-semibold leading-tight text-[#475569] min-[1100px]:text-[13.5px]"
                                style={{
                                  gridTemplateColumns:
                                    expected[0].length === 1
                                      ? 'minmax(6rem, auto)'
                                      : expected[0].length >= 3
                                      ? `repeat(${expected[0].length}, minmax(3.5rem, 4.5rem))`
                                      : `repeat(${expected[0].length}, minmax(4.5rem, 5rem))`,
                                }}
                              >
                                {question.colLabels.map((colLbl) => (
                                  <span key={colLbl} className="px-0.5">
                                    {colLbl}
                                  </span>
                                ))}
                              </div>
                            )}

                            <div className="matrix-brackets inline-block text-[#0F172A]">
                              <div
                                className="grid gap-2"
                                style={{
                                  gridTemplateColumns:
                                    expected[0].length === 1
                                      ? 'minmax(6rem, auto)'
                                      : expected[0].length >= 3
                                      ? `repeat(${expected[0].length}, minmax(3.5rem, 4.5rem))`
                                      : `repeat(${expected[0].length}, minmax(4.5rem, 5rem))`,
                                }}
                              >
                                {expected.map((row, rIdx) =>
                                  row.map((expectedVal, cIdx) => {
                                    const rawVal = currentInputs[rIdx]?.[cIdx] ?? '';
                                    const parsedVal = parseNumericCell(rawVal);
                                    const cellOk =
                                      isChecked &&
                                      parsedVal !== null &&
                                      Math.abs(parsedVal - expectedVal) < 0.001;
                                    const cellBad = isChecked && !cellOk;

                                    return (
                                      <input
                                        key={`${rIdx}-${cIdx}`}
                                        type="text"
                                        inputMode="decimal"
                                        aria-label={`Baris ${rIdx + 1} Kolom ${cIdx + 1}`}
                                        value={rawVal}
                                        onFocus={(e) => {
                                          const el = e.currentTarget;
                                          activeInputRef.current = el;
                                          if (window.innerWidth < 1100) {
                                            el.scrollIntoView({
                                              behavior: 'smooth',
                                              block: 'center',
                                              inline: 'nearest',
                                            });
                                            window.setTimeout(() => {
                                              if (activeInputRef.current === el) {
                                                el.scrollIntoView({
                                                  behavior: 'smooth',
                                                  block: 'center',
                                                  inline: 'nearest',
                                                });
                                              }
                                            }, 220);
                                          }
                                        }}
                                        onBlur={() => {
                                          activeInputRef.current = null;
                                        }}
                                        onChange={(e) => handleCellChange(rIdx, cIdx, e.target.value)}
                                        placeholder="0"
                                        className={`tabular-nums h-12 w-full scroll-mb-28 rounded-xl border text-center text-[16px] font-bold focus-visible:outline-2 focus-visible:outline-blue-600 min-[1100px]:h-11 ${
                                          cellOk
                                            ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                                            : cellBad
                                            ? 'border-rose-500 bg-rose-50 text-rose-900'
                                            : 'border-slate-300 bg-white text-[#0F172A]'
                                        }`}
                                      />
                                    );
                                  })
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {(isChecked && currentCorrect && question.recheckPrompt) || isChecked ? (
                  <div className="flex w-full flex-col gap-2" aria-live="polite">
                    {isChecked && currentCorrect && question.recheckPrompt && (
                      <div className="animate-tab-fade w-full rounded-xl border border-blue-200 bg-white p-2.5">
                        <p className="text-[15px] font-semibold text-blue-800 min-[1100px]:text-[13px]">
                          Periksa kembali
                        </p>
                        <p className="mt-0.5 text-[15px] leading-[1.4] text-[#334155] min-[1100px]:text-[12.5px]">
                          {question.recheckPrompt}
                        </p>
                        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <button
                            type="button"
                            onClick={() =>
                              setRecheckChoiceByQ((prev) => ({ ...prev, [question.id]: 'sesuai' }))
                            }
                            className={`min-h-[44px] rounded-lg border px-2.5 py-1.5 text-[15px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 min-[1100px]:min-h-[34px] min-[1100px]:text-[12.5px] ${
                              recheckChoice === 'sesuai'
                                ? 'border-blue-600 bg-blue-600 text-white'
                                : 'border-slate-300 bg-slate-50 text-[#0F172A] hover:bg-slate-100'
                            }`}
                          >
                            Sudah sesuai
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setRecheckChoiceByQ((prev) => ({ ...prev, [question.id]: 'periksa' }))
                            }
                            className={`min-h-[44px] rounded-lg border px-2.5 py-1.5 text-[15px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 min-[1100px]:min-h-[34px] min-[1100px]:text-[12.5px] ${
                              recheckChoice === 'periksa'
                                ? 'border-orange-600 bg-orange-600 text-white'
                                : 'border-slate-300 bg-slate-50 text-[#0F172A] hover:bg-slate-100'
                            }`}
                          >
                            Perlu kuperiksa lagi
                          </button>
                        </div>
                      </div>
                    )}

                    {isChecked && (
                      <div
                        className={`animate-tab-fade w-full rounded-xl border px-3 py-2 text-[15px] min-[1100px]:text-[13px] ${
                          currentCorrect
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                            : 'border-rose-200 bg-rose-50 text-rose-900'
                        }`}
                      >
                        <div className="flex items-center gap-2 font-semibold">
                          {currentCorrect ? (
                            <>
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                              <span>Jawabanmu benar!</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                              <span>Belum tepat. Coba periksa kembali atau buka petunjuk.</span>
                            </>
                          )}
                        </div>
                        {currentCorrect && (
                          <p className="mt-1 leading-[1.4] text-emerald-800">
                            Pembahasan: {question.explanation}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                ) : null}
              </div>
            )}

            {isMcQuestion && question.options && (
              <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-2">
                  {question.options.map((opt) => {
                    const selected = mcChoice === opt.key;
                    const optCorrect = isChecked && selected && opt.key === question.correctOption;
                    const optWrong = isChecked && selected && opt.key !== question.correctOption;
                    let cardStyle =
                      'border-slate-300 bg-white text-[#0F172A] hover:border-blue-400 hover:bg-blue-50/50';
                    if (optCorrect) {
                      cardStyle = 'border-emerald-600 bg-emerald-50 text-emerald-900';
                    } else if (optWrong) {
                      cardStyle = 'border-rose-500 bg-rose-50 text-rose-900';
                    } else if (selected) {
                      cardStyle = 'border-blue-600 bg-blue-50 text-blue-900';
                    }

                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => handleSelectMc(opt.key)}
                        className={`flex min-h-[48px] w-full items-center rounded-xl border px-3.5 py-2.5 text-left text-[15px] font-medium leading-[1.35] transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 min-[1100px]:min-h-[46px] min-[1100px]:text-[13.5px] ${cardStyle}`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                {isChecked && (
                  <div className="flex w-full items-center" aria-live="polite">
                    <div
                      className={`animate-tab-fade w-full rounded-xl border px-3 py-2 text-[15px] min-[1100px]:text-[13px] ${
                        currentCorrect
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                          : 'border-rose-200 bg-rose-50 text-rose-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 font-semibold">
                        {currentCorrect ? (
                          <>
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                            <span>Jawabanmu benar!</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                            <span>Belum tepat. Coba periksa kembali atau buka petunjuk.</span>
                          </>
                        )}
                      </div>
                      {currentCorrect && (
                        <p className="mt-1 leading-[1.4] text-emerald-800">
                          Pembahasan: {question.explanation}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="sticky bottom-0 z-20 -mx-4 -mb-4 grid w-[calc(100%+2rem)] grid-cols-1 gap-2 rounded-b-2xl border-t border-slate-200 bg-slate-50/95 px-4 py-2.5 backdrop-blur-sm sm:-mx-5 sm:-mb-5 sm:w-[calc(100%+2.5rem)] sm:grid-cols-2 sm:px-5 min-[1100px]:static min-[1100px]:m-0 min-[1100px]:w-full min-[1100px]:gap-2.5 min-[1100px]:rounded-none min-[1100px]:border-t-0 min-[1100px]:bg-transparent min-[1100px]:p-0 min-[1100px]:backdrop-blur-none">
              <button
                type="button"
                disabled={(isMatrixQuestion && !planState.unlocked) || !allFilled}
                onClick={() =>
                  setCheckedByQ((prev) => ({ ...prev, [question.id]: true }))
                }
                className="inline-flex min-h-[44px] w-full items-center justify-center whitespace-nowrap rounded-xl bg-blue-600 px-4 py-2 text-[15px] font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 focus-visible:outline-2 focus-visible:outline-blue-600 min-[1100px]:min-h-[44px]"
              >
                Periksa jawaban
              </button>

              <button
                type="button"
                onClick={handleRevealHint}
                disabled={revealedHints >= 3}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-slate-300 bg-white px-4 py-2 text-[15px] font-semibold text-[#0F172A] transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-blue-600 min-[1100px]:min-h-[44px]"
              >
                <Lightbulb className="h-4 w-4 shrink-0 text-orange-600" />
                <span>
                  {revealedHints === 0
                    ? 'Butuh petunjuk?'
                    : revealedHints < 3
                    ? `Petunjuk ${revealedHints + 1}`
                    : 'Semua petunjuk terbuka'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="order-3 mt-3 flex items-center justify-between gap-3 min-[1100px]:order-2 min-[1100px]:gap-4">
        <button
          type="button"
          disabled={currentIdx === 0}
          onClick={() => setCurrentIdx((prev) => prev - 1)}
          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-[15px] font-semibold text-[#0F172A] transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-blue-600 sm:flex-initial sm:px-5"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Sebelumnya</span>
        </button>

        {currentIdx < totalQuestions - 1 ? (
          <button
            type="button"
            disabled={awaitingRecheck}
            title={
              awaitingRecheck
                ? 'Pilih salah satu tombol pada kartu Periksa kembali untuk melanjutkan'
                : undefined
            }
            onClick={() => setCurrentIdx((prev) => prev + 1)}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-[15px] font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-blue-600 sm:flex-initial sm:px-5"
          >
            <span>Soal berikutnya</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              if (allFilled && !isChecked) {
                setCheckedByQ((prev) => ({ ...prev, [question.id]: true }));
              }
              setShowFinalScore(true);
            }}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-[15px] font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 sm:flex-initial sm:px-5"
          >
            <span>Lihat skor akhir</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>

      {revealedHints > 0 && (
        <section className="animate-tab-fade order-2 mt-4 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-[0_1px_3px_rgba(15,23,42,0.06)] sm:p-6 min-[1100px]:order-3 min-[1100px]:mt-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {question.hints.slice(0, revealedHints).map((hint) => (
              <div
                key={hint.level}
                className="rounded-xl border border-amber-200 bg-amber-50 p-4"
              >
                <span className="text-[15px] font-semibold text-orange-700 min-[1100px]:text-[14px]">
                  Tingkat {hint.level}, {hint.label.toLowerCase()}
                </span>
                {renderHintContent(hint)}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
