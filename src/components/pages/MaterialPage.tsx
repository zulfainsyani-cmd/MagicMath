import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  Hand,
  Maximize2,
  Star,
  Volume2,
  X,
} from 'lucide-react';
import {
  APPERCEPTION_DATA,
  MATRIX_SUBTOPICS,
} from '../../data/matrixMaterialData';
import { LearningStyle, MatrixOpId, PageId, VakResult } from '../../types';
import { stopSpeaking } from '../../utils/speech';
import { ContentPageBackdrop } from '../ContentPageBackdrop';
import { MatrixBracket } from '../MatrixBracket';
import { AuditoriTab } from '../materi/AuditoriTab';
import { KinestetikTab } from '../materi/KinestetikTab';
import { MaterialCardIllustration } from '../materi/MaterialCardIllustration';
import { VisualTab } from '../materi/VisualTab';

interface MaterialPageProps {
  vakResult: VakResult | null;
  onNavigate: (page: PageId) => void;
}

type IntroCardId = 1 | 2 | 3;

type ExpandedCardState =
  | { kind: 'intro'; id: IntroCardId }
  | { kind: 'op'; op: MatrixOpId; style: LearningStyle }
  | null;

const DEFAULT_ORDER: LearningStyle[] = ['visual', 'auditori', 'kinestetik'];

const STYLE_CARD_META: Record<
  LearningStyle,
  {
    label: string;
    summary: string;
    icon: typeof Eye;
    iconAccent: string;
    previewBgClass: string;
    actionTextClass: string;
    hoverBorderClass: string;
  }
> = {
  visual: {
    label: 'Visual',
    summary: 'Pahami langkah operasi matriks lewat diagram interaktif dan animasi visual.',
    icon: Eye,
    iconAccent: 'text-blue-700',
    previewBgClass: 'bg-blue-50/75 border-blue-100',
    actionTextClass: 'text-blue-700',
    hoverBorderClass: 'hover:border-blue-300',
  },
  auditori: {
    label: 'Auditori',
    summary: 'Dengarkan penjelasan suara langkah demi langkah serta lagu pengingat materi.',
    icon: Volume2,
    iconAccent: 'text-[#B45309]',
    previewBgClass: 'bg-[#FFF7ED] border-amber-100',
    actionTextClass: 'text-[#B45309]',
    hoverBorderClass: 'hover:border-amber-300',
  },
  kinestetik: {
    label: 'Kinestetik',
    summary: 'Latih pemahaman langsung melalui simulasi susun angka dan kuis singkat.',
    icon: Hand,
    iconAccent: 'text-[#047857]',
    previewBgClass: 'bg-[#ECFDF5] border-emerald-100',
    actionTextClass: 'text-[#047857]',
    hoverBorderClass: 'hover:border-emerald-300',
  },
};

const INTRO_CARDS: {
  id: IntroCardId;
  label: string;
  summary: string;
  previewBgClass: string;
  actionTextClass: string;
  hoverBorderClass: string;
}[] = [
  {
    id: 1,
    label: '1. Apersepsi',
    summary: 'Mengamati data berat sampah sekolah sebelum disusun ke dalam matriks.',
    previewBgClass: 'bg-blue-50/75 border-blue-100',
    actionTextClass: 'text-blue-700',
    hoverBorderClass: 'hover:border-blue-300',
  },
  {
    id: 2,
    label: '2. Mengingat kembali',
    summary: 'Mengenal arti matriks, baris, kolom, ordo, dan posisi elemen secara interaktif.',
    previewBgClass: 'bg-[#FFF7ED] border-amber-100',
    actionTextClass: 'text-[#B45309]',
    hoverBorderClass: 'hover:border-amber-300',
  },
  {
    id: 3,
    label: '3. Kaitan STEM',
    summary: 'Melihat hubungan konsep matriks dengan Science, Technology, Engineering, dan Math.',
    previewBgClass: 'bg-[#ECFDF5] border-emerald-100',
    actionTextClass: 'text-[#047857]',
    hoverBorderClass: 'hover:border-emerald-300',
  },
];

const SUBTOPIC_TABS = [
  { step: 0, label: 'Pengantar' },
  { step: 1, label: 'Penjumlahan' },
  { step: 2, label: 'Pengurangan' },
  { step: 3, label: 'Perkalian skalar' },
  { step: 4, label: 'Perkalian matriks' },
];

const SUBSCRIPT_DIGITS = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉'];

function toSubscript(num: number): string {
  return String(num)
    .split('')
    .map((ch) => SUBSCRIPT_DIGITS[Number(ch)] ?? ch)
    .join('');
}

const TOTAL_STEPS = SUBTOPIC_TABS.length;

function scrollTabIntoRow(
  container: HTMLDivElement | null,
  tabEl: HTMLButtonElement | null
) {
  if (!container || !tabEl) return;
  const targetLeft =
    tabEl.offsetLeft - Math.max(0, (container.clientWidth - tabEl.clientWidth) / 2);
  container.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function MaterialPage({ vakResult, onNavigate }: MaterialPageProps) {
  const orderedTabs = useMemo(() => {
    if (!vakResult || !vakResult.completed || vakResult.dominantStyles.length === 0) {
      return DEFAULT_ORDER;
    }
    const dom = vakResult.dominantStyles;
    const rest = DEFAULT_ORDER.filter((s) => !dom.includes(s));
    return [...dom, ...rest];
  }, [vakResult]);

  const [stepIndex, setStepIndex] = useState<number>(0);
  const [expandedCard, setExpandedCard] = useState<ExpandedCardState>(null);
  const [revealedAnswers, setRevealedAnswers] = useState<Record<number, boolean>>({});
  const [selectedIntroCell, setSelectedIntroCell] = useState<{
    row: number;
    col: number;
  }>({ row: 0, col: 1 });
  const [introAxisHighlight, setIntroAxisHighlight] = useState<'row' | 'col' | null>(null);

  const introBulletPointerRef = useRef<string>('');
  const subtopicScrollRef = useRef<HTMLDivElement | null>(null);
  const subtopicBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const closeTimerRef = useRef<number | null>(null);
  const enterRafRef = useRef<number | null>(null);
  const zoomBackdropRef = useRef<HTMLDivElement | null>(null);
  const zoomPanelRef = useRef<HTMLDivElement | null>(null);
  const originDeltaRef = useRef<{ dx: number; dy: number; scale: number }>({
    dx: 0,
    dy: 0,
    scale: 0.55,
  });
  const shouldPlayEnterRef = useRef<boolean>(false);
  const isClosingRef = useRef<boolean>(false);

  const clearZoomTimers = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (enterRafRef.current !== null) {
      window.cancelAnimationFrame(enterRafRef.current);
      enterRafRef.current = null;
    }
  }, []);

  const captureCardOrigin = (cardEl: HTMLElement) => {
    const rect = cardEl.getBoundingClientRect();
    const vpCx = window.innerWidth / 2;
    const vpCy = window.innerHeight / 2;
    const cardCx = rect.left + rect.width / 2;
    const cardCy = rect.top + rect.height / 2;
    const targetWidth = Math.min(1152, Math.max(320, window.innerWidth - 48));
    const scale = Math.max(0.35, Math.min(0.85, rect.width / targetWidth));

    originDeltaRef.current = {
      dx: Math.round(cardCx - vpCx),
      dy: Math.round(cardCy - vpCy),
      scale,
    };
  };

  const closeExpandedCard = useCallback(() => {
    if (isClosingRef.current) return;
    stopSpeaking();
    setIntroAxisHighlight(null);

    if (enterRafRef.current !== null) {
      window.cancelAnimationFrame(enterRafRef.current);
      enterRafRef.current = null;
    }

    const panel = zoomPanelRef.current;
    const backdrop = zoomBackdropRef.current;

    if (prefersReducedMotion() || !panel || !backdrop) {
      clearZoomTimers();
      isClosingRef.current = false;
      setExpandedCard(null);
      return;
    }

    isClosingRef.current = true;
    const { dx, dy, scale } = originDeltaRef.current;

    backdrop.style.transition = 'opacity 260ms cubic-bezier(0.4, 0, 0.2, 1)';
    backdrop.style.opacity = '0';

    panel.style.willChange = 'transform, opacity';
    panel.style.transition =
      'transform 300ms cubic-bezier(0.32, 0, 0.2, 1), opacity 220ms ease-out';
    panel.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${scale})`;
    panel.style.opacity = '0';

    closeTimerRef.current = window.setTimeout(() => {
      setExpandedCard(null);
      isClosingRef.current = false;
      closeTimerRef.current = null;
    }, 310);
  }, [clearZoomTimers]);

  const openIntroCard = (id: IntroCardId, cardEl: HTMLElement) => {
    clearZoomTimers();
    isClosingRef.current = false;
    setIntroAxisHighlight(null);
    captureCardOrigin(cardEl);
    shouldPlayEnterRef.current = true;
    setExpandedCard({ kind: 'intro', id });
  };

  const openOpCard = (op: MatrixOpId, style: LearningStyle, cardEl: HTMLElement) => {
    clearZoomTimers();
    isClosingRef.current = false;
    stopSpeaking();
    captureCardOrigin(cardEl);
    shouldPlayEnterRef.current = true;
    setExpandedCard({ kind: 'op', op, style });
  };

  useLayoutEffect(() => {
    if (!expandedCard || !shouldPlayEnterRef.current) return;
    shouldPlayEnterRef.current = false;

    const panel = zoomPanelRef.current;
    const backdrop = zoomBackdropRef.current;
    if (!panel || !backdrop) return;

    if (prefersReducedMotion()) {
      backdrop.style.transition = 'none';
      backdrop.style.opacity = '1';
      panel.style.transition = 'none';
      panel.style.transform = 'none';
      panel.style.opacity = '1';
      return;
    }

    const { dx, dy, scale } = originDeltaRef.current;
    backdrop.style.transition = 'none';
    backdrop.style.opacity = '0';

    panel.style.transition = 'none';
    panel.style.willChange = 'transform, opacity';
    panel.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${scale})`;
    panel.style.opacity = '0.2';

    // Commit initial transform before transitioning to full view
    void panel.offsetWidth;

    enterRafRef.current = window.requestAnimationFrame(() => {
      enterRafRef.current = null;
      if (!zoomPanelRef.current || !zoomBackdropRef.current) return;
      zoomBackdropRef.current.style.transition =
        'opacity 320ms cubic-bezier(0.22, 1, 0.36, 1)';
      zoomBackdropRef.current.style.opacity = '1';

      zoomPanelRef.current.style.transition =
        'transform 380ms cubic-bezier(0.22, 1, 0.36, 1), opacity 280ms cubic-bezier(0.22, 1, 0.36, 1)';
      zoomPanelRef.current.style.transform = 'translate3d(0px, 0px, 0) scale(1)';
      zoomPanelRef.current.style.opacity = '1';
    });
  }, [expandedCard]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    stopSpeaking();
    setIntroAxisHighlight(null);
    clearZoomTimers();
    isClosingRef.current = false;
    setExpandedCard(null);
  }, [stepIndex, clearZoomTimers]);

  useEffect(() => {
    scrollTabIntoRow(subtopicScrollRef.current, subtopicBtnRefs.current[stepIndex] ?? null);
  }, [stepIndex]);

  useEffect(() => {
    if (!expandedCard) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeExpandedCard();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [expandedCard, closeExpandedCard]);

  useEffect(() => {
    return () => {
      clearZoomTimers();
      stopSpeaking();
    };
  }, [clearZoomTimers]);

  const toggleIntroAnswer = (questionId: number) => {
    setRevealedAnswers((prev) => ({ ...prev, [questionId]: !prev[questionId] }));
  };

  const activeSubtopicMeta =
    stepIndex >= 1 && stepIndex <= 4 ? MATRIX_SUBTOPICS[stepIndex - 1] : null;
  const activeSubtopic: MatrixOpId | null = activeSubtopicMeta?.id ?? null;

  const activeIntroVal =
    APPERCEPTION_DATA.sampleMatrix[selectedIntroCell.row][selectedIntroCell.col];
  const activeIntroRowName =
    APPERCEPTION_DATA.sampleRowLabels[selectedIntroCell.row];
  const activeIntroColName =
    APPERCEPTION_DATA.sampleColLabels[selectedIntroCell.col];

  const nextTabLabel =
    stepIndex < TOTAL_STEPS - 1 ? SUBTOPIC_TABS[stepIndex + 1].label : 'Latihan';

  const expandedContextTitle = useMemo(() => {
    if (!expandedCard) return '';
    if (expandedCard.kind === 'intro') {
      const cardMeta = INTRO_CARDS.find((c) => c.id === expandedCard.id);
      return `Pengantar · ${cardMeta?.label.replace(/^\d+\.\s*/, '') ?? ''}`;
    }
    const opMeta = MATRIX_SUBTOPICS.find((m) => m.id === expandedCard.op);
    return `${opMeta?.title ?? ''} · ${STYLE_CARD_META[expandedCard.style].label}`;
  }, [expandedCard]);

  return (
    <div className="flex w-full flex-1 flex-col justify-start text-left">
      <header className="mb-3 text-left">
        <h1 className="text-[28px] font-bold leading-[1.2] tracking-tight text-[#0F172A] sm:text-[32px]">
          Materi operasi hitung matriks
        </h1>
      </header>

      {/* Navigasi sub materi satu baris tanpa Rangkuman */}
      <div ref={subtopicScrollRef} className="mb-3.5 max-w-full overflow-x-auto pb-0.5">
        <div
          role="tablist"
          aria-label="Pilih sub materi matriks"
          className="inline-flex flex-nowrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-1"
        >
          {SUBTOPIC_TABS.map((tab, idx) => {
            const active = stepIndex === tab.step;
            return (
              <button
                key={tab.label}
                ref={(el) => {
                  subtopicBtnRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStepIndex(tab.step)}
                className={`min-h-[44px] whitespace-nowrap rounded-lg px-3.5 py-1.5 text-[15px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 min-[1100px]:min-h-[40px] ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'bg-transparent text-[#475569] hover:bg-slate-50 hover:text-[#0F172A]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Konten utama: ringkas berupa 3 kartu bergambar yang bisa dibuka menjadi tampilan penuh */}
      <div className="flex flex-1 flex-col justify-between gap-5">
        <div className="flex flex-1 flex-col justify-start">
          <div className="mb-3.5">
            <p className="text-[15.5px] leading-[1.5] text-[#475569]">
              {stepIndex === 0
                ? 'Kenali konsep dasar matriks dari masalah nyata sebelum masuk ke operasi hitung.'
                : activeSubtopicMeta?.shortRule}
            </p>
          </div>

          {stepIndex === 0 && (
            <div className="animate-tab-fade grid grid-cols-1 gap-5 md:grid-cols-3">
              {INTRO_CARDS.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={(e) => openIntroCard(card.id, e.currentTarget)}
                  aria-label={`Buka materi ${card.label} dalam tampilan penuh`}
                  className={`group flex h-full cursor-pointer flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-[0_2px_8px_rgba(15,23,42,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(15,23,42,0.08)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${card.hoverBorderClass}`}
                >
                  <div>
                    <div
                      className={`flex h-[168px] w-full items-center justify-center rounded-xl border px-3 py-2.5 ${card.previewBgClass}`}
                    >
                      <MaterialCardIllustration kind={{ group: 'intro', step: card.id }} />
                    </div>

                    <h2 className="mt-4 text-[18px] font-bold leading-[1.3] text-[#0F172A]">
                      {card.label}
                    </h2>
                    <p className="mt-1.5 text-[14.5px] leading-[1.55] text-[#475569]">
                      {card.summary}
                    </p>
                  </div>

                  <div
                    className={`mt-3 flex items-center justify-end pt-1 ${card.actionTextClass}`}
                  >
                    <Maximize2
                      className="h-4 w-4 transition-transform duration-200 group-hover:scale-110 motion-reduce:transition-none"
                      aria-hidden="true"
                    />
                  </div>
                </button>
              ))}
            </div>
          )}

          {activeSubtopic && (
            <div className="animate-tab-fade grid grid-cols-1 gap-5 md:grid-cols-3">
              {orderedTabs.map((styleKey) => {
                const meta = STYLE_CARD_META[styleKey];
                const Icon = meta.icon;
                const isRecommended =
                  Boolean(vakResult?.completed) &&
                  vakResult?.dominantStyles.includes(styleKey);

                return (
                  <button
                    key={styleKey}
                    type="button"
                    onClick={(e) => openOpCard(activeSubtopic, styleKey, e.currentTarget)}
                    aria-label={`Buka materi ${activeSubtopicMeta?.title} format ${meta.label} dalam tampilan penuh`}
                    className={`group flex h-full cursor-pointer flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-[0_2px_8px_rgba(15,23,42,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(15,23,42,0.08)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${meta.hoverBorderClass}`}
                  >
                    <div>
                      <div
                        className={`flex h-[168px] w-full items-center justify-center rounded-xl border px-3 py-2.5 ${meta.previewBgClass}`}
                      >
                        <MaterialCardIllustration
                          kind={{ group: 'style', op: activeSubtopic, style: styleKey }}
                        />
                      </div>

                      {isRecommended && (
                        <p
                          className={`mt-3 inline-flex items-center gap-1.5 text-[12.5px] font-semibold ${meta.actionTextClass}`}
                        >
                          <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                          <span>Direkomendasikan sesuai gaya belajarmu</span>
                        </p>
                      )}

                      <div
                        className={`flex items-center gap-2 ${
                          isRecommended ? 'mt-1.5' : 'mt-4'
                        }`}
                      >
                        <Icon className={`h-5 w-5 shrink-0 ${meta.iconAccent}`} aria-hidden="true" />
                        <h2 className="text-[18px] font-bold leading-[1.3] text-[#0F172A]">
                          {meta.label}
                        </h2>
                      </div>

                      <p className="mt-1.5 text-[14.5px] leading-[1.55] text-[#475569]">
                        {meta.summary}
                      </p>
                    </div>

                    <div
                      className={`mt-3 flex items-center justify-end pt-1 ${meta.actionTextClass}`}
                    >
                      <Maximize2
                        className="h-4 w-4 transition-transform duration-200 group-hover:scale-110 motion-reduce:transition-none"
                        aria-hidden="true"
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Tombol bawah */}
        <div className="flex flex-col gap-2.5 pb-1 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
          <button
            type="button"
            onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
            disabled={stepIndex === 0}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-2.5 text-[15px] font-semibold text-[#0F172A] transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-blue-600 sm:w-auto"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Sebelumnya</span>
          </button>

          {stepIndex < TOTAL_STEPS - 1 ? (
            <button
              type="button"
              onClick={() => setStepIndex((prev) => Math.min(TOTAL_STEPS - 1, prev + 1))}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 sm:w-auto"
            >
              <span>Lanjut ke {nextTabLabel}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('latihan')}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 sm:w-auto"
            >
              <span>Lanjut ke Latihan</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Tampilan penuh (zoom) dirender di body agar tombol silang selalu di atas navbar */}
      {expandedCard &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={zoomBackdropRef}
            role="dialog"
            aria-modal="true"
            aria-label={expandedContextTitle}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                closeExpandedCard();
              }
            }}
            className="fixed inset-0 z-[100] overflow-y-auto bg-gradient-to-br from-[#F2F6FF] via-[#F9FBFE] to-[#FEF9F0]"
          >
            <ContentPageBackdrop />

            <div
              ref={zoomPanelRef}
              onClick={(e) => {
                if (e.target === e.currentTarget) {
                  closeExpandedCard();
                }
              }}
              className="relative z-10 mx-auto flex min-h-full w-full max-w-6xl origin-center flex-col justify-center px-4 py-6 sm:px-6 lg:px-8"
            >
              {/* Bar atas tampilan penuh: judul konteks + tombol silang di pojok kanan */}
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className="text-[15.5px] font-semibold text-[#334155]">
                  {expandedContextTitle}
                </span>

                <button
                  type="button"
                  onClick={closeExpandedCard}
                  aria-label="Tutup kartu"
                  className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-300 bg-white text-[#0F172A] shadow-[0_4px_12px_rgba(15,23,42,0.1)] transition-colors hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              {/* Konten utama tampilan penuh */}
              <div className="w-full">
            {expandedCard.kind === 'intro' && (
              <section className="rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-[0_4px_18px_rgba(15,23,42,0.06)] sm:p-6">
                {expandedCard.id === 1 && (
                  <div className="flex flex-col justify-start">
                    <h2 className="text-[22px] font-semibold leading-[1.25] text-[#0F172A]">
                      {APPERCEPTION_DATA.step1.title}
                    </h2>

                    <div className="mt-3.5 grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
                      <div className="flex flex-col gap-3.5 lg:col-span-6">
                        <p className="text-[15.5px] leading-[1.6] text-[#475569]">
                          {APPERCEPTION_DATA.step1.story}
                        </p>

                        <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
                          <h3 className="mb-2.5 text-[15.5px] font-semibold text-[#0F172A]">
                            {APPERCEPTION_DATA.step1.tableTitle}
                          </h3>
                          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
                            <table className="w-full border-collapse text-left text-[15px]">
                              <thead className="bg-slate-50 text-[#334155]">
                                <tr className="border-b border-slate-200">
                                  <th className="px-3.5 py-2 font-semibold">Hari</th>
                                  {APPERCEPTION_DATA.sampleColLabels.map((colLabel) => (
                                    <th
                                      key={colLabel}
                                      className="px-3.5 py-2 text-center font-semibold"
                                    >
                                      {colLabel}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-200 text-[#0F172A]">
                                {APPERCEPTION_DATA.sampleMatrix.map((rowVals, rIdx) => (
                                  <tr key={APPERCEPTION_DATA.sampleRowLabels[rIdx]}>
                                    <td className="whitespace-nowrap px-3.5 py-2 font-semibold text-[#334155]">
                                      {APPERCEPTION_DATA.sampleRowLabels[rIdx]}
                                    </td>
                                    {rowVals.map((val, cIdx) => (
                                      <td
                                        key={`${rIdx}-${cIdx}`}
                                        className="tabular-nums px-3.5 py-2 text-center font-medium"
                                      >
                                        {val}
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>

                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 lg:col-span-6">
                        <h3 className="text-[16px] font-semibold text-[#0F172A]">
                          Pikirkan dulu
                        </h3>

                        <div className="mt-2.5 space-y-2.5">
                          {APPERCEPTION_DATA.step1.questions.map((item) => {
                            const isOpen = Boolean(revealedAnswers[item.id]);
                            return (
                              <div
                                key={item.id}
                                className="rounded-xl border border-slate-200 bg-white p-3"
                              >
                                <p className="text-[15px] font-medium leading-[1.45] text-[#1E293B]">
                                  {item.id}. {item.question}
                                </p>

                                <div className="mt-2">
                                  <button
                                    type="button"
                                    onClick={() => toggleIntroAnswer(item.id)}
                                    className="inline-flex min-h-[44px] items-center rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-[14.5px] font-semibold text-blue-700 transition-colors hover:bg-blue-100 focus:outline-none focus-visible:outline-2 focus-visible:outline-blue-600 min-[1100px]:min-h-[32px]"
                                  >
                                    {isOpen ? 'Sembunyikan jawaban' : 'Tampilkan jawaban'}
                                  </button>
                                </div>

                                {isOpen && (
                                  <p className="mt-2 border-t border-slate-100 pt-2 text-[15px] leading-[1.45] text-[#047857]">
                                    {item.answer}
                                  </p>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {expandedCard.id === 2 && (
                  <div className="flex flex-col justify-start">
                    <h2 className="text-[22px] font-semibold leading-[1.25] text-[#0F172A]">
                      {APPERCEPTION_DATA.step2.title}
                    </h2>

                    <div className="mt-3.5 grid grid-cols-1 items-center gap-5 lg:grid-cols-12">
                      <ul className="space-y-2.5 lg:col-span-6">
                        {APPERCEPTION_DATA.step2.bullets.map((bullet) => {
                          const axis: 'row' | 'col' | null =
                            bullet.label === 'Baris:'
                              ? 'row'
                              : bullet.label === 'Kolom:'
                              ? 'col'
                              : null;
                          const isHighlighted = axis !== null && introAxisHighlight === axis;

                          if (!axis) {
                            return (
                              <li
                                key={bullet.label}
                                className="-mx-2 px-2 py-1 text-[15.5px] leading-[1.5] text-[#1E293B]"
                              >
                                <span className="font-bold text-blue-700">
                                  {bullet.label}{' '}
                                </span>
                                <span>{bullet.text}</span>
                              </li>
                            );
                          }

                          const ariaLabel =
                            axis === 'row'
                              ? 'Baris: sorot seluruh Baris 1 beserta label Hari 1 pada matriks di samping'
                              : 'Kolom: sorot seluruh Kolom 2 beserta label Kertas pada matriks di samping';

                          return (
                            <li
                              key={bullet.label}
                              tabIndex={0}
                              aria-label={ariaLabel}
                              aria-pressed={isHighlighted}
                              onPointerDown={(e) => {
                                introBulletPointerRef.current = e.pointerType;
                              }}
                              onMouseEnter={() => {
                                if (introBulletPointerRef.current !== 'touch') {
                                  setIntroAxisHighlight(axis);
                                }
                              }}
                              onMouseLeave={() => {
                                introBulletPointerRef.current = '';
                                setIntroAxisHighlight((prev) => (prev === axis ? null : prev));
                              }}
                              onFocus={() => {
                                if (
                                  introBulletPointerRef.current !== 'mouse' &&
                                  introBulletPointerRef.current !== 'touch'
                                ) {
                                  setIntroAxisHighlight(axis);
                                }
                              }}
                              onBlur={() => {
                                introBulletPointerRef.current = '';
                                setIntroAxisHighlight((prev) => (prev === axis ? null : prev));
                              }}
                              onClick={() => {
                                if (introBulletPointerRef.current === 'touch') {
                                  setIntroAxisHighlight((prev) => (prev === axis ? null : axis));
                                } else {
                                  setIntroAxisHighlight(axis);
                                }
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  setIntroAxisHighlight((prev) => (prev === axis ? null : axis));
                                } else if (e.key === 'Escape') {
                                  setIntroAxisHighlight(null);
                                }
                              }}
                              className={`-mx-2 cursor-pointer rounded-lg px-2 py-1 text-[15.5px] leading-[1.5] text-[#1E293B] transition-colors duration-150 motion-reduce:transition-none focus:outline-none focus-visible:outline-2 focus-visible:outline-blue-600 ${
                                isHighlighted
                                  ? 'bg-blue-50/95 ring-1 ring-blue-300'
                                  : 'hover:bg-blue-50/60'
                              }`}
                            >
                              <span className="font-bold text-blue-700">
                                {bullet.label}{' '}
                              </span>
                              <span>{bullet.text}</span>
                            </li>
                          );
                        })}
                      </ul>

                      <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5 lg:col-span-6">
                        <p className="mb-2.5 text-[15.5px] font-semibold text-[#0F172A]">
                          {APPERCEPTION_DATA.step2.matrixTitle}
                        </p>
                        <div className="w-full overflow-x-auto pb-1">
                          <div className="mx-auto w-fit">
                            <MatrixBracket
                              data={APPERCEPTION_DATA.sampleMatrix}
                              rowLabels={APPERCEPTION_DATA.sampleRowLabels}
                              colLabels={APPERCEPTION_DATA.sampleColLabels}
                              softHighlightRow={introAxisHighlight === 'row' ? 0 : null}
                              softHighlightCol={introAxisHighlight === 'col' ? 1 : null}
                              highlightCell={selectedIntroCell}
                              onCellClick={(row, col) =>
                                setSelectedIntroCell({ row, col })
                              }
                            />
                          </div>
                        </div>
                        <p className="mt-2.5 text-center text-[15px] font-semibold text-[#1E293B]">
                          <span className="tabular-nums font-bold text-emerald-700">
                            a{toSubscript(selectedIntroCell.row + 1)}
                            {toSubscript(selectedIntroCell.col + 1)} = {activeIntroVal}
                          </span>{' '}
                          ({activeIntroRowName}, {activeIntroColName})
                        </p>
                        <p className="mt-1 text-center text-[13.5px] font-medium text-[#64748B]">
                          Baris = mendatar, Kolom = tegak
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {expandedCard.id === 3 && (
                  <div className="flex flex-col justify-between">
                    <div>
                      <h2 className="text-[22px] font-semibold leading-[1.25] text-[#0F172A]">
                        {APPERCEPTION_DATA.step3.title}
                      </h2>
                      <p className="mt-2 text-[15.5px] leading-[1.55] text-[#475569]">
                        {APPERCEPTION_DATA.step3.intro}
                      </p>

                      <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                        {APPERCEPTION_DATA.step3.pillars.map((pillar) => (
                          <div
                            key={pillar.name}
                            className="flex flex-col rounded-xl border border-slate-200 bg-slate-50 p-4 text-left"
                          >
                            <div className="flex items-center gap-2.5">
                              <span
                                className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[15px] font-bold ${pillar.badgeClass}`}
                              >
                                {pillar.letter}
                              </span>
                              <h3 className="text-[15.5px] font-semibold text-[#0F172A]">
                                {pillar.name}
                              </h3>
                            </div>
                            <p className="mt-2.5 text-[15px] leading-[1.55] text-[#475569]">
                              {pillar.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          clearZoomTimers();
                          isClosingRef.current = false;
                          document.body.style.overflow = '';
                          setExpandedCard(null);
                          onNavigate('stem');
                        }}
                        className="inline-flex min-h-[44px] items-center gap-1.5 text-[15.5px] font-semibold text-blue-700 hover:underline focus:outline-none focus-visible:outline-2 focus-visible:outline-blue-600"
                      >
                        <span>Lihat Aktivitas STEM</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}
              </section>
            )}

            {expandedCard.kind === 'op' && (
              <div className="w-full">
                {expandedCard.style === 'visual' && (
                  <VisualTab activeSubtopic={expandedCard.op} />
                )}
                {expandedCard.style === 'auditori' && (
                  <AuditoriTab activeSubtopic={expandedCard.op} />
                )}
                {expandedCard.style === 'kinestetik' && (
                  <KinestetikTab activeSubtopic={expandedCard.op} />
                )}
              </div>
            )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
