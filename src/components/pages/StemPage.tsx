import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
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
import { StemStageIllustration } from '../stem/StemStageIllustration';

const FORM_SUBMISSION_URL = 'https://forms.gle/rTzE5rnHj6dEonPJ6';

interface StemPageProps {
  vakResult: VakResult | null;
  onNavigate: (page: PageId) => void;
}

const STYLE_ORDER: LearningStyle[] = ['visual', 'auditori', 'kinestetik'];

const STYLE_META: Record<
  LearningStyle,
  {
    label: string;
    icon: typeof Eye;
    iconAccent: string;
    recBadgeStyle: string;
    activityCardStyle: string;
    activityLabelStyle: string;
  }
> = {
  visual: {
    label: 'Visual',
    icon: Eye,
    iconAccent: 'text-blue-700',
    recBadgeStyle: 'bg-blue-100/80 text-blue-700',
    activityCardStyle: 'border-blue-200 bg-blue-50',
    activityLabelStyle: 'text-blue-700',
  },
  auditori: {
    label: 'Auditori',
    icon: Volume2,
    iconAccent: 'text-[#B45309]',
    recBadgeStyle: 'bg-[#FFF7ED] text-[#B45309]',
    activityCardStyle: 'border-amber-200 bg-[#FFF7ED]',
    activityLabelStyle: 'text-[#B45309]',
  },
  kinestetik: {
    label: 'Kinestetik',
    icon: Hand,
    iconAccent: 'text-[#047857]',
    recBadgeStyle: 'bg-[#ECFDF5] text-[#047857]',
    activityCardStyle: 'border-emerald-200 bg-[#ECFDF5]',
    activityLabelStyle: 'text-[#047857]',
  },
};

const STAGE_CARD_TONE: Record<
  number,
  {
    previewBgClass: string;
    badgeClass: string;
    actionTextClass: string;
    hoverBorderClass: string;
  }
> = {
  1: {
    previewBgClass: 'bg-blue-50/75 border-blue-100',
    badgeClass: 'bg-blue-100 text-blue-700',
    actionTextClass: 'text-blue-700',
    hoverBorderClass: 'hover:border-blue-300',
  },
  2: {
    previewBgClass: 'bg-[#FFF7ED] border-amber-100',
    badgeClass: 'bg-amber-100 text-[#B45309]',
    actionTextClass: 'text-[#B45309]',
    hoverBorderClass: 'hover:border-amber-300',
  },
  3: {
    previewBgClass: 'bg-blue-50/75 border-blue-100',
    badgeClass: 'bg-blue-100 text-blue-700',
    actionTextClass: 'text-blue-700',
    hoverBorderClass: 'hover:border-blue-300',
  },
  4: {
    previewBgClass: 'bg-orange-50/75 border-orange-100',
    badgeClass: 'bg-orange-100 text-orange-700',
    actionTextClass: 'text-orange-700',
    hoverBorderClass: 'hover:border-orange-300',
  },
  5: {
    previewBgClass: 'bg-[#ECFDF5] border-emerald-100',
    badgeClass: 'bg-emerald-100 text-[#047857]',
    actionTextClass: 'text-[#047857]',
    hoverBorderClass: 'hover:border-emerald-300',
  },
  6: {
    previewBgClass: 'bg-violet-50/75 border-violet-100',
    badgeClass: 'bg-violet-100 text-violet-700',
    actionTextClass: 'text-violet-700',
    hoverBorderClass: 'hover:border-violet-300',
  },
  7: {
    previewBgClass: 'bg-[#FFFBEB] border-amber-100',
    badgeClass: 'bg-amber-100 text-[#B45309]',
    actionTextClass: 'text-[#B45309]',
    hoverBorderClass: 'hover:border-amber-300',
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

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedStyle, setSelectedStyle] = useState<LearningStyle>(
    recommendedStyle ?? 'visual'
  );
  const [expandedStageStep, setExpandedStageStep] = useState<number | null>(null);
  const [imgError, setImgError] = useState(false);

  const stepScrollRef = useRef<HTMLDivElement | null>(null);
  const stepBtnRefs = useRef<Record<number, HTMLButtonElement | null>>({});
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
    const targetWidth = Math.min(1024, Math.max(320, window.innerWidth - 48));
    const scale = Math.max(0.32, Math.min(0.85, rect.width / targetWidth));

    originDeltaRef.current = {
      dx: Math.round(cardCx - vpCx),
      dy: Math.round(cardCy - vpCy),
      scale,
    };
  };

  const closeExpandedStage = useCallback(() => {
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
      setExpandedStageStep(null);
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
      setExpandedStageStep(null);
      isClosingRef.current = false;
      closeTimerRef.current = null;
    }, 310);
  }, [clearZoomTimers]);

  const openStageCard = (stageStep: number, cardEl: HTMLElement) => {
    clearZoomTimers();
    isClosingRef.current = false;
    captureCardOrigin(cardEl);
    shouldPlayEnterRef.current = true;
    setExpandedStageStep(stageStep);
  };

  useLayoutEffect(() => {
    if (expandedStageStep === null || !shouldPlayEnterRef.current) return;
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
  }, [expandedStageStep]);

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
    setExpandedStageStep(null);
  }, [step, clearZoomTimers]);

  useEffect(() => {
    scrollTabIntoRow(stepScrollRef.current, stepBtnRefs.current[step] ?? null);
  }, [step]);

  useEffect(() => {
    if (step >= 2) {
      scrollTabIntoRow(styleScrollRef.current, styleBtnRefs.current[selectedStyle] ?? null);
    }
  }, [step, selectedStyle]);

  useEffect(() => {
    if (expandedStageStep === null) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeExpandedStage();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [expandedStageStep, closeExpandedStage]);

  useEffect(() => {
    return () => {
      clearZoomTimers();
    };
  }, [clearZoomTimers]);

  const expandedStage =
    expandedStageStep !== null
      ? STEM_PROJECT_DATA.stages.find((s) => s.step === expandedStageStep) ?? null
      : null;

  const activeStyleMeta = STYLE_META[selectedStyle];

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

      <div ref={stepScrollRef} className="mb-2.5 max-w-full overflow-x-auto pb-0.5">
        <div
          role="tablist"
          aria-label="Tahapan aktivitas STEM"
          className="inline-flex flex-nowrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-1"
        >
          {[1, 2, 3, 4].map((num) => (
            <button
              key={num}
              ref={(el) => {
                stepBtnRefs.current[num] = el;
              }}
              type="button"
              role="tab"
              aria-selected={step === num}
              onClick={() => setStep(num as 1 | 2 | 3 | 4)}
              className={`min-h-[44px] whitespace-nowrap rounded-lg px-3.5 py-1.5 text-[15px] font-semibold transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-blue-600 min-[1100px]:min-h-[38px] ${
                step === num
                  ? 'bg-blue-600 text-white'
                  : 'bg-transparent text-[#475569] hover:bg-slate-50 hover:text-[#0F172A]'
              }`}
            >
              Langkah {num}
            </button>
          ))}
        </div>
      </div>

      {step >= 2 && (
        <div className="mb-3 flex flex-col items-start gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2.5">
          <span className="shrink-0 text-[15px] font-medium text-[#64748B]">
            Gaya belajar
          </span>
          <div ref={styleScrollRef} className="max-w-full overflow-x-auto pb-0.5">
            <div
              role="tablist"
              aria-label="Pilih gaya belajar kelompok"
              className="inline-flex flex-nowrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-1"
            >
              {STYLE_ORDER.map((styleKey) => {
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
                    className={`inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1 text-[15px] font-semibold transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-blue-600 min-[1100px]:min-h-[34px] ${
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
                        className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[15px] font-semibold min-[1100px]:text-[12px] ${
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

      <div className="flex flex-1 flex-col justify-between gap-3">
        {step === 2 ? (
          <div key={step} className="animate-tab-fade grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEM_PROJECT_DATA.stages.map((stage) => {
              const tone = STAGE_CARD_TONE[stage.step] ?? STAGE_CARD_TONE[1];
              return (
                <button
                  key={stage.step}
                  type="button"
                  onClick={(e) => openStageCard(stage.step, e.currentTarget)}
                  aria-label={`Buka Tahap ${stage.step}: ${stage.title}`}
                  className={`group flex h-full cursor-pointer flex-col justify-between rounded-2xl border border-slate-200 bg-white p-3.5 text-left shadow-[0_2px_8px_rgba(15,23,42,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(15,23,42,0.08)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${tone.hoverBorderClass}`}
                >
                  <div>
                    <div
                      className={`flex h-[132px] w-full items-center justify-center rounded-xl border px-2.5 py-2 ${tone.previewBgClass}`}
                    >
                      <StemStageIllustration step={stage.step} />
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                      <span
                        className={`inline-flex h-6 shrink-0 items-center rounded-md px-2 text-[12px] font-bold ${tone.badgeClass}`}
                      >
                        Tahap {stage.step}
                      </span>
                    </div>

                    <h2 className="mt-1.5 text-[16.5px] font-bold leading-[1.3] text-[#0F172A]">
                      {stage.title}
                    </h2>

                    <p className="mt-1 line-clamp-2 text-[13.5px] leading-[1.45] text-[#475569]">
                      {stage.mathTask}
                    </p>
                  </div>

                  <div className={`mt-2.5 flex items-center justify-end pt-0.5 ${tone.actionTextClass}`}>
                    <Maximize2
                      className="h-4 w-4 transition-transform duration-200 group-hover:scale-110 motion-reduce:transition-none"
                      aria-hidden="true"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <section className="rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-[0_1px_3px_rgba(15,23,42,0.06)] lg:min-h-[364px]">
            <div key={step} className="animate-tab-fade">
              {step === 1 && (
                <div className="grid grid-cols-1 items-center gap-5 lg:min-h-[332px] lg:grid-cols-[minmax(0,54fr)_minmax(0,46fr)] lg:gap-7">
                  <div className="flex min-w-0 flex-col justify-center text-left">
                    <h2 className="text-[20px] font-semibold leading-[1.25] text-[#0F172A]">
                      Masalah nyata di sekolah kita
                    </h2>
                    <p className="mt-3 text-[15px] leading-[1.55] text-[#475569] sm:text-[16px]">
                      {STEM_PROJECT_DATA.problemStatement}
                    </p>

                    <div className="mt-4">
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-blue-700 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                      >
                        <span>Lihat tahapan proyek</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex min-w-0 items-center justify-center rounded-xl bg-slate-50 p-3">
                    {!imgError ? (
                      <img
                        src={STEM_PROJECT_DATA.heroImage}
                        alt={STEM_PROJECT_DATA.heroImageAlt}
                        referrerPolicy="no-referrer"
                        onError={() => setImgError(true)}
                        className="max-h-[268px] w-full rounded-xl object-contain"
                      />
                    ) : (
                      <div className="flex min-h-[210px] flex-col items-center justify-center gap-2 p-4 text-center">
                        <Recycle className="h-10 w-10 text-emerald-600" />
                        <p className="text-[16px] font-semibold text-[#0F172A]">
                          Proyek pengelolaan sampah sekolah
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div>
                  <h2 className="text-[20px] font-semibold leading-[1.25] text-[#0F172A]">
                    Keterkaitan unsur STEM dalam proyek
                  </h2>

                  <div className="mt-3.5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                    {stemRows.map((item) => {
                      const style = PILLAR_CARD_STYLE[item.pillar] ?? PILLAR_CARD_STYLE.Mathematics;
                      return (
                        <div
                          key={item.pillar}
                          className={`flex flex-col rounded-xl border p-4 text-left ${style.borderClass}`}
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
                          <p className="mt-2.5 text-[14.5px] font-semibold text-[#1E293B]">
                            {item.focus}
                          </p>
                          <p className="mt-1 text-[14.5px] leading-[1.5] text-[#475569]">
                            {item.detail}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="flex flex-col justify-between lg:min-h-[332px]">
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
                                className={`inline-flex items-center gap-1.5 text-[15px] font-semibold min-[1100px]:text-[13px] ${
                                  isSelected ? 'text-blue-700' : meta.iconAccent
                                }`}
                              >
                                <Icon className="h-3.5 w-3.5 shrink-0" />
                                <span>{product.styleLabel}</span>
                              </span>
                              {recommended && (
                                <span
                                  className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[15px] font-semibold min-[1100px]:text-[11.5px] ${meta.recBadgeStyle}`}
                                >
                                  <Star className="h-3 w-3 fill-current" />
                                  <span>Direkomendasikan</span>
                                </span>
                              )}
                            </div>
                            <h3 className="mt-1.5 text-[16px] font-semibold leading-[1.3] text-[#0F172A]">
                              {product.productTitle}
                            </h3>
                            <p className="mt-1 text-[15px] leading-[1.45] text-[#475569] min-[1100px]:text-[14px]">
                              {product.description}
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    <p className="mt-2 text-[15px] text-[#64748B] min-[1100px]:text-[13px]">
                      Kelompok dibentuk guru berdasarkan hasil tes gaya belajar.
                    </p>
                  </div>

                  <div className="mt-2.5 border-t border-slate-200 pt-2.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <a
                        href={FORM_SUBMISSION_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-[15px] font-semibold text-white transition-colors hover:bg-blue-700 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:w-auto min-[1100px]:min-h-[40px] min-[1100px]:text-[14.5px]"
                      >
                        <span>Kumpulkan hasil kelompok</span>
                        <ExternalLink className="h-4 w-4 shrink-0" />
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {step > 1 && (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={() => setStep((prev) => (prev - 1) as 1 | 2 | 3 | 4)}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2 text-[15px] font-semibold text-[#0F172A] transition-colors hover:bg-slate-50 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:w-auto min-[1100px]:min-h-[42px]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Sebelumnya</span>
            </button>

            {step < 4 ? (
              <button
                type="button"
                onClick={() => setStep((prev) => (prev + 1) as 1 | 2 | 3 | 4)}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2 text-[15px] font-semibold text-white transition-colors hover:bg-blue-700 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:w-auto min-[1100px]:min-h-[42px]"
              >
                <span>Lanjut</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('refleksi')}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2 text-[15px] font-semibold text-white transition-colors hover:bg-blue-700 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:w-auto min-[1100px]:min-h-[42px]"
              >
                <span>Lanjut ke refleksi</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Tampilan penuh (zoom) kartu tahap STEM */}
      {expandedStage &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={zoomBackdropRef}
            role="dialog"
            aria-modal="true"
            aria-label={`Tahap ${expandedStage.step}: ${expandedStage.title}`}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                closeExpandedStage();
              }
            }}
            className="fixed inset-0 z-[100] overflow-y-auto bg-gradient-to-br from-[#F2F6FF] via-[#F9FBFE] to-[#FEF9F0]"
          >
            <ContentPageBackdrop />

            <div
              ref={zoomPanelRef}
              onClick={(e) => {
                if (e.target === e.currentTarget) {
                  closeExpandedStage();
                }
              }}
              className="relative z-10 mx-auto flex min-h-full w-full max-w-5xl origin-center flex-col justify-center px-4 py-6 sm:px-6 lg:px-8"
            >
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className="text-[15.5px] font-semibold text-[#334155]">
                  Tahap {expandedStage.step} dari {STEM_PROJECT_DATA.stages.length} ·{' '}
                  {expandedStage.title}
                </span>

                <button
                  type="button"
                  onClick={closeExpandedStage}
                  aria-label="Tutup kartu"
                  className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-300 bg-white text-[#0F172A] shadow-[0_4px_12px_rgba(15,23,42,0.1)] transition-colors hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <section className="rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-[0_4px_18px_rgba(15,23,42,0.06)] sm:p-6">
                <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
                  <div className="lg:col-span-5">
                    <div
                      className={`flex h-[200px] w-full items-center justify-center rounded-2xl border p-4 ${
                        (STAGE_CARD_TONE[expandedStage.step] ?? STAGE_CARD_TONE[1]).previewBgClass
                      }`}
                    >
                      <StemStageIllustration step={expandedStage.step} />
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 lg:col-span-7">
                    <div>
                      <span
                        className={`inline-flex items-center rounded-md px-2.5 py-1 text-[12.5px] font-bold ${
                          (STAGE_CARD_TONE[expandedStage.step] ?? STAGE_CARD_TONE[1]).badgeClass
                        }`}
                      >
                        Tahap {expandedStage.step}
                      </span>
                      <h2 className="mt-1.5 text-[22px] font-bold leading-[1.25] text-[#0F172A]">
                        {expandedStage.title}
                      </h2>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                      <p className="text-[13.5px] font-bold text-blue-700">Tugas matematika</p>
                      <p className="mt-1 text-[15.5px] leading-[1.5] text-[#1E293B]">
                        {expandedStage.mathTask}
                      </p>
                    </div>

                    <div
                      className={`rounded-xl border px-4 py-3 ${activeStyleMeta.activityCardStyle}`}
                    >
                      <p className={`text-[13.5px] font-bold ${activeStyleMeta.activityLabelStyle}`}>
                        Kegiatan {activeStyleMeta.label}
                      </p>
                      <p className="mt-1 text-[15.5px] leading-[1.5] text-[#1E293B]">
                        {expandedStage.activities[selectedStyle]}
                      </p>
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
