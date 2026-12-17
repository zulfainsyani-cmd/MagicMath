import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Eye,
  Lightbulb,
  Lock,
  Sparkles,
  Square,
  Star,
  Trash2,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import {
  STAGE_METADATA,
  buildMissionSeed,
  formatIndoNumber,
  generateMissions,
  getOrCreateSessionSeed,
} from '../../data/exercisesData';
import { VAK_STYLE_META } from '../../data/vakTestData';
import {
  ExerciseHint,
  ExerciseStageId,
  GeneratedMission,
  LearningStyle,
  MatrixOpId,
  MissionProgressState,
  PageId,
  StageAnswerSnapshot,
  StudentBuiltMatrix,
  VakResult,
} from '../../types';
import {
  matchesDitanyaKeywords,
  parseIndoNumber,
  validateStage2Plan,
} from '../../utils/exerciseMatrixCheck';
import { speakIndonesian, stopSpeaking } from '../../utils/speech';
import { loadStudentIdentity } from '../../utils/studentStorage';
import { MatrixBracket } from '../MatrixBracket';
import {
  AnswerFeedbackOverlay,
  FeedbackBannerState,
} from '../latihan/AnswerFeedbackOverlay';
import { ExerciseIllustration } from '../latihan/ExerciseIllustration';
import { MagicBoxTrail, MISSION_BOX_THEMES } from '../latihan/MagicBoxTrail';
import { MatrixEquationView } from '../latihan/MatrixEquationView';
import {
  MissionResultsView,
  StageDiscussionContent,
} from '../latihan/MissionResultsView';

const GUIDE_ITEMS = [
  '1. Ketuk kotak yang aktif untuk membuka soal cerita. Soal berikutnya terbuka setelah keempat tahap soal sebelumnya selesai.',
  '2. Tahap 1: Tandai kalimat fakta penting langsung dari cerita ke kolom Diketahui, abaikan keterangan pengecoh, lalu tulis apa yang ditanyakan.',
  '3. Tahap 2–4: Pilih operasi, susun ukuran baris × kolom beserta angkanya sendiri menjadi matriks, hitung hasilnya, dan tarik kesimpulan.',
  '4. Setiap tahap punya maksimal 3 percobaan (percobaan 1: 100%, 2: 70%, 3: 40%). Memakai petunjuk mengurangi 20% bobot tahap; melihat jawaban memberi 0 poin.',
];

const PLAN_OP_OPTIONS: {
  id: MatrixOpId;
  symbol: string;
  label: string;
  badgeClass: string;
  cardHoverClass: string;
}[] = [
  {
    id: 'penjumlahan',
    symbol: '+',
    label: 'Penjumlahan',
    badgeClass: 'border-blue-200 bg-blue-50 text-blue-700',
    cardHoverClass: 'hover:border-blue-400 hover:bg-blue-50/40',
  },
  {
    id: 'pengurangan',
    symbol: '−',
    label: 'Pengurangan',
    badgeClass: 'border-orange-200 bg-orange-50 text-orange-700',
    cardHoverClass: 'hover:border-orange-400 hover:bg-orange-50/40',
  },
  {
    id: 'skalar',
    symbol: 'k×',
    label: 'Perkalian skalar',
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    cardHoverClass: 'hover:border-emerald-400 hover:bg-emerald-50/40',
  },
  {
    id: 'perkalian',
    symbol: 'A×B',
    label: 'Perkalian matriks',
    badgeClass: 'border-violet-200 bg-violet-50 text-violet-700',
    cardHoverClass: 'hover:border-violet-400 hover:bg-violet-50/40',
  },
];

const MAX_STAGE_ATTEMPTS = 3;
const DIM_OPTIONS = [1, 2, 3, 4] as const;

function computeStageScore(
  weightPerStage: number,
  attempts: number,
  hintsUsed: number
): number {
  const attemptFactor = attempts <= 1 ? 1 : attempts === 2 ? 0.7 : 0.4;
  const raw = weightPerStage * attemptFactor - 0.2 * weightPerStage * hintsUsed;
  return Math.max(0, Math.round(raw * 100) / 100);
}

function formatInputCellForSnapshot(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '—';
  const parsed = parseIndoNumber(trimmed);
  if (parsed !== null) {
    return formatIndoNumber(parsed, 2);
  }
  return trimmed.replace('.', ',');
}

function createEmptyBuiltMatrix(): StudentBuiltMatrix {
  return {
    rows: null,
    cols: null,
    cells: [],
  };
}

function buildEmptyStage3Inputs(
  matrices: GeneratedMission['stage3']['matrices']
): Record<string, string[][]> {
  const map: Record<string, string[][]> = {};
  matrices.forEach((mat) => {
    map[mat.id] = mat.expectedMatrix.map((row) => row.map(() => ''));
  });
  return map;
}

function buildUserStageSnapshot(
  soal: GeneratedMission,
  progress: MissionProgressState,
  stage: ExerciseStageId,
  fallbackEmptyNote?: string
): StageAnswerSnapshot {
  if (stage === 1) {
    const facts = progress.selectedSentenceIds
      .map((id) => {
        const s = soal.stage1.sentences.find((item) => item.id === id);
        return s ? s.factSummary ?? s.text : null;
      })
      .filter((v): v is string => Boolean(v));
    const ditanyaTrimmed = progress.ditanyaText.trim();
    if (facts.length === 0 && !ditanyaTrimmed && fallbackEmptyNote) {
      return { lines: [fallbackEmptyNote] };
    }
    return {
      lines: [
        `Diketahui: ${facts.length > 0 ? facts.join('; ') : 'belum dipilih'}`,
        `Ditanya: ${ditanyaTrimmed || 'belum diisi'}`,
      ],
    };
  }

  if (stage === 2) {
    const errOpt = soal.stage2.errorTypeOptions?.find(
      (o) => o.key === progress.errorTypeChoice
    );
    const opLabels = progress.selectedOps
      .map((opId) => PLAN_OP_OPTIONS.find((item) => item.id === opId)?.label ?? opId)
      .join(' → ');
    const hasMatrixData = progress.builtMatrices.some(
      (bm) => bm.rows !== null && bm.cols !== null
    );

    if (
      !errOpt &&
      !opLabels &&
      !progress.scalarInput.trim() &&
      !hasMatrixData &&
      fallbackEmptyNote
    ) {
      return { lines: [fallbackEmptyNote] };
    }

    const lines: string[] = [];
    if (soal.stage2.errorTypeOptions) {
      lines.push(`Kekeliruan: ${errOpt ? errOpt.label : 'belum dipilih'}`);
    }
    lines.push(`Operasi: ${opLabels || 'belum dipilih'}`);
    if (progress.selectedOps.includes('skalar') || soal.stage2.expectedScalar !== undefined) {
      lines.push(
        `Pengali skalar: ${progress.scalarInput.trim() || 'belum diisi'}`
      );
    }

    const matrices = progress.builtMatrices
      .map((bm, idx) => {
        if (bm.rows === null || bm.cols === null) return null;
        return {
          title: `Matriks ${idx + 1} (${bm.rows} × ${bm.cols})`,
          values: bm.cells.map((row) => row.map(formatInputCellForSnapshot)),
        };
      })
      .filter((m): m is NonNullable<typeof m> => m !== null);

    return { lines, matrices };
  }

  if (stage === 3) {
    const targetSpecs = progress.resolvedStage3Matrices ?? soal.stage3.matrices;
    const hasAnyInput = targetSpecs.some((mat) =>
      (progress.matrixInputs[mat.id] ?? []).some((row) =>
        row.some((cell) => cell.trim() !== '')
      )
    );
    if (!hasAnyInput && fallbackEmptyNote) {
      return { lines: [fallbackEmptyNote] };
    }
    return {
      lines: targetSpecs.map((mat) => `Isian ${mat.title}`),
      matrices: targetSpecs.map((mat) => {
        const grid =
          progress.matrixInputs[mat.id] ??
          mat.expectedMatrix.map((row) => row.map(() => ''));
        return {
          title: mat.title,
          rowLabels: mat.rowLabels,
          colLabels: mat.colLabels,
          values: grid.map((row) => row.map(formatInputCellForSnapshot)),
        };
      }),
    };
  }

  const checkOpt = soal.stage4.checkOptions.find(
    (o) => o.key === progress.checkChoice
  );
  const econOpt = soal.stage4.economicalOptions?.find(
    (o) => o.key === progress.economicalChoice
  );
  const concOpt = soal.stage4.conclusionOptions.find(
    (o) => o.key === progress.conclusionChoice
  );
  if (!checkOpt && !econOpt && !concOpt && fallbackEmptyNote) {
    return { lines: [fallbackEmptyNote] };
  }
  const lines: string[] = [];
  lines.push(`Pemeriksaan: ${checkOpt ? checkOpt.label : 'belum dipilih'}`);
  if (soal.stage4.economicalOptions) {
    lines.push(`Pilihan paling hemat: ${econOpt ? econOpt.label : 'belum dipilih'}`);
  }
  lines.push(`Kesimpulan: ${concOpt ? concOpt.label : 'belum dipilih'}`);
  return { lines };
}

function createEmptyProgress(soal: GeneratedMission): MissionProgressState {
  return {
    activeStage: 1,
    unlockedStage: 1,
    selectedSentenceIds: [],
    ditanyaText: '',
    selectedOps: [],
    scalarInput: '',
    builtMatrices: soal.stage2.targetMatrices.map(() => createEmptyBuiltMatrix()),
    errorTypeChoice: null,
    resolvedStage2Operands: null,
    resolvedStage3Matrices: null,
    matrixInputs: buildEmptyStage3Inputs(soal.stage3.matrices),
    checkChoice: null,
    economicalChoice: null,
    conclusionChoice: null,
    stageStatus: { 1: 'pending', 2: 'pending', 3: 'pending', 4: 'pending' },
    stageAttempts: { 1: 0, 2: 0, 3: 0, 4: 0 },
    stageChecked: { 1: false, 2: false, 3: false, 4: false },
    stageEverWrong: { 1: false, 2: false, 3: false, 4: false },
    stageWrongSnapshot: {},
    stageFinalSnapshot: {},
    stageFeedbackText: { 1: '', 2: '', 3: '', 4: '' },
    stageHintsRevealed: { 1: 0, 2: 0, 3: 0, 4: 0 },
    stageMaxHintsUsed: { 1: 0, 2: 0, 3: 0, 4: 0 },
    stageScore: { 1: 0, 2: 0, 3: 0, 4: 0 },
  };
}

function buildProgressMap(missions: GeneratedMission[]): Record<number, MissionProgressState> {
  const map: Record<number, MissionProgressState> = {};
  missions.forEach((m) => {
    map[m.missionNumber] = createEmptyProgress(m);
  });
  return map;
}

interface ExercisesPageProps {
  vakResult: VakResult | null;
  onNavigate: (page: PageId) => void;
}

export function ExercisesPage({ vakResult, onNavigate }: ExercisesPageProps) {
  const [sessionSeed] = useState<string>(() => getOrCreateSessionSeed());
  const [retryNonce, setRetryNonce] = useState(0);
  const studentIdentity = useMemo(() => loadStudentIdentity(), []);

  const missions = useMemo(() => {
    const seed = buildMissionSeed(studentIdentity, sessionSeed, retryNonce);
    return generateMissions(seed);
  }, [studentIdentity, sessionSeed, retryNonce]);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [highestUnlockedIdx, setHighestUnlockedIdx] = useState(0);
  const [openedByMission, setOpenedByMission] = useState<Record<number, boolean>>({});
  const [openingMissionNum, setOpeningMissionNum] = useState<number | null>(null);
  const [justUnlockedNum, setJustUnlockedNum] = useState<number | null>(null);

  const [isFocusOpen, setIsFocusOpen] = useState(false);
  const [isClosingFocus, setIsClosingFocus] = useState(false);
  const [exitConfirmOpen, setExitConfirmOpen] = useState(false);
  const [celebrationInfo, setCelebrationInfo] = useState<{
    soalNumber: 1 | 2 | 3 | 4 | 5;
    stars: number;
    score: number;
    maxScore: number;
    nextUnlockNum: number | null;
  } | null>(null);

  const [progressByMission, setProgressByMission] = useState<
    Record<number, MissionProgressState>
  >(() => buildProgressMap(missions));

  const [guideOpen, setGuideOpen] = useState(false);
  const [kinHintChoice, setKinHintChoice] = useState<Record<string, string>>({});
  const [speakingHintKey, setSpeakingHintKey] = useState<string | null>(null);
  const [showFinalScore, setShowFinalScore] = useState(false);
  const [feedbackPopup, setFeedbackPopup] = useState<FeedbackBannerState | null>(null);

  const activeInputRef = useRef<HTMLElement | null>(null);
  const openTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const unlockAnimTimerRef = useRef<number | null>(null);
  const hintSectionRef = useRef<HTMLDivElement | null>(null);
  const bodyScrollRef = useRef<HTMLDivElement | null>(null);
  const leftColumnRef = useRef<HTMLElement | null>(null);
  const rightColumnRef = useRef<HTMLElement | null>(null);

  const dismissFeedback = useCallback(() => {
    setFeedbackPopup(null);
  }, []);

  const clearTimers = useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (unlockAnimTimerRef.current !== null) {
      window.clearTimeout(unlockAnimTimerRef.current);
      unlockAnimTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
      stopSpeaking();
    };
  }, [clearTimers]);

  // Kunci scroll halaman luar saat mode fokus layar penuh terbuka
  useEffect(() => {
    if (!isFocusOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isFocusOpen]);

  // Tangani tombol Escape untuk konfirmasi keluar dari soal
  useEffect(() => {
    if (!isFocusOpen || celebrationInfo) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setExitConfirmOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFocusOpen, celebrationInfo]);

  useEffect(() => {
    stopSpeaking();
    setSpeakingHintKey(null);
    setFeedbackPopup(null);
    activeInputRef.current = null;
  }, [currentIdx, showFinalScore, isFocusOpen]);

  useEffect(() => {
    if (showFinalScore) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  }, [showFinalScore]);

  useEffect(() => {
    const vv = typeof window !== 'undefined' ? window.visualViewport : null;
    if (!vv) return;
    const handleViewportResize = () => {
      const el = activeInputRef.current;
      if (el && window.innerWidth < 1024) {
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

  const soal = missions[currentIdx];
  const sNum = soal.missionNumber;
  const progress = progressByMission[sNum] ?? createEmptyProgress(soal);
  const activeStage = progress.activeStage;
  const boxTheme = MISSION_BOX_THEMES[sNum];
  const activeStage2Operands =
    progress.resolvedStage2Operands ?? soal.stage2.targetMatrices;
  const activeStage3Matrices =
    progress.resolvedStage3Matrices ?? soal.stage3.matrices;

  // Kembalikan posisi scroll kedua kolom ke atas setiap membuka soal atau pindah tahap
  useEffect(() => {
    if (!isFocusOpen) return;
    const resetScroll = () => {
      if (bodyScrollRef.current) bodyScrollRef.current.scrollTop = 0;
      if (leftColumnRef.current) leftColumnRef.current.scrollTop = 0;
      if (rightColumnRef.current) rightColumnRef.current.scrollTop = 0;
    };
    resetScroll();
    const frameId = window.requestAnimationFrame(resetScroll);
    return () => window.cancelAnimationFrame(frameId);
  }, [isFocusOpen, currentIdx, activeStage]);

  const completedByMission = useMemo(() => {
    const result: Record<number, boolean> = {};
    missions.forEach((m) => {
      const p = progressByMission[m.missionNumber];
      result[m.missionNumber] = Boolean(p && p.stageStatus[4] !== 'pending');
    });
    return result;
  }, [missions, progressByMission]);

  const missionScores = useMemo(() => {
    const result: Record<number, number> = {};
    missions.forEach((m) => {
      const p = progressByMission[m.missionNumber];
      if (!p) {
        result[m.missionNumber] = 0;
      } else {
        result[m.missionNumber] =
          p.stageScore[1] + p.stageScore[2] + p.stageScore[3] + p.stageScore[4];
      }
    });
    return result;
  }, [missions, progressByMission]);

  const allSoalsCompleted = missions.every(
    (m) => completedByMission[m.missionNumber]
  );
  const isStageResolved = progress.stageStatus[activeStage] !== 'pending';

  const updateSoalProgress = useCallback(
    (soalNum: number, updater: (prev: MissionProgressState) => MissionProgressState) => {
      setProgressByMission((prev) => {
        const targetSoal = missions.find((item) => item.missionNumber === soalNum);
        const current =
          prev[soalNum] ??
          (targetSoal ? createEmptyProgress(targetSoal) : undefined);
        if (!current) return prev;
        return {
          ...prev,
          [soalNum]: updater(current),
        };
      });
    },
    [missions]
  );

  // ---------- Kotak Ajaib & Focus Zoom Handlers ----------

  const prefersReducedMotion = () =>
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const triggerOpenBox = (targetIdx: number) => {
    if (targetIdx > highestUnlockedIdx) return;
    if (openingMissionNum !== null) return;

    const targetSoal = missions[targetIdx];
    const targetNum = targetSoal.missionNumber;

    setCurrentIdx(targetIdx);
    setExitConfirmOpen(false);
    setCelebrationInfo(null);

    if (openedByMission[targetNum] || prefersReducedMotion()) {
      setOpenedByMission((prev) => ({ ...prev, [targetNum]: true }));
      setIsClosingFocus(false);
      setIsFocusOpen(true);
      return;
    }

    setOpeningMissionNum(targetNum);
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
    }
    openTimerRef.current = window.setTimeout(() => {
      setOpenedByMission((prev) => ({ ...prev, [targetNum]: true }));
      setOpeningMissionNum(null);
      setIsClosingFocus(false);
      setIsFocusOpen(true);
      openTimerRef.current = null;
    }, 850);
  };

  const closeFocusToTrail = useCallback(
    (unlockNextNum: number | null = null) => {
      stopSpeaking();
      setSpeakingHintKey(null);
      setExitConfirmOpen(false);
      setCelebrationInfo(null);
      setFeedbackPopup(null);

      const finishClose = () => {
        setIsFocusOpen(false);
        setIsClosingFocus(false);
        if (unlockNextNum !== null) {
          setJustUnlockedNum(unlockNextNum);
          if (unlockAnimTimerRef.current !== null) {
            window.clearTimeout(unlockAnimTimerRef.current);
          }
          unlockAnimTimerRef.current = window.setTimeout(() => {
            setJustUnlockedNum(null);
            unlockAnimTimerRef.current = null;
          }, 1100);
        }
      };

      if (prefersReducedMotion()) {
        finishClose();
        return;
      }

      setIsClosingFocus(true);
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
      closeTimerRef.current = window.setTimeout(() => {
        finishClose();
        closeTimerRef.current = null;
      }, 210);
    },
    []
  );

  const handleFinishSoalCelebration = () => {
    const score = missionScores[sNum] ?? 0;
    const maxScore = soal.weightPerStage * 4;
    const pct = maxScore > 0 ? (score / maxScore) * 100 : 0;
    const stars = pct >= 90 ? 3 : pct >= 60 ? 2 : 1;
    const nextUnlockNum = sNum < 5 ? sNum + 1 : null;

    if (nextUnlockNum !== null) {
      setHighestUnlockedIdx((prev) => Math.max(prev, currentIdx + 1));
    }

    setCelebrationInfo({
      soalNumber: sNum,
      stars,
      score,
      maxScore,
      nextUnlockNum,
    });
  };

  // ---------- Stage Input Handlers ----------

  const handleToggleSentence = (sentenceId: string) => {
    if (activeStage !== 1 || progress.stageStatus[1] !== 'pending') return;
    updateSoalProgress(sNum, (prev) => {
      const exists = prev.selectedSentenceIds.includes(sentenceId);
      const nextIds = exists
        ? prev.selectedSentenceIds.filter((id) => id !== sentenceId)
        : [...prev.selectedSentenceIds, sentenceId];
      return {
        ...prev,
        selectedSentenceIds: nextIds,
        stageChecked: { ...prev.stageChecked, 1: false },
      };
    });
  };

  const handleDitanyaChange = (text: string) => {
    if (progress.stageStatus[1] !== 'pending') return;
    updateSoalProgress(sNum, (prev) => ({
      ...prev,
      ditanyaText: text,
      stageChecked: { ...prev.stageChecked, 1: false },
    }));
  };

  const handleSelectOperation = (op: MatrixOpId) => {
    if (progress.stageStatus[2] !== 'pending') return;
    updateSoalProgress(sNum, (prev) => {
      if (!soal.stage2.requiresSequence) {
        return {
          ...prev,
          selectedOps: [op],
          stageChecked: { ...prev.stageChecked, 2: false },
        };
      }
      const alreadyIdx = prev.selectedOps.indexOf(op);
      if (alreadyIdx >= 0) {
        return {
          ...prev,
          selectedOps: prev.selectedOps.filter((item) => item !== op),
          stageChecked: { ...prev.stageChecked, 2: false },
        };
      }
      const nextOps =
        prev.selectedOps.length < 2
          ? [...prev.selectedOps, op]
          : [prev.selectedOps[1], op];
      return {
        ...prev,
        selectedOps: nextOps,
        stageChecked: { ...prev.stageChecked, 2: false },
      };
    });
  };

  const handleScalarInputChange = (rawVal: string) => {
    if (progress.stageStatus[2] !== 'pending') return;
    updateSoalProgress(sNum, (prev) => ({
      ...prev,
      scalarInput: rawVal,
      stageChecked: { ...prev.stageChecked, 2: false },
    }));
  };

  const handleSetMatrixDim = (
    matrixIdx: number,
    axis: 'rows' | 'cols',
    val: number
  ) => {
    if (progress.stageStatus[2] !== 'pending') return;
    updateSoalProgress(sNum, (prev) => {
      const nextBuilt = prev.builtMatrices.map((bm, idx) => {
        if (idx !== matrixIdx) return bm;
        const nextRows = axis === 'rows' ? val : bm.rows;
        const nextCols = axis === 'cols' ? val : bm.cols;
        let nextCells = bm.cells;
        if (nextRows !== null && nextCols !== null) {
          nextCells = Array.from({ length: nextRows }, (_, r) =>
            Array.from({ length: nextCols }, (__, c) => bm.cells[r]?.[c] ?? '')
          );
        }
        return {
          rows: nextRows,
          cols: nextCols,
          cells: nextCells,
        };
      });
      return {
        ...prev,
        builtMatrices: nextBuilt,
        stageChecked: { ...prev.stageChecked, 2: false },
      };
    });
  };

  const handleBuiltMatrixCellChange = (
    matrixIdx: number,
    rowIdx: number,
    colIdx: number,
    rawVal: string
  ) => {
    if (progress.stageStatus[2] !== 'pending') return;
    updateSoalProgress(sNum, (prev) => {
      const nextBuilt = prev.builtMatrices.map((bm, idx) => {
        if (idx !== matrixIdx) return bm;
        const nextCells = bm.cells.map((r, rI) =>
          rI === rowIdx ? r.map((c, cI) => (cI === colIdx ? rawVal : c)) : r
        );
        return { ...bm, cells: nextCells };
      });
      return {
        ...prev,
        builtMatrices: nextBuilt,
        stageChecked: { ...prev.stageChecked, 2: false },
      };
    });
  };

  const handleSelectErrorType = (key: 'a' | 'b' | 'c' | 'd') => {
    if (progress.stageStatus[2] !== 'pending') return;
    updateSoalProgress(sNum, (prev) => ({
      ...prev,
      errorTypeChoice: key,
      stageChecked: { ...prev.stageChecked, 2: false },
    }));
  };

  const handleMatrixCellChange = (
    matrixId: string,
    rowIdx: number,
    colIdx: number,
    rawVal: string
  ) => {
    if (progress.stageStatus[3] !== 'pending') return;
    updateSoalProgress(sNum, (prev) => {
      const targetGrid = prev.matrixInputs[matrixId] ?? [];
      const nextGrid = targetGrid.map((r, rI) =>
        rI === rowIdx ? r.map((c, cI) => (cI === colIdx ? rawVal : c)) : r
      );
      return {
        ...prev,
        matrixInputs: {
          ...prev.matrixInputs,
          [matrixId]: nextGrid,
        },
        stageChecked: { ...prev.stageChecked, 3: false },
      };
    });
  };

  // ---------- Stage Checking, Reveal & Scoring ----------

  const canCheckCurrentStage = useMemo(() => {
    if (!isFocusOpen || progress.stageStatus[activeStage] !== 'pending') {
      return false;
    }
    if (activeStage === 1) {
      return (
        progress.selectedSentenceIds.length > 0 &&
        progress.ditanyaText.trim().length > 0
      );
    }
    if (activeStage === 2) {
      const opsReady = soal.stage2.requiresSequence
        ? progress.selectedOps.length === soal.stage2.expectedOperations.length
        : progress.selectedOps.length === 1;
      const scalarReady = progress.selectedOps.includes('skalar')
        ? parseIndoNumber(progress.scalarInput) !== null
        : true;
      const errReady = soal.stage2.errorTypeOptions
        ? progress.errorTypeChoice !== null
        : true;
      const matricesReady = progress.builtMatrices.every(
        (bm) =>
          bm.rows !== null &&
          bm.cols !== null &&
          bm.cells.length === bm.rows &&
          bm.cells.every((row) => row.every((cell) => cell.trim() !== ''))
      );
      return opsReady && scalarReady && errReady && matricesReady;
    }
    if (activeStage === 3) {
      return activeStage3Matrices.every((mat) => {
        const grid = progress.matrixInputs[mat.id];
        return (
          grid &&
          grid.every((row) => row.every((cell) => cell.trim() !== ''))
        );
      });
    }
    const econReady = soal.stage4.economicalOptions
      ? progress.economicalChoice !== null
      : true;
    return (
      progress.checkChoice !== null &&
      econReady &&
      progress.conclusionChoice !== null
    );
  }, [isFocusOpen, progress, activeStage, soal, activeStage3Matrices]);

  const handleCheckStage = () => {
    if (!canCheckCurrentStage) return;

    let isCorrect = false;
    let feedbackMessage = '';
    let popupTitle = '';
    let resolvedStage2FromStage2: MissionProgressState['resolvedStage2Operands'] = null;
    let resolvedStage3FromStage2: MissionProgressState['resolvedStage3Matrices'] = null;

    const currentAttempt = progress.stageAttempts[activeStage] ?? 0;
    const nextAttempt = currentAttempt + 1;

    if (activeStage === 1) {
      const pickedSet = new Set(progress.selectedSentenceIds);
      const requiredFactIds = soal.stage1.sentences
        .filter((s) => s.role === 'fact')
        .map((s) => s.id);
      const distractorIds = soal.stage1.sentences
        .filter((s) => s.role === 'distractor')
        .map((s) => s.id);

      const hasAllFacts = requiredFactIds.every((id) => pickedSet.has(id));
      const hasDistractor = distractorIds.some((id) => pickedSet.has(id));
      const ditanyaOk = matchesDitanyaKeywords(
        progress.ditanyaText,
        soal.stage1.ditanyaKeywordGroups
      );

      if (hasAllFacts && !hasDistractor && ditanyaOk) {
        isCorrect = true;
        feedbackMessage = soal.stage1.feedbackCorrect;
        popupTitle = 'Tahap 1 Tepat!';
      } else {
        isCorrect = false;
        if (nextAttempt === 2) {
          feedbackMessage = soal.stage1.feedbackWrongHintLastSentence;
          popupTitle = 'Belum Tepat';
        } else {
          feedbackMessage = soal.stage1.feedbackWrongGeneral;
          popupTitle = 'Periksa Kembali!';
        }
      }
    } else if (activeStage === 2) {
      const result2 = validateStage2Plan({
        stage2: soal.stage2,
        selectedOps: progress.selectedOps,
        scalarInput: progress.scalarInput,
        builtMatrices: progress.builtMatrices,
        errorTypeChoice: progress.errorTypeChoice,
        stage3TemplateMatrices: soal.stage3.matrices,
      });

      isCorrect = result2.ok;
      feedbackMessage = result2.feedback;
      if (isCorrect) {
        popupTitle = 'Tahap 2 Tepat!';
        resolvedStage2FromStage2 =
          result2.resolvedStage2Operands ?? soal.stage2.targetMatrices;
        resolvedStage3FromStage2 = result2.resolvedStage3Matrices ?? soal.stage3.matrices;
      } else if (result2.errorKind === 'errorType') {
        popupTitle = 'Identifikasi Kekeliruan';
      } else if (result2.errorKind === 'op') {
        popupTitle = 'Operasi Kurang Tepat';
      } else if (result2.errorKind === 'scalar') {
        popupTitle = 'Nilai Skalar Keliru';
      } else if (result2.errorKind === 'dimension') {
        popupTitle = 'Ukuran Matriks Tidak Cocok';
      } else {
        popupTitle = 'Susunan Matriks Keliru';
      }
    } else if (activeStage === 3) {
      const allMatricesCorrect = activeStage3Matrices.every((mat) => {
        const userGrid = progress.matrixInputs[mat.id];
        if (!userGrid) return false;
        return mat.expectedMatrix.every((row, r) =>
          row.every((expectedVal, c) => {
            const parsed = parseIndoNumber(userGrid[r]?.[c] ?? '');
            return parsed !== null && Math.abs(parsed - expectedVal) < 0.001;
          })
        );
      });

      if (allMatricesCorrect) {
        isCorrect = true;
        feedbackMessage = soal.stage3.feedbackCorrect;
        popupTitle = 'Perhitungan Tepat!';
      } else {
        isCorrect = false;
        feedbackMessage = soal.stage3.feedbackWrong;
        popupTitle = 'Hasil Matriks Belum Tepat';
      }
    } else {
      const checkOk = progress.checkChoice === soal.stage4.correctCheckKey;
      const econOk = soal.stage4.economicalOptions
        ? progress.economicalChoice === soal.stage4.correctEconomicalKey
        : true;
      const concOk =
        progress.conclusionChoice === soal.stage4.correctConclusionKey;

      if (checkOk && econOk && concOk) {
        isCorrect = true;
        feedbackMessage = soal.stage4.feedbackCorrect;
        popupTitle = `Soal ${sNum} Tuntas!`;
      } else {
        isCorrect = false;
        feedbackMessage = soal.stage4.feedbackWrong;
        popupTitle = 'Periksa Kembali!';
      }
    }

    const hintsUsedOnStage = progress.stageMaxHintsUsed[activeStage] ?? 0;
    const userSnapshot = buildUserStageSnapshot(soal, progress, activeStage);
    const exhaustedAttempts = !isCorrect && nextAttempt >= MAX_STAGE_ATTEMPTS;

    const earnedScore = isCorrect
      ? computeStageScore(soal.weightPerStage, nextAttempt, hintsUsedOnStage)
      : 0;

    const finalFeedback = isCorrect
      ? feedbackMessage
      : exhaustedAttempts
      ? '3 percobaan telah habis. Jawaban dan langkah yang benar ditampilkan (0 poin untuk tahap ini).'
      : `${feedbackMessage} Sisa percobaan: ${MAX_STAGE_ATTEMPTS - nextAttempt} kali.`;

    updateSoalProgress(sNum, (prev) => {
      const shouldAdvanceStage = (isCorrect || exhaustedAttempts) && activeStage < 4;
      const nextUnlocked = shouldAdvanceStage
        ? (Math.max(prev.unlockedStage, activeStage + 1) as ExerciseStageId)
        : prev.unlockedStage;

      let nextResolvedStage2 = prev.resolvedStage2Operands;
      let nextResolvedStage3 = prev.resolvedStage3Matrices;
      let nextMatrixInputs = prev.matrixInputs;

      if (activeStage === 2 && (isCorrect || exhaustedAttempts)) {
        const chosenOps = isCorrect
          ? resolvedStage2FromStage2 ?? soal.stage2.targetMatrices
          : soal.stage2.targetMatrices;
        const chosenSpecs = isCorrect
          ? resolvedStage3FromStage2 ?? soal.stage3.matrices
          : soal.stage3.matrices;
        nextResolvedStage2 = chosenOps;
        nextResolvedStage3 = chosenSpecs;
        nextMatrixInputs = buildEmptyStage3Inputs(chosenSpecs);
      }

      return {
        ...prev,
        unlockedStage: nextUnlocked,
        resolvedStage2Operands: nextResolvedStage2,
        resolvedStage3Matrices: nextResolvedStage3,
        matrixInputs: nextMatrixInputs,
        stageAttempts: { ...prev.stageAttempts, [activeStage]: nextAttempt },
        stageChecked: { ...prev.stageChecked, [activeStage]: true },
        stageStatus: {
          ...prev.stageStatus,
          [activeStage]: isCorrect
            ? 'correct'
            : exhaustedAttempts
            ? 'revealed'
            : 'pending',
        },
        stageEverWrong: {
          ...prev.stageEverWrong,
          [activeStage]: prev.stageEverWrong[activeStage] || !isCorrect,
        },
        stageWrongSnapshot: !isCorrect
          ? { ...prev.stageWrongSnapshot, [activeStage]: userSnapshot }
          : prev.stageWrongSnapshot,
        stageFinalSnapshot: {
          ...prev.stageFinalSnapshot,
          [activeStage]: userSnapshot,
        },
        stageFeedbackText: {
          ...prev.stageFeedbackText,
          [activeStage]: finalFeedback,
        },
        stageScore: {
          ...prev.stageScore,
          [activeStage]: isCorrect ? earnedScore : 0,
        },
      };
    });

    if (
      (isCorrect || exhaustedAttempts) &&
      activeStage === 4 &&
      currentIdx === highestUnlockedIdx &&
      currentIdx < missions.length - 1
    ) {
      setHighestUnlockedIdx((prev) => Math.max(prev, currentIdx + 1));
    }

    setFeedbackPopup({
      id: Date.now(),
      isCorrect,
      title: exhaustedAttempts ? '3 Percobaan Habis' : popupTitle,
      subtitle: finalFeedback,
    });
  };

  const handleRevealAnswer = () => {
    if (!isFocusOpen || progress.stageStatus[activeStage] !== 'pending') return;
    const snapshot = buildUserStageSnapshot(
      soal,
      progress,
      activeStage,
      'Memilih "Lihat jawaban" sebelum mengisi jawaban.'
    );
    const msg =
      'Jawaban dan langkah yang benar ditampilkan (0 poin untuk tahap ini).';

    updateSoalProgress(sNum, (prev) => {
      const nextUnlocked =
        activeStage < 4
          ? (Math.max(prev.unlockedStage, activeStage + 1) as ExerciseStageId)
          : prev.unlockedStage;

      const nextResolvedStage2 =
        activeStage === 2 ? soal.stage2.targetMatrices : prev.resolvedStage2Operands;
      const nextResolvedStage3 =
        activeStage === 2 ? soal.stage3.matrices : prev.resolvedStage3Matrices;
      const nextMatrixInputs =
        activeStage === 2
          ? buildEmptyStage3Inputs(soal.stage3.matrices)
          : prev.matrixInputs;

      return {
        ...prev,
        unlockedStage: nextUnlocked,
        resolvedStage2Operands: nextResolvedStage2,
        resolvedStage3Matrices: nextResolvedStage3,
        matrixInputs: nextMatrixInputs,
        stageChecked: { ...prev.stageChecked, [activeStage]: true },
        stageStatus: { ...prev.stageStatus, [activeStage]: 'revealed' },
        stageEverWrong: { ...prev.stageEverWrong, [activeStage]: true },
        stageWrongSnapshot: { ...prev.stageWrongSnapshot, [activeStage]: snapshot },
        stageFinalSnapshot: { ...prev.stageFinalSnapshot, [activeStage]: snapshot },
        stageFeedbackText: { ...prev.stageFeedbackText, [activeStage]: msg },
        stageScore: { ...prev.stageScore, [activeStage]: 0 },
      };
    });

    if (
      activeStage === 4 &&
      currentIdx === highestUnlockedIdx &&
      currentIdx < missions.length - 1
    ) {
      setHighestUnlockedIdx((prev) => Math.max(prev, currentIdx + 1));
    }

    setFeedbackPopup(null);
  };

  // ---------- Progressive VAK Hints per Active Stage ----------

  const revealedHintsForStage = progress.stageHintsRevealed[activeStage] ?? 0;
  const stageHintsList = soal.stageHints[activeStage];

  const handleRevealHint = () => {
    const nextLevel = Math.min(3, revealedHintsForStage + 1);
    updateSoalProgress(sNum, (prev) => ({
      ...prev,
      stageHintsRevealed: {
        ...prev.stageHintsRevealed,
        [activeStage]: nextLevel,
      },
      stageMaxHintsUsed: {
        ...prev.stageMaxHintsUsed,
        [activeStage]: Math.max(prev.stageMaxHintsUsed[activeStage] ?? 0, nextLevel),
      },
    }));
    window.setTimeout(() => {
      hintSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
  };

  const handleToggleHintSpeech = (hintKey: string, textToRead: string) => {
    if (speakingHintKey === hintKey) {
      stopSpeaking();
      setSpeakingHintKey(null);
      return;
    }
    setSpeakingHintKey(hintKey);
    speakIndonesian(textToRead, () => {
      setSpeakingHintKey((prev) => (prev === hintKey ? null : prev));
    });
  };

  const handleRetryAll = () => {
    stopSpeaking();
    setSpeakingHintKey(null);
    setFeedbackPopup(null);
    setIsFocusOpen(false);
    setCelebrationInfo(null);
    setExitConfirmOpen(false);
    const nextNonce = retryNonce + 1;
    const nextSeed = buildMissionSeed(studentIdentity, sessionSeed, nextNonce);
    const freshMissions = generateMissions(nextSeed);
    setRetryNonce(nextNonce);
    setProgressByMission(buildProgressMap(freshMissions));
    setOpenedByMission({});
    setOpeningMissionNum(null);
    setJustUnlockedNum(null);
    setHighestUnlockedIdx(0);
    setCurrentIdx(0);
    setKinHintChoice({});
    setShowFinalScore(false);
  };

  const renderHintContent = (hint: ExerciseHint) => {
    const hintKey = `${sNum}-s${activeStage}-l${hint.level}`;
    const isSpeakingThis = speakingHintKey === hintKey;

    if (activeStyle === 'visual' && hint.visualData) {
      const vd = hint.visualData;
      return (
        <div className="mt-2.5 space-y-2.5">
          <p className="text-[13px] font-semibold text-amber-950">{vd.caption}</p>
          {(vd.leftMatrix || vd.resultMatrix) && (
            <div className="flex flex-wrap items-center gap-2 overflow-x-auto rounded-lg border border-amber-200/80 bg-white/90 p-2.5 text-[14px]">
              {vd.leftMatrix && <MatrixBracket data={vd.leftMatrix} compact />}
              {vd.operator && (
                <span className="text-[16px] font-bold text-orange-700">{vd.operator}</span>
              )}
              {vd.rightMatrix && <MatrixBracket data={vd.rightMatrix} compact />}
              {vd.resultMatrix && (
                <>
                  {vd.leftMatrix && (
                    <span className="text-[16px] font-bold text-orange-700">=</span>
                  )}
                  <MatrixBracket
                    data={vd.resultMatrix}
                    compact
                    highlightCell={
                      vd.resultMatrix[0]?.[0] !== '?' ? { row: 0, col: 0 } : null
                    }
                  />
                </>
              )}
            </div>
          )}
          {vd.highlightNote && (
            <p className="text-[13px] leading-[1.4] text-amber-900">{vd.highlightNote}</p>
          )}
        </div>
      );
    }

    if (activeStyle === 'auditori') {
      const script = hint.auditoryScript ?? hint.text;
      return (
        <div className="mt-2 space-y-2.5">
          <p className="text-[14px] leading-[1.45] text-amber-950">“{script}”</p>
          <button
            type="button"
            onClick={() => handleToggleHintSpeech(hintKey, script)}
            className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg border px-3 py-1.5 text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
              isSpeakingThis
                ? 'border-orange-600 bg-orange-600 text-white'
                : 'border-amber-300 bg-white text-orange-800 hover:bg-amber-100'
            }`}
          >
            {isSpeakingThis ? (
              <>
                <Square className="h-3.5 w-3.5 fill-current" />
                <span>Hentikan suara</span>
              </>
            ) : (
              <>
                <Volume2 className="h-4 w-4" />
                <span>Putar petunjuk suara</span>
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
        <div className="mt-2 space-y-2">
          <p className="text-[13.5px] font-medium leading-[1.4] text-amber-950">
            {kp.instruction}
          </p>
          <p className="text-[12.5px] font-semibold text-orange-800">
            Target: {kp.targetLabel}
          </p>
          <div className="flex flex-wrap gap-2">
            {kp.choices.map((ch) => {
              const selected = picked === ch;
              return (
                <button
                  key={ch}
                  type="button"
                  onClick={() =>
                    setKinHintChoice((prev) => ({ ...prev, [hintKey]: ch }))
                  }
                  className={`min-h-[36px] rounded-lg border px-3 py-1 text-[13px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                    selected
                      ? isRight
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-rose-600 bg-rose-600 text-white'
                      : 'border-amber-300 bg-white text-amber-950 hover:bg-amber-100'
                  }`}
                >
                  {ch}
                </button>
              );
            })}
          </div>
          {picked && (
            <p
              className={`text-[12.5px] font-semibold ${
                isRight ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              {isRight
                ? 'Benar! Lanjutkan ke isian tahap aktif.'
                : 'Coba pilih opsi lain yang lebih sesuai.'}
            </p>
          )}
        </div>
      );
    }

    return (
      <p className="mt-1.5 text-[14px] leading-[1.45] text-amber-950">{hint.text}</p>
    );
  };

  // ---------- Halaman Hasil (Skor Latihan) ----------

  if (showFinalScore) {
    return (
      <MissionResultsView
        missions={missions}
        progressByMission={progressByMission}
        onBackToTrail={() => setShowFinalScore(false)}
        onRetryAll={handleRetryAll}
        onNavigate={onNavigate}
      />
    );
  }

  // ---------- Main Layout ----------

  return (
    <div className="flex w-full flex-1 flex-col justify-start text-left">
      {/* Header Ringkas Tampilan Awal */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[28px] font-bold leading-[1.2] tracking-tight text-[#0F172A] sm:text-[32px]">
              Latihan Soal
            </h1>

            <button
              type="button"
              onClick={() => setGuideOpen((prev) => !prev)}
              aria-expanded={guideOpen}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1 text-[13.5px] font-semibold text-[#0F172A] transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              <BookOpen className="h-4 w-4 text-blue-600" aria-hidden="true" />
              <span>Petunjuk</span>
              {guideOpen ? (
                <ChevronUp className="h-4 w-4 text-[#475569]" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4 text-[#475569]" aria-hidden="true" />
              )}
            </button>

            <span
              className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-[12.5px] font-semibold ${
                activeStyle
                  ? 'border-blue-200 bg-blue-50 text-blue-800'
                  : 'border-slate-200 bg-slate-50 text-[#475569]'
              }`}
            >
              Mode petunjuk:{' '}
              {activeStyle ? VAK_STYLE_META[activeStyle].label : 'Teks biasa'}
            </span>
          </div>

          <p className="mt-1.5 text-[15px] leading-[1.5] text-[#475569]">
            Buka kotak untuk melihat soal. Soal berikutnya terbuka setelah soal sebelumnya selesai.
          </p>
        </div>

        {allSoalsCompleted && (
          <button
            type="button"
            onClick={() => setShowFinalScore(true)}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-[14.5px] font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            <Award className="h-4 w-4" aria-hidden="true" />
            <span>Lihat Skor Latihan</span>
          </button>
        )}
      </div>

      {/* Panel Petunjuk */}
      {guideOpen && (
        <div className="animate-tab-fade mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.06)]">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {GUIDE_ITEMS.map((item) => (
              <p key={item} className="text-[13.5px] leading-[1.45] text-[#475569]">
                {item}
              </p>
            ))}
          </div>
        </div>
      )}

      {/* 5 Kotak Soal dalam 1 Baris */}
      <MagicBoxTrail
        missions={missions}
        activeIndex={currentIdx}
        highestUnlockedIndex={highestUnlockedIdx}
        openedByMission={openedByMission}
        completedByMission={completedByMission}
        openingMissionNum={openingMissionNum}
        justUnlockedNum={justUnlockedNum}
        missionScores={missionScores}
        onSelectOrOpenBox={triggerOpenBox}
      />

      {/* ================= TAMPILAN FOKUS LAYAR PENUH ================= */}
      {isFocusOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Soal ${sNum} dari 5`}
            className={`fixed inset-0 z-50 flex flex-col overflow-hidden bg-slate-50 text-left ${
              isClosingFocus ? 'animate-focus-zoom-out' : 'animate-focus-zoom-in'
            }`}
          >
          {/* Header Tipis Tampilan Fokus */}
          <header className="shrink-0 border-b border-slate-200 bg-white px-3 py-2.5 sm:px-5">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-[12.5px] font-bold ${boxTheme.badgeClass}`}
                >
                  Soal {sNum} dari 5
                </span>
                <span className="hidden text-[13.5px] font-semibold text-[#0F172A] sm:inline">
                  · {soal.contextLabel}
                </span>

                {/* Navigasi Sebelumnya / Berikutnya antar soal terbuka */}
                <div className="ml-1 flex items-center gap-1">
                  <button
                    type="button"
                    disabled={currentIdx === 0}
                    onClick={() => triggerOpenBox(currentIdx - 1)}
                    aria-label="Soal sebelumnya"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#475569] transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-blue-600"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={
                      currentIdx >= missions.length - 1 ||
                      currentIdx >= highestUnlockedIdx
                    }
                    onClick={() => triggerOpenBox(currentIdx + 1)}
                    aria-label="Soal berikutnya"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#475569] transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-blue-600"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Indikator 4 Tahap */}
              <div
                role="tablist"
                aria-label="Tahap penyelesaian soal"
                className="flex items-center gap-1.5 overflow-x-auto"
              >
                {STAGE_METADATA.map((st) => {
                  const locked = st.id > progress.unlockedStage;
                  const active = st.id === activeStage;
                  const stStatus = progress.stageStatus[st.id];
                  const passed = stStatus === 'correct';
                  const revealed = stStatus === 'revealed';

                  return (
                    <button
                      key={st.id}
                      type="button"
                      role="tab"
                      disabled={locked}
                      aria-selected={active}
                      onClick={() =>
                        updateSoalProgress(sNum, (prev) => ({
                          ...prev,
                          activeStage: st.id,
                        }))
                      }
                      className={`inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border px-2.5 text-[12px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                        locked
                          ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
                          : active
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : passed
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                          : revealed
                          ? 'border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-100'
                          : 'border-slate-200 bg-white text-[#475569] hover:bg-slate-50'
                      }`}
                    >
                      <span>{st.id}. {st.shortLabel}</span>
                      {passed ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      ) : revealed ? (
                        <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      ) : locked ? (
                        <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                      ) : null}
                    </button>
                  );
                })}
              </div>

              {/* Tombol Keluar (X) */}
              <button
                type="button"
                onClick={() => setExitConfirmOpen(true)}
                aria-label="Keluar dari soal"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#475569] transition-colors hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-blue-600"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Tubuh Fokus 2 Kolom (Kiri Soal Cerita, Kanan Tahap Aktif) */}
          <div className="mx-auto flex w-full max-w-7xl flex-1 min-h-0 flex-col overflow-hidden">
            <div
              ref={bodyScrollRef}
              className="flex-1 min-h-0 overflow-y-auto lg:grid lg:grid-cols-12 lg:overflow-hidden"
            >
              {/* KOLOM KIRI: Soal Cerita Murni */}
              <section
                ref={leftColumnRef}
                aria-label="Naskah soal cerita"
                className="border-b border-slate-200 bg-white px-4 pt-8 pb-5 sm:px-6 sm:pt-8 sm:pb-6 lg:col-span-4 lg:h-full lg:overflow-y-auto lg:border-b-0 lg:border-r"
              >
                <div className="mb-4 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                  <ExerciseIllustration contextId={soal.contextId} />
                  <div className="min-w-0 flex-1">
                    <h2 className="text-[17px] font-bold leading-snug text-[#0F172A]">
                      {soal.title}
                    </h2>
                    <p className="text-[12.5px] font-medium text-[#475569]">
                      Skor sementara: {formatIndoNumber(missionScores[sNum])} /{' '}
                      {soal.weightPerStage * 4}
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50/40 p-4 sm:p-5">
                  <p className="text-[15px] leading-[1.85] text-[#1E293B]">
                    {soal.stage1.sentences.map((sent, idx) => {
                      const isStage1Active =
                        activeStage === 1 && progress.stageStatus[1] === 'pending';
                      const stage1Done = progress.stageStatus[1] !== 'pending';
                      const isPicked = progress.selectedSentenceIds.includes(sent.id);

                      if (!isStage1Active) {
                        const reviewFactClass =
                          stage1Done && sent.role === 'fact'
                            ? 'bg-emerald-50/90 text-emerald-950 rounded px-1 py-0.5'
                            : isPicked
                            ? 'bg-blue-100 text-blue-950 rounded px-1 py-0.5'
                            : '';
                        return (
                          <span key={sent.id}>
                            <span className={reviewFactClass}>{sent.text}</span>
                            {idx < soal.stage1.sentences.length - 1 ? ' ' : ''}
                          </span>
                        );
                      }

                      // Selama Tahap 1 aktif: semua kalimat tampak seperti teks biasa sampai diklik!
                      return (
                        <span key={sent.id}>
                          <button
                            type="button"
                            onClick={() => handleToggleSentence(sent.id)}
                            aria-pressed={isPicked}
                            className={`inline cursor-pointer rounded px-0.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                              isPicked
                                ? 'bg-blue-600 px-1.5 py-0.5 font-medium text-white shadow-xs'
                                : 'hover:bg-blue-50/90'
                            }`}
                          >
                            {sent.text}
                          </button>
                          {idx < soal.stage1.sentences.length - 1 ? ' ' : ''}
                        </span>
                      );
                    })}
                  </p>
                </div>
              </section>

              {/* KOLOM KANAN: Area Kerja Tahap Aktif */}
              <section
                ref={rightColumnRef}
                aria-label={`Area kerja Tahap ${activeStage}`}
                className="px-4 pt-8 pb-5 sm:px-6 sm:pt-8 sm:pb-6 lg:col-span-8 lg:h-full lg:overflow-y-auto"
              >
                <div className="mx-auto max-w-3xl space-y-4">
                  {/* Info Bobot & Percobaan */}
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-[12.5px]">
                    <span className="font-semibold text-[#334155]">
                      Bobot tahap ini:{' '}
                      <strong className="text-[#0F172A]">
                        {soal.weightPerStage} poin
                      </strong>
                    </span>
                    <span className="tabular-nums font-semibold text-[#475569]">
                      {progress.stageStatus[activeStage] === 'correct'
                        ? `Selesai pada percobaan ${Math.max(1, progress.stageAttempts[activeStage])}`
                        : progress.stageStatus[activeStage] === 'revealed'
                        ? 'Kunci ditampilkan (0 poin)'
                        : `Percobaan terpakai: ${progress.stageAttempts[activeStage]}/${MAX_STAGE_ATTEMPTS}`}
                    </span>
                  </div>

                  {/* TAHAP 1: Memahami masalah */}
                  {activeStage === 1 && (
                    <div className="animate-tab-fade space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                      <div>
                        <span className="text-[12.5px] font-bold uppercase tracking-wide text-blue-700">
                          Tahap 1 · Memahami masalah
                        </span>
                        <p className="mt-1 text-[14.5px] font-medium text-[#0F172A]">
                          Tandai informasi yang penting, lalu tulis apa yang ditanyakan.
                        </p>
                      </div>

                      {/* Kolom Diketahui */}
                      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[13.5px] font-bold text-[#0F172A]">
                            Diketahui
                          </span>
                          <span className="text-[12px] font-medium text-[#475569]">
                            {progress.selectedSentenceIds.length} kalimat terpilih
                          </span>
                        </div>

                        {progress.selectedSentenceIds.length === 0 ? (
                          <p className="mt-2 rounded-lg border border-dashed border-slate-300 bg-white px-3 py-2.5 text-[13px] text-[#64748B]">
                            Belum ada informasi dipilih. Ketuk kalimat yang penting pada soal cerita di samping.
                          </p>
                        ) : (
                          <ul className="mt-2 space-y-1.5">
                            {progress.selectedSentenceIds.map((sid) => {
                              const sent = soal.stage1.sentences.find(
                                (item) => item.id === sid
                              );
                              if (!sent) return null;
                              return (
                                <li
                                  key={sid}
                                  className="flex items-start justify-between gap-2 rounded-lg border border-blue-200 bg-white px-3 py-2 text-[13px] leading-snug text-[#0F172A]"
                                >
                                  <span>{sent.text}</span>
                                  {progress.stageStatus[1] === 'pending' && (
                                    <button
                                      type="button"
                                      onClick={() => handleToggleSentence(sid)}
                                      aria-label="Hapus informasi ini dari Diketahui"
                                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-blue-600"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                    </button>
                                  )}
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>

                      {/* Kolom Ditanya (Isian Teks Siswa) */}
                      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                        <label
                          htmlFor={`ditanya-input-${sNum}`}
                          className="mb-2 block text-[13.5px] font-bold text-[#0F172A]"
                        >
                          Ditanya
                        </label>
                        <textarea
                          id={`ditanya-input-${sNum}`}
                          rows={2}
                          disabled={progress.stageStatus[1] !== 'pending'}
                          value={progress.ditanyaText}
                          onFocus={(e) => {
                            activeInputRef.current = e.currentTarget;
                          }}
                          onBlur={() => {
                            activeInputRef.current = null;
                          }}
                          onChange={(e) => handleDitanyaChange(e.target.value)}
                          placeholder="Tulis dengan kalimatmu sendiri apa yang ditanyakan pada soal..."
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] leading-snug text-[#0F172A] placeholder:text-slate-400 focus:border-blue-600 focus:outline-none disabled:bg-white disabled:text-[#334155]"
                        />
                      </div>
                    </div>
                  )}

                  {/* TAHAP 2: Merencanakan strategi */}
                  {activeStage === 2 && (
                    <div className="animate-tab-fade space-y-5 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                      <div>
                        <span className="text-[12.5px] font-bold uppercase tracking-wide text-blue-700">
                          Tahap 2 · Merencanakan strategi
                        </span>
                        <h3 className="mt-0.5 text-[16px] font-bold text-[#0F172A]">
                          {soal.stage2.errorTypeOptions
                            ? 'Identifikasi Kekeliruan, Pilih Operasi & Susun Matriks'
                            : 'Pilih Operasi & Susun Data ke Bentuk Matriks'}
                        </h3>
                      </div>

                      {/* Khusus Soal 4: Identifikasi Kesalahan */}
                      {soal.stage2.errorTypeOptions && (
                        <div className="rounded-xl border border-rose-200/80 bg-rose-50/45 p-3.5">
                          <p className="mb-2 text-[13px] font-bold text-rose-900">
                            Apa kekeliruan perhitungan pada cerita?
                          </p>
                          <div className="space-y-1.5">
                            {soal.stage2.errorTypeOptions.map((opt) => {
                              const stage2Done = progress.stageStatus[2] !== 'pending';
                              const selected = progress.errorTypeChoice === opt.key;
                              const showOk =
                                stage2Done &&
                                opt.key === soal.stage2.correctErrorTypeKey;
                              const showWrongPicked = stage2Done && selected && !showOk;
                              return (
                                <button
                                  key={opt.key}
                                  type="button"
                                  disabled={stage2Done}
                                  onClick={() => handleSelectErrorType(opt.key)}
                                  className={`flex min-h-[42px] w-full items-center gap-2.5 rounded-lg border px-2.5 py-2 text-left text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                                    showOk
                                      ? 'border-emerald-600 bg-emerald-50 text-emerald-950'
                                      : showWrongPicked
                                      ? 'border-rose-400 bg-rose-50 text-rose-950'
                                      : selected
                                      ? 'border-rose-600 bg-rose-50 text-rose-950'
                                      : 'border-slate-200 bg-white text-[#0F172A] hover:border-rose-300'
                                  }`}
                                >
                                  <span
                                    className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-[12px] font-bold uppercase ${
                                      showOk
                                        ? 'border-emerald-600 bg-emerald-600 text-white'
                                        : selected
                                        ? 'border-rose-600 bg-rose-600 text-white'
                                        : 'border-slate-200 bg-slate-50 text-[#475569]'
                                    }`}
                                  >
                                    {opt.key}
                                  </span>
                                  <span className="min-w-0 flex-1">{opt.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Pilih Operasi (hanya nama operasi, tanpa keterangan di bawahnya) */}
                      <div>
                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                          <p className="text-[13.5px] font-bold text-[#0F172A]">
                            {soal.stage2.requiresSequence
                              ? 'Pilih urutan operasi yang digunakan (Langkah 1 → Langkah 2):'
                              : 'Pilih operasi matriks yang tepat:'}
                          </p>
                          {soal.stage2.requiresSequence &&
                            progress.selectedOps.length > 0 &&
                            progress.stageStatus[2] === 'pending' && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateSoalProgress(sNum, (prev) => ({
                                    ...prev,
                                    selectedOps: [],
                                  }))
                                }
                                className="text-[12px] font-semibold text-blue-700 hover:underline"
                              >
                                Ulangi urutan
                              </button>
                            )}
                        </div>

                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {PLAN_OP_OPTIONS.map((opt) => {
                            const stage2Done = progress.stageStatus[2] !== 'pending';
                            const seqIndex = progress.selectedOps.indexOf(opt.id);
                            const isPicked = seqIndex >= 0;

                            return (
                              <button
                                key={opt.id}
                                type="button"
                                disabled={stage2Done}
                                onClick={() => handleSelectOperation(opt.id)}
                                className={`flex min-h-[48px] items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                                  isPicked
                                    ? 'border-blue-600 bg-blue-50 text-blue-950 ring-1 ring-blue-600'
                                    : `border-slate-200 bg-white ${opt.cardHoverClass}`
                                }`}
                              >
                                <span
                                  className={`inline-flex h-8 w-10 shrink-0 items-center justify-center rounded-lg border text-[13px] font-bold ${opt.badgeClass}`}
                                >
                                  {opt.symbol}
                                </span>
                                <span className="min-w-0 flex-1 text-[13.5px] font-bold text-[#0F172A]">
                                  {opt.label}
                                </span>
                                {soal.stage2.requiresSequence && isPicked && (
                                  <span className="inline-flex h-6 shrink-0 items-center rounded-md bg-blue-600 px-2 text-[11px] font-bold text-white">
                                    Langkah {seqIndex + 1}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Input Skalar (muncul dinamis hanya saat Perkalian skalar dipilih) */}
                      {progress.selectedOps.includes('skalar') && (
                        <div className="animate-tab-fade rounded-xl border border-emerald-200 bg-emerald-50/55 p-3.5">
                          <label
                            htmlFor={`scalar-input-${sNum}`}
                            className="block text-[13.5px] font-bold text-[#0F172A]"
                          >
                            Nilai pengali skalar (k):
                          </label>
                          <div className="mt-2 flex items-center gap-3">
                            <input
                              id={`scalar-input-${sNum}`}
                              type="text"
                              inputMode="decimal"
                              disabled={progress.stageStatus[2] !== 'pending'}
                              value={progress.scalarInput}
                              onFocus={(e) => {
                                activeInputRef.current = e.currentTarget;
                              }}
                              onBlur={() => {
                                activeInputRef.current = null;
                              }}
                              onChange={(e) => handleScalarInputChange(e.target.value)}
                              placeholder="Contoh: 2"
                              className="tabular-nums h-11 w-28 rounded-xl border border-emerald-300 bg-white px-3 text-center text-[16px] font-bold text-[#0F172A] focus:border-emerald-600 focus:outline-none disabled:bg-slate-50"
                            />
                            <span className="text-[12.5px] text-[#475569]">
                              Isi bilangan pengali sesuai cerita.
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Penyusunan Matriks oleh Siswa */}
                      <div className="space-y-3">
                        <div>
                          <p className="text-[13.5px] font-bold text-[#0F172A]">
                            Susun data cerita menjadi matriks:
                          </p>
                          <p className="mt-0.5 text-[12.5px] text-[#475569]">
                            Pilih jumlah baris dan kolom terlebih dahulu, lalu isi setiap elemennya sesuai cerita.
                          </p>
                        </div>

                        <div className="space-y-3">
                          {soal.stage2.targetMatrices.map((_, mIdx) => {
                            const built =
                              progress.builtMatrices[mIdx] ?? createEmptyBuiltMatrix();
                            const stage2Done = progress.stageStatus[2] !== 'pending';
                            const readyGrid =
                              built.rows !== null && built.cols !== null;

                            return (
                              <div
                                key={mIdx}
                                className="rounded-xl border border-slate-200 bg-slate-50/75 p-3.5"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="text-[13.5px] font-bold text-[#0F172A]">
                                    Matriks {mIdx + 1}
                                  </span>
                                  {readyGrid && (
                                    <span className="rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-[12px] font-bold text-blue-800">
                                      Ordo {built.rows} × {built.cols}
                                    </span>
                                  )}
                                </div>

                                {/* Pilih Baris & Kolom */}
                                <div className="mt-2.5 flex flex-wrap items-center gap-4">
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-[12.5px] font-semibold text-[#475569]">
                                      Baris:
                                    </span>
                                    <div className="flex gap-1">
                                      {DIM_OPTIONS.map((d) => (
                                        <button
                                          key={d}
                                          type="button"
                                          disabled={stage2Done}
                                          onClick={() =>
                                            handleSetMatrixDim(mIdx, 'rows', d)
                                          }
                                          className={`h-8 w-8 rounded-lg border text-[13px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                                            built.rows === d
                                              ? 'border-blue-600 bg-blue-600 text-white'
                                              : 'border-slate-300 bg-white text-[#0F172A] hover:border-blue-400'
                                          }`}
                                        >
                                          {d}
                                        </button>
                                      ))}
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-1.5">
                                    <span className="text-[12.5px] font-semibold text-[#475569]">
                                      Kolom:
                                    </span>
                                    <div className="flex gap-1">
                                      {DIM_OPTIONS.map((d) => (
                                        <button
                                          key={d}
                                          type="button"
                                          disabled={stage2Done}
                                          onClick={() =>
                                            handleSetMatrixDim(mIdx, 'cols', d)
                                          }
                                          className={`h-8 w-8 rounded-lg border text-[13px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                                            built.cols === d
                                              ? 'border-blue-600 bg-blue-600 text-white'
                                              : 'border-slate-300 bg-white text-[#0F172A] hover:border-blue-400'
                                          }`}
                                        >
                                          {d}
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                </div>

                                {/* Grid Input Elemen Matriks */}
                                {readyGrid && (
                                  <div className="mt-3 flex justify-start overflow-x-auto py-1">
                                    <div className="matrix-brackets inline-block text-[#0F172A]">
                                      <div
                                        className="grid gap-2"
                                        style={{
                                          gridTemplateColumns: `repeat(${built.cols}, minmax(3.75rem, 4.25rem))`,
                                        }}
                                      >
                                        {built.cells.map((row, rIdx) =>
                                          row.map((cellVal, cIdx) => (
                                            <input
                                              key={`${mIdx}-${rIdx}-${cIdx}`}
                                              type="text"
                                              inputMode="decimal"
                                              disabled={stage2Done}
                                              aria-label={`Matriks ${mIdx + 1} baris ${rIdx + 1} kolom ${cIdx + 1}`}
                                              value={cellVal}
                                              onFocus={(e) => {
                                                activeInputRef.current = e.currentTarget;
                                              }}
                                              onBlur={() => {
                                                activeInputRef.current = null;
                                              }}
                                              onChange={(e) =>
                                                handleBuiltMatrixCellChange(
                                                  mIdx,
                                                  rIdx,
                                                  cIdx,
                                                  e.target.value
                                                )
                                              }
                                              placeholder="0"
                                              className="tabular-nums h-10 w-full rounded-lg border border-slate-300 bg-white text-center text-[15px] font-bold text-[#0F172A] focus:border-blue-600 focus:outline-none disabled:bg-slate-100"
                                            />
                                          ))
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAHAP 3: Melaksanakan */}
                  {activeStage === 3 && (
                    <div className="animate-tab-fade space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                      <div>
                        <span className="text-[12.5px] font-bold uppercase tracking-wide text-blue-700">
                          Tahap 3 · Melaksanakan
                        </span>
                        <h3 className="mt-0.5 text-[16px] font-bold text-[#0F172A]">
                          Hitung &amp; Isi Matriks Hasil
                        </h3>
                        <p className="mt-0.5 text-[13px] text-[#475569]">
                          {soal.stage3.instructionNote}
                        </p>
                      </div>

                      <MatrixEquationView
                        soal={soal}
                        operands={activeStage2Operands}
                        resultMatrices={activeStage3Matrices}
                        mode="stage3"
                        matrixInputs={progress.matrixInputs}
                        isChecked={progress.stageChecked[3]}
                        isLocked={progress.stageStatus[3] !== 'pending'}
                        onCellChange={handleMatrixCellChange}
                        activeInputRef={activeInputRef}
                      />
                    </div>
                  )}

                  {/* TAHAP 4: Memeriksa kembali */}
                  {activeStage === 4 && (
                    <div className="animate-tab-fade space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                      <div>
                        <span className="text-[12.5px] font-bold uppercase tracking-wide text-blue-700">
                          Tahap 4 · Memeriksa kembali
                        </span>
                        <h3 className="mt-0.5 text-[16px] font-bold text-[#0F172A]">
                          Evaluasi Kewajaran, Ordo &amp; Kesimpulan Kontekstual
                        </h3>
                      </div>

                      <div>
                        <p className="mb-2 text-[12.5px] font-bold uppercase tracking-wide text-[#475569]">
                          Ringkasan Operasi Matriks
                        </p>
                        <MatrixEquationView
                          soal={soal}
                          operands={activeStage2Operands}
                          resultMatrices={activeStage3Matrices}
                          mode="stage4"
                        />
                      </div>

                      <div>
                        <p className="mb-2 text-[13px] font-bold text-[#0F172A]">
                          1. {soal.stage4.checkPrompt}
                        </p>
                        <div className="space-y-1.5">
                          {soal.stage4.checkOptions.map((opt) => {
                            const stage4Done = progress.stageStatus[4] !== 'pending';
                            const selected = progress.checkChoice === opt.key;
                            const showOk =
                              stage4Done && opt.key === soal.stage4.correctCheckKey;
                            const showWrongPicked = stage4Done && selected && !showOk;
                            return (
                              <button
                                key={opt.key}
                                type="button"
                                disabled={stage4Done}
                                onClick={() =>
                                  updateSoalProgress(sNum, (prev) => ({
                                    ...prev,
                                    checkChoice: opt.key,
                                    stageChecked: { ...prev.stageChecked, 4: false },
                                  }))
                                }
                                className={`flex min-h-[44px] w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                                  showOk
                                    ? 'border-emerald-600 bg-emerald-50 text-emerald-950'
                                    : showWrongPicked
                                    ? 'border-rose-400 bg-rose-50 text-rose-950'
                                    : selected
                                    ? 'border-blue-600 bg-blue-50 text-blue-950'
                                    : 'border-slate-200 bg-white text-[#0F172A] hover:border-blue-400'
                                }`}
                              >
                                <span
                                  className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-[12px] font-bold uppercase ${
                                    showOk
                                      ? 'border-emerald-600 bg-emerald-600 text-white'
                                      : showWrongPicked
                                      ? 'border-rose-600 bg-rose-600 text-white'
                                      : selected
                                      ? 'border-blue-600 bg-blue-600 text-white'
                                      : 'border-slate-200 bg-slate-50 text-[#475569]'
                                  }`}
                                >
                                  {opt.key}
                                </span>
                                <span className="min-w-0 flex-1">{opt.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {soal.stage4.economicalOptions && (
                        <div>
                          <p className="mb-2 text-[13px] font-bold text-[#0F172A]">
                            2. Manakah pilihan yang paling hemat biaya keseluruhannya?
                          </p>
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {soal.stage4.economicalOptions.map((opt) => {
                              const stage4Done = progress.stageStatus[4] !== 'pending';
                              const selected = progress.economicalChoice === opt.key;
                              const showOk =
                                stage4Done &&
                                opt.key === soal.stage4.correctEconomicalKey;
                              const showWrongPicked = stage4Done && selected && !showOk;
                              return (
                                <button
                                  key={opt.key}
                                  type="button"
                                  disabled={stage4Done}
                                  onClick={() =>
                                    updateSoalProgress(sNum, (prev) => ({
                                      ...prev,
                                      economicalChoice: opt.key,
                                      stageChecked: { ...prev.stageChecked, 4: false },
                                    }))
                                  }
                                  className={`flex min-h-[44px] items-center gap-2 rounded-xl border px-3 py-2 text-left text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                                    showOk
                                      ? 'border-emerald-600 bg-emerald-50 text-emerald-950'
                                      : showWrongPicked
                                      ? 'border-rose-400 bg-rose-50 text-rose-950'
                                      : selected
                                      ? 'border-blue-600 bg-blue-50 text-blue-950'
                                      : 'border-slate-200 bg-white text-[#0F172A] hover:border-blue-400'
                                  }`}
                                >
                                  <span
                                    className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-[12px] font-bold uppercase ${
                                      showOk
                                        ? 'border-emerald-600 bg-emerald-600 text-white'
                                        : showWrongPicked
                                        ? 'border-rose-600 bg-rose-600 text-white'
                                        : selected
                                        ? 'border-blue-600 bg-blue-600 text-white'
                                        : 'border-slate-200 bg-slate-50 text-[#475569]'
                                    }`}
                                  >
                                    {opt.key}
                                  </span>
                                  <span className="min-w-0 flex-1">{opt.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      <div>
                        <p className="mb-2 text-[13px] font-bold text-[#0F172A]">
                          {soal.stage4.economicalOptions ? '3.' : '2.'}{' '}
                          {soal.stage4.conclusionPrompt}
                        </p>
                        <div className="space-y-1.5">
                          {soal.stage4.conclusionOptions.map((opt) => {
                            const stage4Done = progress.stageStatus[4] !== 'pending';
                            const selected = progress.conclusionChoice === opt.key;
                            const showOk =
                              stage4Done &&
                              opt.key === soal.stage4.correctConclusionKey;
                            const showWrongPicked = stage4Done && selected && !showOk;
                            return (
                              <button
                                key={opt.key}
                                type="button"
                                disabled={stage4Done}
                                onClick={() =>
                                  updateSoalProgress(sNum, (prev) => ({
                                    ...prev,
                                    conclusionChoice: opt.key,
                                    stageChecked: { ...prev.stageChecked, 4: false },
                                  }))
                                }
                                className={`flex min-h-[44px] w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                                  showOk
                                    ? 'border-emerald-600 bg-emerald-50 text-emerald-950'
                                    : showWrongPicked
                                    ? 'border-rose-400 bg-rose-50 text-rose-950'
                                    : selected
                                    ? 'border-blue-600 bg-blue-50 text-blue-950'
                                    : 'border-slate-200 bg-white text-[#0F172A] hover:border-blue-400'
                                }`}
                              >
                                <span
                                  className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-[12px] font-bold uppercase ${
                                    showOk
                                      ? 'border-emerald-600 bg-emerald-600 text-white'
                                      : showWrongPicked
                                      ? 'border-rose-600 bg-rose-600 text-white'
                                      : selected
                                      ? 'border-blue-600 bg-blue-600 text-white'
                                      : 'border-slate-200 bg-slate-50 text-[#475569]'
                                  }`}
                                >
                                  {opt.key}
                                </span>
                                <span className="min-w-0 flex-1">{opt.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {progress.stageStatus[4] !== 'pending' && (
                        <div className="animate-tab-fade rounded-xl border border-blue-200 bg-blue-50/60 p-3.5 text-[13.5px] leading-relaxed text-[#0F172A]">
                          <span className="mb-1 block text-[12px] font-bold uppercase tracking-wide text-blue-800">
                            Ringkasan Pembahasan Soal {sNum}
                          </span>
                          {soal.stage4.summaryExplanation}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Kunci Jawaban saat 3 percobaan habis / Lihat jawaban */}
                  {progress.stageStatus[activeStage] === 'revealed' && (
                    <div className="animate-tab-fade rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4">
                      <span className="mb-2 block text-[12px] font-bold uppercase tracking-wide text-emerald-800">
                        Jawaban &amp; Langkah yang Benar (0 poin)
                      </span>
                      <StageDiscussionContent mission={soal} stage={activeStage} />
                    </div>
                  )}

                  {/* Umpan Balik Sebaris */}
                  {progress.stageChecked[activeStage] && (
                    <div
                      aria-live="polite"
                      className={`animate-tab-fade rounded-xl border px-3.5 py-2.5 text-[13.5px] ${
                        progress.stageStatus[activeStage] === 'correct'
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                          : 'border-rose-200 bg-rose-50 text-rose-900'
                      }`}
                    >
                      <div className="flex items-start gap-2 font-semibold">
                        {progress.stageStatus[activeStage] === 'correct' ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                        ) : (
                          <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                        )}
                        <span>
                          {progress.stageFeedbackText[activeStage]}
                          {progress.stageStatus[activeStage] === 'correct'
                            ? ` (+${formatIndoNumber(progress.stageScore[activeStage])} poin)`
                            : progress.stageStatus[activeStage] === 'pending'
                            ? ' Kamu dapat memperbaiki jawaban dan menekan Periksa jawaban lagi.'
                            : ''}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Petunjuk Bertahap VAK */}
                  {revealedHintsForStage > 0 && (
                    <div
                      ref={hintSectionRef}
                      className="animate-tab-fade rounded-2xl border border-amber-200 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.05)]"
                    >
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[13px] font-bold text-[#0F172A]">
                          Petunjuk Tahap {activeStage} ({STAGE_METADATA[activeStage - 1].fullLabel})
                        </span>
                        <span className="tabular-nums text-[12px] font-medium text-[#64748B]">
                          Potongan skor: −
                          {formatIndoNumber(
                            0.2 *
                              soal.weightPerStage *
                              (progress.stageMaxHintsUsed[activeStage] ?? 0)
                          )}{' '}
                          poin (20% × {progress.stageMaxHintsUsed[activeStage] ?? 0} petunjuk)
                        </span>
                      </div>
                      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                        {stageHintsList
                          .slice(0, revealedHintsForStage)
                          .map((hint) => (
                            <div
                              key={hint.level}
                              className="rounded-xl border border-amber-200 bg-amber-50 p-3.5"
                            >
                              <span className="text-[13.5px] font-semibold text-orange-700">
                                Tingkat {hint.level} · {hint.label}
                              </span>
                              {renderHintContent(hint)}
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              </section>
            </div>

            {/* Bilah Aksi Bawah yang Selalu Terlihat */}
            <footer className="shrink-0 border-t border-slate-200 bg-white px-4 py-3 sm:px-6">
              <div
                className={`mx-auto grid max-w-4xl grid-cols-1 gap-2 sm:gap-3 ${
                  isStageResolved ? 'sm:grid-cols-2' : 'sm:grid-cols-3'
                }`}
              >
                {isStageResolved ? (
                  activeStage < 4 ? (
                    <button
                      type="button"
                      onClick={() =>
                        updateSoalProgress(sNum, (prev) => ({
                          ...prev,
                          activeStage: (activeStage + 1) as ExerciseStageId,
                        }))
                      }
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-emerald-600 px-4 py-2 text-[15px] font-semibold text-white transition-colors hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-blue-600"
                    >
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>Lanjut ke Tahap {activeStage + 1}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleFinishSoalCelebration}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-emerald-600 px-4 py-2 text-[15px] font-semibold text-white transition-colors hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-blue-600"
                    >
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                      <span>Selesaikan Soal {sNum}</span>
                    </button>
                  )
                ) : (
                  <>
                    <button
                      type="button"
                      disabled={!canCheckCurrentStage}
                      onClick={handleCheckStage}
                      className="inline-flex min-h-[44px] w-full items-center justify-center whitespace-nowrap rounded-xl bg-blue-600 px-4 py-2 text-[15px] font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 focus-visible:outline-2 focus-visible:outline-blue-600"
                    >
                      Periksa jawaban
                    </button>

                    <button
                      type="button"
                      onClick={handleRevealAnswer}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-rose-300 bg-rose-50/70 px-4 py-2 text-[15px] font-semibold text-rose-800 transition-colors hover:bg-rose-100/80 focus-visible:outline-2 focus-visible:outline-blue-600"
                    >
                      <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Lihat jawaban</span>
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={handleRevealHint}
                  disabled={revealedHintsForStage >= 3 || isStageResolved}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-slate-300 bg-white px-4 py-2 text-[15px] font-semibold text-[#0F172A] transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-blue-600"
                >
                  <Lightbulb className="h-4 w-4 shrink-0 text-orange-600" aria-hidden="true" />
                  <span>
                    {revealedHintsForStage === 0
                      ? 'Butuh petunjuk?'
                      : revealedHintsForStage < 3
                      ? `Petunjuk ${revealedHintsForStage + 1}`
                      : 'Semua petunjuk terbuka'}
                  </span>
                </button>
              </div>
            </footer>
          </div>

          {/* Dialog Konfirmasi Keluar di Dalam Halaman */}
          {exitConfirmOpen && (
            <div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="exit-confirm-title"
              className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
            >
              <div className="animate-tab-fade w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-5 shadow-xl">
                <h3
                  id="exit-confirm-title"
                  className="text-[17px] font-bold text-[#0F172A]"
                >
                  Keluar dari soal? Progres tersimpan.
                </h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#475569]">
                  Jawaban yang sudah kamu kerjakan pada Soal {sNum} tetap tersimpan dan bisa dilanjutkan kapan saja.
                </p>
                <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setExitConfirmOpen(false)}
                    className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-[14px] font-semibold text-[#0F172A] hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600"
                  >
                    Lanjut kerjakan
                  </button>
                  <button
                    type="button"
                    onClick={() => closeFocusToTrail(null)}
                    className="inline-flex min-h-[40px] items-center justify-center rounded-xl bg-blue-600 px-4 py-2 text-[14px] font-semibold text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600"
                  >
                    Keluar
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Animasi Bintang Selesai Soal */}
          {celebrationInfo && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`Soal ${celebrationInfo.soalNumber} selesai`}
              className="fixed inset-0 z-[75] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
            >
              <div className="animate-focus-zoom-in w-full max-w-sm rounded-3xl border border-amber-200 bg-white p-6 text-center shadow-2xl">
                <div className="flex items-center justify-center gap-2">
                  {[1, 2, 3].map((idx) => (
                    <Star
                      key={idx}
                      className={`h-10 w-10 ${
                        idx <= celebrationInfo.stars
                          ? 'animate-star-celebration fill-amber-400 text-amber-500'
                          : 'text-slate-200'
                      }`}
                      style={
                        idx <= celebrationInfo.stars
                          ? { animationDelay: `${(idx - 1) * 110}ms` }
                          : undefined
                      }
                      aria-hidden="true"
                    />
                  ))}
                </div>

                <h3 className="mt-4 text-[22px] font-extrabold text-[#0F172A]">
                  Soal {celebrationInfo.soalNumber} selesai
                </h3>
                <p className="mt-1 tabular-nums text-[15px] font-semibold text-emerald-700">
                  Skor: {formatIndoNumber(celebrationInfo.score)} /{' '}
                  {celebrationInfo.maxScore} poin
                </p>

                <div className="mt-5 flex flex-col gap-2">
                  {celebrationInfo.nextUnlockNum !== null ? (
                    <button
                      type="button"
                      onClick={() =>
                        closeFocusToTrail(celebrationInfo.nextUnlockNum)
                      }
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600"
                    >
                      <span>Buka Kotak Soal {celebrationInfo.nextUnlockNum}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          closeFocusToTrail(null);
                          setShowFinalScore(true);
                        }}
                        className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-blue-600"
                      >
                        <Award className="h-4 w-4" aria-hidden="true" />
                        <span>Lihat Skor Latihan</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => closeFocusToTrail(null)}
                        className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-[14px] font-semibold text-[#0F172A] hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600"
                      >
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        <span>Kembali ke daftar soal</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
          ,
          document.body
        )}

      {/* Animasi Benar/Salah pada setiap tahap */}
      <AnswerFeedbackOverlay feedback={feedbackPopup} onDismiss={dismissFeedback} />
    </div>
  );
}
