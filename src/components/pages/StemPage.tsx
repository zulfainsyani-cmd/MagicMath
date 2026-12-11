import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Eye,
  Hand,
  Recycle,
  Star,
  Volume2,
} from 'lucide-react';
import { STEM_PROJECT_DATA } from '../../data/stemAndMetaData';
import { LearningStyle, PageId, VakResult } from '../../types';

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

function scrollTabIntoRow(
  container: HTMLDivElement | null,
  tabEl: HTMLButtonElement | null
) {
  if (!container || !tabEl) return;
  const targetLeft =
    tabEl.offsetLeft - Math.max(0, (container.clientWidth - tabEl.clientWidth) / 2);
  container.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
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
  const [selectedStage, setSelectedStage] = useState<number>(1);
  const [imgError, setImgError] = useState(false);

  const stepScrollRef = useRef<HTMLDivElement | null>(null);
  const stepBtnRefs = useRef<Record<number, HTMLButtonElement | null>>({});
  const styleScrollRef = useRef<HTMLDivElement | null>(null);
  const styleBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    if (recommendedStyle) {
      setSelectedStyle(recommendedStyle);
    }
  }, [recommendedStyle]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [step]);

  useEffect(() => {
    scrollTabIntoRow(stepScrollRef.current, stepBtnRefs.current[step] ?? null);
  }, [step]);

  useEffect(() => {
    if (step >= 2) {
      scrollTabIntoRow(styleScrollRef.current, styleBtnRefs.current[selectedStyle] ?? null);
    }
  }, [step, selectedStyle]);

  const activeStage =
    STEM_PROJECT_DATA.stages.find((s) => s.step === selectedStage) ??
    STEM_PROJECT_DATA.stages[0];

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
        <div className="mb-2.5 flex flex-col items-start gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2.5">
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

            {step === 2 && (
              <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,38fr)_minmax(0,62fr)] lg:gap-5">
                <div
                  role="tablist"
                  aria-label="Daftar tujuh tahapan proyek"
                  className="relative flex flex-col gap-1"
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
                        className={`flex min-h-[44px] w-full items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-blue-600 min-[1100px]:h-[44px] min-[1100px]:py-0 ${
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

                <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4 lg:h-[332px]">
                  <div key={`${activeStage.step}-${selectedStyle}`} className="animate-tab-fade">
                    <p className="text-[15px] font-semibold text-[#64748B] min-[1100px]:text-[13px]">
                      Tahap {activeStage.step} dari {STEM_PROJECT_DATA.stages.length}
                    </p>
                    <h2 className="mt-0.5 text-[20px] font-bold leading-[1.25] text-[#0F172A]">
                      {activeStage.title}
                    </h2>

                    <div className="mt-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5">
                      <p className="text-[15px] font-bold text-blue-700 min-[1100px]:text-[13px]">
                        Tugas matematika
                      </p>
                      <p className="mt-0.5 text-[15px] leading-[1.45] text-[#1E293B] min-[1100px]:text-[14.5px]">
                        {activeStage.mathTask}
                      </p>
                    </div>

                    <div
                      className={`mt-2 rounded-xl border px-3.5 py-2.5 ${activeStyleMeta.activityCardStyle}`}
                    >
                      <p className={`text-[15px] font-bold min-[1100px]:text-[13px] ${activeStyleMeta.activityLabelStyle}`}>
                        Kegiatan {activeStyleMeta.label}
                      </p>
                      <p className="mt-0.5 text-[15px] leading-[1.45] text-[#1E293B] min-[1100px]:text-[14.5px]">
                        {activeStage.activities[selectedStyle]}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-200 pt-2.5">
                    <button
                      type="button"
                      disabled={activeStage.step <= 1}
                      onClick={() => setSelectedStage((prev) => Math.max(1, prev - 1))}
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1 text-[15px] font-semibold text-[#0F172A] transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus-visible:outline-2 focus-visible:outline-blue-600 sm:flex-initial min-[1100px]:min-h-[34px] min-[1100px]:text-[13.5px]"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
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
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1 text-[15px] font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 focus:outline-none focus-visible:outline-2 focus-visible:outline-blue-600 sm:flex-initial min-[1100px]:min-h-[34px] min-[1100px]:text-[13.5px]"
                    >
                      <span>Tahap berikutnya</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <h2 className="text-[20px] font-semibold leading-[1.25] text-[#0F172A]">
                  Keterkaitan unsur STEM dalam proyek
                </h2>
                <div className="mt-3 w-full overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full min-w-[640px] table-fixed border-collapse text-left">
                    <colgroup>
                      <col style={{ width: '18%' }} />
                      <col style={{ width: '30%' }} />
                      <col style={{ width: '52%' }} />
                    </colgroup>
                    <thead className="bg-slate-50 text-[15px] font-semibold text-[#475569] min-[1100px]:text-[14px]">
                      <tr className="border-b border-slate-200">
                        <th className="px-4 py-2.5">Unsur STEM</th>
                        <th className="px-4 py-2.5">Fokus kegiatan</th>
                        <th className="px-4 py-2.5">Penjelasan penerapan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-[15px]">
                      {stemRows.map((item) => (
                        <tr key={item.pillar}>
                          <td className="whitespace-nowrap px-4 py-2.5 align-top font-semibold text-blue-700">
                            {item.pillar}
                          </td>
                          <td className="px-4 py-2.5 align-top font-semibold text-[#0F172A]">
                            {item.focus}
                          </td>
                          <td className="px-4 py-2.5 align-top leading-[1.5] text-[#475569]">
                            {item.detail}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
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
    </div>
  );
}
