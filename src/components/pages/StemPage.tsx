import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ExternalLink,
  Eye,
  Hand,
  Maximize2,
  Recycle,
  Star,
  Volume2,
  X,
} from 'lucide-react';
import { STEM_PROJECT_DATA } from '../../data/stemAndMetaData';
import { LearningStyle, PageId, VakResult } from '../../types';
import { ContentPageBackdrop } from '../ContentPageBackdrop';
import { StemStyleIllustration } from '../stem/StemStyleIllustration';

const FORM_SUBMISSION_URL = 'https://forms.gle/rTzE5rnHj6dEonPJ6';

interface StemPageProps {
  vakResult: VakResult | null;
  onNavigate: (page: PageId) => void;
}

const DEFAULT_STYLE_ORDER: LearningStyle[] = ['visual', 'auditori', 'kinestetik'];

const STEM_STEPPER_STEPS: { step: 1 | 2 | 3 | 4; label: string }[] = [
  { step: 1, label: 'Masalah' },
  { step: 2, label: 'Tahap proyek' },
  { step: 3, label: 'Unsur STEM' },
  { step: 4, label: 'Produk' },
];

const STYLE_META: Record<
  LearningStyle,
  {
    label: string;
    cardSummary: string;
    icon: typeof Eye;
    iconAccent: string;
    previewBgClass: string;
    actionTextClass: string;
    hoverBorderClass: string;
    recBadgeStyle: string;
    activityCardStyle: string;
    activityLabelStyle: string;
  }
> = {
  visual: {
    label: 'Visual',
    cardSummary:
      'Susun matriks data berwarna, buat grafik perbandingan sampah, dan sajikan dalam poster.',
    icon: Eye,
    iconAccent: 'text-blue-700',
    previewBgClass: 'bg-blue-50/75 border-blue-100',
    actionTextClass: 'text-blue-700',
    hoverBorderClass: 'hover:border-blue-300',
    recBadgeStyle: 'bg-blue-100/80 text-blue-700',
    activityCardStyle: 'border-blue-200 bg-blue-50',
    activityLabelStyle: 'text-blue-700',
  },
  auditori: {
    label: 'Auditori',
    cardSummary:
      'Diskusikan hasil timbangan, jelaskan operasi matriks secara lisan, dan rekam podcast 3–5 menit.',
    icon: Volume2,
    iconAccent: 'text-[#B45309]',
    previewBgClass: 'bg-[#FFF7ED] border-amber-100',
    actionTextClass: 'text-[#B45309]',
    hoverBorderClass: 'hover:border-amber-300',
    recBadgeStyle: 'bg-[#FFF7ED] text-[#B45309]',
    activityCardStyle: 'border-amber-200 bg-[#FFF7ED]',
    activityLabelStyle: 'text-[#B45309]',
  },
  kinestetik: {
    label: 'Kinestetik',
    cardSummary:
      'Timbang sampah langsung, rakit papan matriks 3 × 3 dari kardus dan tutup botol, lalu peragakan.',
    icon: Hand,
    iconAccent: 'text-[#047857]',
    previewBgClass: 'bg-[#ECFDF5] border-emerald-100',
    actionTextClass: 'text-[#047857]',
    hoverBorderClass: 'hover:border-emerald-300',
    recBadgeStyle: 'bg-[#ECFDF5] text-[#047857]',
    activityCardStyle: 'border-emerald-200 bg-[#ECFDF5]',
    activityLabelStyle: 'text-[#047857]',
  },
};

const PILLAR_CARD_STYLE: Record<
  string,
  { letter: string; badgeClass: string; borderClass: string }
> = {
  Science: {
    letter: 'S',
    badgeClass: 'bg-emerald-100 text-emerald-700',
    borderClass: 'border-emerald-200/80 bg-emerald-50/40',
  },
  Technology: {
    letter: 'T',
    badgeClass: 'bg-blue-100 text-blue-700',
    borderClass: 'border-blue-200/80 bg-blue-50/40',
  },
  Engineering: {
    letter: 'E',
    badgeClass: 'bg-amber-100 text-[#B45309]',
    borderClass: 'border-amber-200/80 bg-amber-50/40',
  },
  Mathematics: {
    letter: 'M',
    badgeClass: 'bg-violet-100 text-violet-700',
    borderClass: 'border-violet-200/80 bg-violet-50/40',
  },
};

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

export function StemPage({ vakResult, onNavigate }: StemPageProps) {
  const recommendedStyle: LearningStyle | null =
    vakResult?.completed && vakResult.dominantStyles.length > 0
      ? vakResult.dominantStyles[0]
      : null;

  const orderedStyles = useMemo(() => {
    if (!vakResult || !vakResult.completed || vakResult.dominantStyles.length === 0) {
      return DEFAULT_STYLE_ORDER;
    }
    const dom = vakResult.dominantStyles;
    const rest = DEFAULT_STYLE_ORDER.filter((s) => !dom.includes(s));
    return [...dom, ...rest];
  }, [vakResult]);

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedStyle, setSelectedStyle] = useState<LearningStyle>(
    recommendedStyle ?? 'visual'
  );
  const [expandedStyle, setExpandedStyle] = useState<LearningStyle | null>(null);
  const [selectedStage, setSelectedStage] = useState<number>(1);
  const [imgError, setImgError] = useState(false);

  const styleScrollRef = useRef<HTMLDivElement | null>(null);
  const styleBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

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

  const closeExpandedStyle = useCallback(() => {
    if (isClosingRef.current) return;

    if (enterRafRef.current !== null) {
      window.cancelAnimationFrame(enterRafRef.current);
      enterRafRef.current = null;
    }

    const panel = zoomPanelRef.current;
    const backdrop = zoomBackdropRef.current;

    if (prefersReducedMotion() || !panel || !backdrop) {
      clearZoomTimers();
      isClosingRef.current = false;
      setExpandedStyle(null);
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
      setExpandedStyle(null);
      isClosingRef.current = false;
      closeTimerRef.current = null;
    }, 310);
  }, [clearZoomTimers]);

  const openStyleCard = (styleKey: LearningStyle, cardEl: HTMLElement) => {
    clearZoomTimers();
    isClosingRef.current = false;
    setSelectedStyle(styleKey);
    setSelectedStage(1);
    captureCardOrigin(cardEl);
    shouldPlayEnterRef.current = true;
    setExpandedStyle(styleKey);
  };

  useLayoutEffect(() => {
    if (!expandedStyle || !shouldPlayEnterRef.current) return;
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
  }, [expandedStyle]);

  useEffect(() => {
    if (recommendedStyle) {
      setSelectedStyle(recommendedStyle);
    }
  }, [recommendedStyle]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    clearZoomTimers();
    isClosingRef.current = false;
    setExpandedStyle(null);
  }, [step, clearZoomTimers]);

  useEffect(() => {
    if (step >= 3) {
      scrollTabIntoRow(styleScrollRef.current, styleBtnRefs.current[selectedStyle] ?? null);
    }
  }, [step, selectedStyle]);

  useEffect(() => {
    if (!expandedStyle) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeExpandedStyle();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [expandedStyle, closeExpandedStyle]);

  useEffect(() => {
    return () => {
      clearZoomTimers();
    };
  }, [clearZoomTimers]);

  const activeStage =
    STEM_PROJECT_DATA.stages.find((s) => s.step === selectedStage) ??
    STEM_PROJECT_DATA.stages[0];

  const expandedStyleMeta = expandedStyle ? STYLE_META[expandedStyle] : null;

  const stemRows = [
    STEM_PROJECT_DATA.stemMappingShared.Science,
    STEM_PROJECT_DATA.stemMappingByStyle[selectedStyle].Technology,
    STEM_PROJECT_DATA.stemMappingByStyle[selectedStyle].Engineering,
    STEM_PROJECT_DATA.stemMappingShared.Mathematics,
  ];

  const isStyleRecommended = (styleKey: LearningStyle) =>
    Boolean(vakResult?.completed && vakResult.dominantStyles.includes(styleKey));

  return (
    <div className="flex w-full flex-1 flex-col justify-start text-left">
      <header className="mb-2.5 text-left">
        <h1 className="text-[28px] font-bold leading-[1.2] tracking-tight text-[#0F172A] sm:text-[32px]">
          Aktivitas STEM
        </h1>
      </header>

      {/* Stepper Horizontal Selebar Kartu */}
      <nav aria-label="Tahapan aktivitas STEM" className="mb-2.5 w-full">
        <div
          role="tablist"
          aria-label="Pilih langkah aktivitas STEM"
          className="grid w-full grid-cols-4 rounded-2xl border border-slate-200 bg-white px-2 py-2.5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] sm:px-4"
        >
          {STEM_STEPPER_STEPS.map((item, idx) => {
            const isActive = step === item.step;
            const isPassed = item.step < step;
            const leftLineActive = item.step <= step;
            const rightLineActive = item.step < step;

            return (
              <button
                key={item.step}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setStep(item.step)}
                className="group relative flex cursor-pointer flex-col items-center rounded-xl py-0.5 focus:outline-none focus-visible:outline-2 focus-visible:outline-blue-600"
              >
                <div className="relative flex w-full items-center justify-center">
                  {idx > 0 && (
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute top-1/2 right-1/2 left-0 h-[2.5px] -translate-y-1/2 transition-colors ${
                        leftLineActive ? 'bg-emerald-500' : 'bg-slate-200'
                      }`}
                    />
                  )}
                  {idx < STEM_STEPPER_STEPS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute top-1/2 left-1/2 right-0 h-[2.5px] -translate-y-1/2 transition-colors ${
                        rightLineActive ? 'bg-emerald-500' : 'bg-slate-200'
                      }`}
                    />
                  )}

                  <span
                    className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 text-[13.5px] font-bold transition-colors ${
                      isActive
                        ? 'border-blue-600 bg-blue-600 text-white shadow-[0_2px_8px_rgba(37,99,235,0.28)]'
                        : isPassed
                        ? 'border-emerald-600 bg-emerald-600 text-white group-hover:bg-emerald-700'
                        : 'border-slate-300 bg-slate-100 text-[#64748B] group-hover:border-slate-400 group-hover:bg-slate-200'
                    }`}
                  >
                    {isPassed ? (
                      <Check className="h-4 w-4 stroke-[2.75]" aria-hidden="true" />
                    ) : (
                      item.step
                    )}
                  </span>
                </div>

                <span
                  className={`mt-1.5 text-center text-[11.5px] leading-tight transition-colors sm:text-[13px] ${
                    isActive
                      ? 'font-bold text-blue-700'
                      : isPassed
                      ? 'font-semibold text-emerald-700'
                      : 'font-medium text-[#64748B] group-hover:text-[#0F172A]'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {step >= 3 && (
        <div className="mb-2.5 flex flex-col items-start gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2.5">
          <span className="shrink-0 text-[14.5px] font-medium text-[#64748B]">
            Gaya belajar
          </span>
          <div ref={styleScrollRef} className="max-w-full overflow-x-auto pb-0.5">
            <div
              role="tablist"
              aria-label="Pilih gaya belajar kelompok"
              className="inline-flex flex-nowrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-1"
            >
              {DEFAULT_STYLE_ORDER.map((styleKey) => {
                const meta = STYLE_META[styleKey];
                const Icon = meta.icon;
                const isActive = selectedStyle === styleKey;
                const recommended = isStyleRecommended(styleKey);

                return (
                  <button
                    key={styleKey}
                    ref={(el) => {
                      styleBtnRefs.current[styleKey] = el;
                    }}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedStyle(styleKey)}
                    className={`inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1 text-[14.5px] font-semibold transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-blue-600 min-[1100px]:min-h-[32px] ${
                      isActive
                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                        : 'border-transparent bg-transparent text-[#475569] hover:bg-slate-50 hover:text-[#0F172A]'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-blue-700' : meta.iconAccent
                      }`}
                    />
                    <span>{meta.label}</span>
                    {recommended && (
                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[12px] font-semibold ${
                          isActive ? 'bg-blue-100 text-blue-800' : meta.recBadgeStyle
                        }`}
                      >
                        <Star className="h-3 w-3 fill-current" />
                        <span>Direkomendasikan</span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Kartu Utama Konten Langkah 1-4 dengan Navigasi Kembali / Lanjut Konsisten */}
      <section className="flex flex-1 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-[0_1px_3px_rgba(15,23,42,0.06)] sm:p-5">
        <div key={step} className="animate-tab-fade flex-1">
          {step === 1 && (
            <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,54fr)_minmax(0,46fr)] lg:gap-7">
              <div className="flex min-w-0 flex-col justify-start text-left">
                <h2 className="text-[20px] font-semibold leading-[1.25] text-[#0F172A]">
                  Masalah nyata di sekolah kita
                </h2>
                <div className="mt-3 space-y-3 text-[15px] leading-[1.6] text-[#475569] sm:text-[15.5px]">
                  <p>{STEM_PROJECT_DATA.problemParagraphs[0]}</p>
                  <p>{STEM_PROJECT_DATA.problemParagraphs[1]}</p>
                </div>
              </div>

              <div className="flex min-w-0 items-start justify-center rounded-xl bg-slate-50 p-3">
                {!imgError ? (
                  <img
                    src={STEM_PROJECT_DATA.heroImage}
                    alt={STEM_PROJECT_DATA.heroImageAlt}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="max-h-[246px] w-full rounded-xl object-contain"
                  />
                ) : (
                  <div className="flex min-h-[200px] flex-col items-center justify-center gap-2 p-4 text-center">
                    <Recycle className="h-10 w-10 text-emerald-600" />
                    <p className="text-[16px] font-semibold text-[#0F172A]">
                      Proyek pengelolaan sampah sekolah
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {orderedStyles.map((styleKey) => {
                const meta = STYLE_META[styleKey];
                const Icon = meta.icon;
                const isRecommended = isStyleRecommended(styleKey);

                return (
                  <button
                    key={styleKey}
                    type="button"
                    onClick={(e) => openStyleCard(styleKey, e.currentTarget)}
                    aria-label={`Buka tahapan aktivitas STEM gaya belajar ${meta.label}`}
                    className={`group flex h-full cursor-pointer flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/45 p-3.5 text-left shadow-[0_1px_4px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_10px_24px_rgba(15,23,42,0.08)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${meta.hoverBorderClass}`}
                  >
                    <div>
                      <div
                        className={`flex h-[138px] w-full items-center justify-center rounded-xl border px-3 py-2 ${meta.previewBgClass}`}
                      >
                        <StemStyleIllustration style={styleKey} />
                      </div>

                      {isRecommended && (
                        <p
                          className={`mt-2.5 inline-flex items-center gap-1.5 text-[12px] font-semibold ${meta.actionTextClass}`}
                        >
                          <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                          <span>Direkomendasikan sesuai gaya belajarmu</span>
                        </p>
                      )}

                      <div
                        className={`flex items-center gap-2 ${
                          isRecommended ? 'mt-1' : 'mt-3'
                        }`}
                      >
                        <Icon className={`h-5 w-5 shrink-0 ${meta.iconAccent}`} aria-hidden="true" />
                        <h2 className="text-[17px] font-bold leading-[1.3] text-[#0F172A]">
                          {meta.label}
                        </h2>
                      </div>

                      <p className="mt-1 text-[14px] leading-[1.5] text-[#475569]">
                        {meta.cardSummary}
                      </p>
                    </div>

                    <div className={`mt-2 flex items-center justify-end ${meta.actionTextClass}`}>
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

          {step === 3 && (
            <div>
              <h2 className="text-[20px] font-semibold leading-[1.25] text-[#0F172A]">
                Keterkaitan unsur STEM dalam proyek
              </h2>

              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {stemRows.map((item) => {
                  const style = PILLAR_CARD_STYLE[item.pillar] ?? PILLAR_CARD_STYLE.Mathematics;
                  return (
                    <div
                      key={item.pillar}
                      className={`flex flex-col rounded-xl border p-3.5 text-left ${style.borderClass}`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[15px] font-bold ${style.badgeClass}`}
                        >
                          {style.letter}
                        </span>
                        <h3 className="text-[16px] font-bold text-[#0F172A]">
                          {item.pillar}
                        </h3>
                      </div>
                      <p className="mt-2 text-[14px] font-semibold text-[#1E293B]">
                        {item.focus}
                      </p>
                      <p className="mt-1 text-[14px] leading-[1.45] text-[#475569]">
                        {item.detail}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <h2 className="text-[20px] font-semibold leading-[1.25] text-[#0F172A]">
                Produk kelompok sesuai gaya belajar
              </h2>

              <div className="mt-2.5 grid grid-cols-1 items-stretch gap-3 lg:grid-cols-3">
                {STEM_PROJECT_DATA.products.map((product) => {
                  const meta = STYLE_META[product.styleKey];
                  const Icon = meta.icon;
                  const isSelected = selectedStyle === product.styleKey;
                  const recommended = isStyleRecommended(product.styleKey);

                  return (
                    <div
                      key={product.styleKey}
                      className={`flex h-full flex-col rounded-xl border p-3.5 transition-colors ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50/40'
                          : 'border-slate-200 bg-slate-50'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1.5 text-[14px] font-semibold min-[1100px]:text-[13px] ${
                            isSelected ? 'text-blue-700' : meta.iconAccent
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5 shrink-0" />
                          <span>{product.styleLabel}</span>
                        </span>
                        {recommended && (
                          <span
                            className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[12px] font-semibold ${meta.recBadgeStyle}`}
                          >
                            <Star className="h-3 w-3 fill-current" />
                            <span>Direkomendasikan</span>
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1.5 text-[15.5px] font-semibold leading-[1.3] text-[#0F172A]">
                        {product.productTitle}
                      </h3>
                      <p className="mt-1 text-[14px] leading-[1.45] text-[#475569]">
                        {product.description}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-2.5 flex flex-col items-start justify-between gap-2.5 sm:flex-row sm:items-center">
                <p className="text-[13.5px] text-[#64748B]">
                  Kelompok dibentuk guru berdasarkan hasil tes gaya belajar.
                </p>

                <a
                  href={FORM_SUBMISSION_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-1.5 text-[14px] font-semibold text-white transition-colors hover:bg-blue-700 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:w-auto"
                >
                  <span>Kumpulkan hasil kelompok</span>
                  <ExternalLink className="h-4 w-4 shrink-0" />
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Bilah Kembali / Lanjut Konsisten di Semua Langkah */}
        <div className="mt-3.5 flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((prev) => (prev - 1) as 1 | 2 | 3 | 4)}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2 text-[14.5px] font-semibold text-[#0F172A] transition-colors hover:bg-slate-50 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Kembali</span>
            </button>
          ) : (
            <div aria-hidden="true" />
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((prev) => (prev + 1) as 1 | 2 | 3 | 4)}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2 text-[14.5px] font-semibold text-white transition-colors hover:bg-blue-700 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <span>Lanjut</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('refleksi')}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2 text-[14.5px] font-semibold text-white transition-colors hover:bg-blue-700 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <span>Lanjut ke refleksi</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </section>

      {/* Tampilan penuh (zoom): 7 tahapan aktivitas STEM sesuai gaya belajar kartu yang dipilih */}
      {expandedStyle &&
        expandedStyleMeta &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={zoomBackdropRef}
            role="dialog"
            aria-modal="true"
            aria-label={`Aktivitas STEM · ${expandedStyleMeta.label}`}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                closeExpandedStyle();
              }
            }}
            className="fixed inset-0 z-[100] overflow-y-auto bg-gradient-to-br from-[#F2F6FF] via-[#F9FBFE] to-[#FEF9F0]"
          >
            <ContentPageBackdrop />

            <div
              ref={zoomPanelRef}
              onClick={(e) => {
                if (e.target === e.currentTarget) {
                  closeExpandedStyle();
                }
              }}
              className="relative z-10 mx-auto flex min-h-full w-full max-w-6xl origin-center flex-col justify-center px-4 py-6 sm:px-6 lg:px-8"
            >
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className="text-[15.5px] font-semibold text-[#334155]">
                  Aktivitas STEM · {expandedStyleMeta.label}
                </span>

                <button
                  type="button"
                  onClick={closeExpandedStyle}
                  aria-label="Tutup kartu"
                  className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-300 bg-white text-[#0F172A] shadow-[0_4px_12px_rgba(15,23,42,0.1)] transition-colors hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <section className="rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-[0_4px_18px_rgba(15,23,42,0.06)] sm:p-5">
                <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,38fr)_minmax(0,62fr)] lg:gap-5">
                  <div
                    role="tablist"
                    aria-label="Daftar tujuh tahapan proyek"
                    className="relative flex flex-col gap-1.5"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-[22px] bottom-[22px] left-[22.5px] w-px bg-slate-200"
                    />
                    {STEM_PROJECT_DATA.stages.map((stage) => {
                      const isSelected = stage.step === activeStage.step;
                      return (
                        <button
                          key={stage.step}
                          type="button"
                          role="tab"
                          aria-selected={isSelected}
                          onClick={() => setSelectedStage(stage.step)}
                          className={`flex min-h-[44px] w-full items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-blue-600 min-[1100px]:h-[46px] min-[1100px]:py-0 ${
                            isSelected
                              ? 'border-blue-500 bg-blue-50 text-blue-900'
                              : 'border-slate-200 bg-white text-[#0F172A] hover:bg-slate-50'
                          }`}
                        >
                          <span
                            className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[12px] font-bold ${
                              isSelected
                                ? 'bg-blue-600 text-white'
                                : 'border border-slate-300 bg-slate-100 text-[#475569]'
                            }`}
                          >
                            {stage.step}
                          </span>
                          <span className="min-w-0 flex-1 text-[15px] font-semibold min-[1100px]:truncate">
                            {stage.title}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 lg:min-h-[360px]">
                    <div key={`${activeStage.step}-${expandedStyle}`} className="animate-tab-fade">
                      <p className="text-[14px] font-semibold text-[#64748B]">
                        Tahap {activeStage.step} dari {STEM_PROJECT_DATA.stages.length}
                      </p>
                      <h2 className="mt-0.5 text-[21px] font-bold leading-[1.25] text-[#0F172A]">
                        {activeStage.title}
                      </h2>

                      <div className="mt-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
                        <p className="text-[13.5px] font-bold text-blue-700">
                          Tugas matematika
                        </p>
                        <p className="mt-1 text-[15px] leading-[1.5] text-[#1E293B]">
                          {activeStage.mathTask}
                        </p>
                      </div>

                      <div
                        className={`mt-3 rounded-xl border px-4 py-3 ${expandedStyleMeta.activityCardStyle}`}
                      >
                        <p className={`text-[13.5px] font-bold ${expandedStyleMeta.activityLabelStyle}`}>
                          Kegiatan {expandedStyleMeta.label}
                        </p>
                        <p className="mt-1 text-[15px] leading-[1.5] text-[#1E293B]">
                          {activeStage.activities[expandedStyle]}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-200 pt-3">
                      <button
                        type="button"
                        disabled={activeStage.step <= 1}
                        onClick={() => setSelectedStage((prev) => Math.max(1, prev - 1))}
                        className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-[14px] font-semibold text-[#0F172A] transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus-visible:outline-2 focus-visible:outline-blue-600 sm:flex-initial min-[1100px]:min-h-[38px]"
                      >
                        <ArrowLeft className="h-4 w-4" />
                        <span>Tahap sebelumnya</span>
                      </button>

                      <button
                        type="button"
                        disabled={activeStage.step >= STEM_PROJECT_DATA.stages.length}
                        onClick={() =>
                          setSelectedStage((prev) =>
                            Math.min(STEM_PROJECT_DATA.stages.length, prev + 1)
                          )
                        }
                        className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-[14px] font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 focus:outline-none focus-visible:outline-2 focus-visible:outline-blue-600 sm:flex-initial min-[1100px]:min-h-[38px]"
                      >
                        <span>Tahap berikutnya</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
