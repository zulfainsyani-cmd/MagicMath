import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Eye, Hand, Star, Volume2 } from 'lucide-react';
import {
  APPERCEPTION_DATA,
  MATRIX_SUBTOPICS,
  SUMMARY_BOX_DATA,
} from '../../data/matrixMaterialData';
import { LearningStyle, MatrixOpId, PageId, VakResult } from '../../types';
import { stopSpeaking } from '../../utils/speech';
import { MatrixBracket } from '../MatrixBracket';
import { AuditoriTab } from '../materi/AuditoriTab';
import { KinestetikTab } from '../materi/KinestetikTab';
import { VisualTab } from '../materi/VisualTab';

interface MaterialPageProps {
  vakResult: VakResult | null;
  onNavigate: (page: PageId) => void;
}

const DEFAULT_ORDER: LearningStyle[] = ['visual', 'auditori', 'kinestetik'];

const TAB_META: Record<
  LearningStyle,
  { label: string; icon: typeof Eye; iconAccent: string; recBadgeStyle: string }
> = {
  visual: {
    label: 'Visual',
    icon: Eye,
    iconAccent: 'text-blue-700',
    recBadgeStyle: 'bg-blue-100/80 text-blue-700',
  },
  auditori: {
    label: 'Auditori',
    icon: Volume2,
    iconAccent: 'text-[#B45309]',
    recBadgeStyle: 'bg-[#FFF7ED] text-[#B45309]',
  },
  kinestetik: {
    label: 'Kinestetik',
    icon: Hand,
    iconAccent: 'text-[#047857]',
    recBadgeStyle: 'bg-[#ECFDF5] text-[#047857]',
  },
};

const SUBTOPIC_TABS = [
  { step: 0, label: 'Pengantar' },
  { step: 1, label: 'Penjumlahan' },
  { step: 2, label: 'Pengurangan' },
  { step: 3, label: 'Perkalian skalar' },
  { step: 4, label: 'Perkalian matriks' },
  { step: 5, label: 'Rangkuman' },
];

const SUBSCRIPT_DIGITS = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉'];

function toSubscript(num: number): string {
  return String(num)
    .split('')
    .map((ch) => SUBSCRIPT_DIGITS[Number(ch)] ?? ch)
    .join('');
}

const INTRO_STEPS = [
  { id: 1 as const, label: 'Apersepsi' },
  { id: 2 as const, label: 'Mengingat kembali' },
  { id: 3 as const, label: 'Kaitan STEM' },
];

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
  const [introStep, setIntroStep] = useState<1 | 2 | 3>(1);
  const [revealedAnswers, setRevealedAnswers] = useState<Record<number, boolean>>({});
  const [activeTab, setActiveTab] = useState<LearningStyle>(orderedTabs[0]);
  const [selectedIntroCell, setSelectedIntroCell] = useState<{
    row: number;
    col: number;
  }>({ row: 0, col: 1 });

  const subtopicScrollRef = useRef<HTMLDivElement | null>(null);
  const subtopicBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const introScrollRef = useRef<HTMLDivElement | null>(null);
  const introBtnRefs = useRef<Record<number, HTMLButtonElement | null>>({});
  const styleScrollRef = useRef<HTMLDivElement | null>(null);
  const styleBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    setActiveTab(orderedTabs[0]);
  }, [orderedTabs]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    stopSpeaking();
  }, [stepIndex, introStep, activeTab]);

  useEffect(() => {
    scrollTabIntoRow(subtopicScrollRef.current, subtopicBtnRefs.current[stepIndex] ?? null);
  }, [stepIndex]);

  useEffect(() => {
    if (stepIndex === 0) {
      scrollTabIntoRow(introScrollRef.current, introBtnRefs.current[introStep] ?? null);
    }
  }, [stepIndex, introStep]);

  useEffect(() => {
    if (stepIndex >= 1 && stepIndex <= 4) {
      scrollTabIntoRow(styleScrollRef.current, styleBtnRefs.current[activeTab] ?? null);
    }
  }, [stepIndex, activeTab]);

  const toggleIntroAnswer = (questionId: number) => {
    setRevealedAnswers((prev) => ({ ...prev, [questionId]: !prev[questionId] }));
  };

  const activeSubtopic: MatrixOpId | null =
    stepIndex >= 1 && stepIndex <= 4
      ? MATRIX_SUBTOPICS[stepIndex - 1].id
      : null;

  const activeIntroVal =
    APPERCEPTION_DATA.sampleMatrix[selectedIntroCell.row][selectedIntroCell.col];
  const activeIntroRowName =
    APPERCEPTION_DATA.sampleRowLabels[selectedIntroCell.row];
  const activeIntroColName =
    APPERCEPTION_DATA.sampleColLabels[selectedIntroCell.col];

  const nextTabLabel =
    stepIndex < TOTAL_STEPS - 1 ? SUBTOPIC_TABS[stepIndex + 1].label : 'Latihan';

  return (
    <div className="flex w-full flex-1 flex-col justify-start text-left">
      {/* Header tanpa label oranye dan tanpa deskripsi */}
      <header className="mb-3 text-left">
        <h1 className="text-[28px] font-bold leading-[1.2] tracking-tight text-[#0F172A] sm:text-[32px]">
          Materi operasi hitung matriks
        </h1>
      </header>

      {/* Navigasi sub materi satu baris rata kiri, tab aktif berwarna biru */}
      <div ref={subtopicScrollRef} className="mb-3 max-w-full overflow-x-auto pb-0.5">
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

      {/* Konten sub materi dengan tinggi minimum seragam agar posisi tombol bawah tetap */}
      <div className="flex flex-1 flex-col justify-between gap-3.5">
        <div className="flex flex-1 flex-col justify-start md:min-h-[436px]">
          {stepIndex === 0 && (
            <div className="flex flex-1 flex-col justify-start space-y-3 md:min-h-[436px]">
              {/* Kontrol 3 langkah ringkas sebagai pengganti pemilih gaya belajar */}
              <div ref={introScrollRef} className="max-w-full overflow-x-auto pb-0.5">
                <div
                  role="tablist"
                  aria-label="Langkah sub materi Pengantar"
                  className="inline-flex flex-nowrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-1"
                >
                  {INTRO_STEPS.map((item) => {
                    const isActive = introStep === item.id;
                    return (
                      <button
                        key={item.id}
                        ref={(el) => {
                          introBtnRefs.current[item.id] = el;
                        }}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setIntroStep(item.id)}
                        className={`inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg px-3 py-1 text-[15px] font-semibold transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-blue-600 min-[1100px]:min-h-[34px] ${
                          isActive
                            ? 'bg-blue-600 text-white'
                            : 'bg-transparent text-[#475569] hover:bg-slate-50 hover:text-[#0F172A]'
                        }`}
                      >
                        <span
                          className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[12px] font-bold ${
                            isActive
                              ? 'bg-white/20 text-white'
                              : 'bg-slate-100 text-[#475569]'
                          }`}
                        >
                          {item.id}
                        </span>
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Kartu utama dengan tinggi seragam pada ketiga langkah */}
              <section className="flex flex-col justify-start rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-[0_1px_3px_rgba(15,23,42,0.06)] lg:h-[382px] lg:p-4 sm:p-5">
                {introStep === 1 && (
                  <div className="animate-tab-fade flex flex-1 flex-col justify-start">
                    <h2 className="text-[20px] font-semibold leading-[1.25] text-[#0F172A]">
                      {APPERCEPTION_DATA.step1.title}
                    </h2>

                    <div className="mt-2.5 grid flex-1 grid-cols-1 items-start gap-4 lg:grid-cols-12 lg:gap-5">
                      <div className="flex flex-col gap-3 lg:col-span-6">
                        <p className="text-[15px] leading-[1.55] text-[#475569]">
                          {APPERCEPTION_DATA.step1.story}
                        </p>

                        <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3">
                          <h3 className="mb-2 text-[15px] font-semibold text-[#0F172A]">
                            {APPERCEPTION_DATA.step1.tableTitle}
                          </h3>
                          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
                            <table className="w-full border-collapse text-left text-[15px]">
                              <thead className="bg-slate-50 text-[#334155]">
                                <tr className="border-b border-slate-200">
                                  <th className="px-3 py-1.5 font-semibold">Hari</th>
                                  {APPERCEPTION_DATA.sampleColLabels.map((colLabel) => (
                                    <th
                                      key={colLabel}
                                      className="px-3 py-1.5 text-center font-semibold"
                                    >
                                      {colLabel}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-200 text-[#0F172A]">
                                {APPERCEPTION_DATA.sampleMatrix.map((rowVals, rIdx) => (
                                  <tr key={APPERCEPTION_DATA.sampleRowLabels[rIdx]}>
                                    <td className="whitespace-nowrap px-3 py-1.5 font-semibold text-[#334155]">
                                      {APPERCEPTION_DATA.sampleRowLabels[rIdx]}
                                    </td>
                                    {rowVals.map((val, cIdx) => (
                                      <td
                                        key={`${rIdx}-${cIdx}`}
                                        className="tabular-nums px-3 py-1.5 text-center font-medium"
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

                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 lg:col-span-6 lg:max-h-[314px] lg:overflow-y-auto">
                        <h3 className="text-[16px] font-semibold text-[#0F172A]">
                          Pikirkan dulu
                        </h3>

                        <div className="mt-2 space-y-2">
                          {APPERCEPTION_DATA.step1.questions.map((item) => {
                            const isOpen = Boolean(revealedAnswers[item.id]);
                            return (
                              <div
                                key={item.id}
                                className="rounded-xl border border-slate-200 bg-white p-2.5"
                              >
                                <p className="text-[15px] font-medium leading-[1.4] text-[#1E293B]">
                                  {item.id}. {item.question}
                                </p>

                                <div className="mt-1.5">
                                  <button
                                    type="button"
                                    onClick={() => toggleIntroAnswer(item.id)}
                                    className="inline-flex min-h-[44px] items-center rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-[15px] font-semibold text-blue-700 transition-colors hover:bg-blue-100 focus:outline-none focus-visible:outline-2 focus-visible:outline-blue-600 min-[1100px]:min-h-[28px] min-[1100px]:px-2.5 min-[1100px]:py-0.5"
                                  >
                                    {isOpen ? 'Sembunyikan jawaban' : 'Tampilkan jawaban'}
                                  </button>
                                </div>

                                {isOpen && (
                                  <p className="mt-1.5 border-t border-slate-100 pt-1.5 text-[15px] leading-[1.4] text-[#047857]">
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

                {introStep === 2 && (
                  <div className="animate-tab-fade flex flex-1 flex-col justify-start">
                    <h2 className="text-[20px] font-semibold leading-[1.25] text-[#0F172A]">
                      {APPERCEPTION_DATA.step2.title}
                    </h2>

                    <div className="mt-3 grid flex-1 grid-cols-1 items-center gap-5 lg:grid-cols-12">
                      <ul className="space-y-3.5 lg:col-span-6">
                        {APPERCEPTION_DATA.step2.bullets.map((bullet) => (
                          <li
                            key={bullet.label}
                            className="text-[16px] leading-[1.5] text-[#1E293B]"
                          >
                            <span className="font-bold text-blue-700">
                              {bullet.label}{' '}
                            </span>
                            <span>{bullet.text}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-slate-50 p-3.5 sm:p-4 lg:col-span-6">
                        <p className="mb-2.5 text-[15px] font-semibold text-[#0F172A]">
                          {APPERCEPTION_DATA.step2.matrixTitle}
                        </p>
                        <div className="w-full overflow-x-auto pb-1">
                          <div className="mx-auto w-fit">
                            <MatrixBracket
                              data={APPERCEPTION_DATA.sampleMatrix}
                              rowLabels={APPERCEPTION_DATA.sampleRowLabels}
                              colLabels={APPERCEPTION_DATA.sampleColLabels}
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
                      </div>
                    </div>
                  </div>
                )}

                {introStep === 3 && (
                  <div className="animate-tab-fade flex flex-1 flex-col justify-between">
                    <div>
                      <h2 className="text-[20px] font-semibold leading-[1.25] text-[#0F172A]">
                        {APPERCEPTION_DATA.step3.title}
                      </h2>
                      <p className="mt-1.5 text-[15px] leading-[1.5] text-[#475569]">
                        {APPERCEPTION_DATA.step3.intro}
                      </p>

                      <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {APPERCEPTION_DATA.step3.pillars.map((pillar) => (
                          <div
                            key={pillar.name}
                            className="flex flex-col rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-left"
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[15px] font-bold ${pillar.badgeClass}`}
                              >
                                {pillar.letter}
                              </span>
                              <h3 className="text-[15px] font-semibold text-[#0F172A]">
                                {pillar.name}
                              </h3>
                            </div>
                            <p className="mt-2 text-[15px] leading-[1.5] text-[#475569]">
                              {pillar.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-3 pt-1">
                      <button
                        type="button"
                        onClick={() => onNavigate('stem')}
                        className="inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold text-blue-700 hover:underline focus:outline-none focus-visible:outline-2 focus-visible:outline-blue-600 min-[1100px]:min-h-0"
                      >
                        <span>Lihat Aktivitas STEM</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}
              </section>
            </div>
          )}

          {activeSubtopic && (
            <div className="flex flex-1 flex-col justify-start space-y-3 md:min-h-[436px]">
              <div className="flex flex-col items-start gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
                <span className="shrink-0 text-[15px] font-medium text-[#64748B]">
                  Gaya belajar
                </span>
                <div ref={styleScrollRef} className="max-w-full overflow-x-auto pb-0.5">
                  <div
                    role="tablist"
                    aria-label="Pilih gaya belajar materi"
                    className="inline-flex flex-nowrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-1"
                  >
                    {orderedTabs.map((styleKey) => {
                      const meta = TAB_META[styleKey];
                      const Icon = meta.icon;
                      const isActive = activeTab === styleKey;
                      const isRecommended =
                        Boolean(vakResult?.completed) &&
                        vakResult?.dominantStyles.includes(styleKey);

                      return (
                        <button
                          key={styleKey}
                          ref={(el) => {
                            styleBtnRefs.current[styleKey] = el;
                          }}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          onClick={() => setActiveTab(styleKey)}
                          className={`inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg border px-3 py-1 text-[15px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 min-[1100px]:min-h-[36px] ${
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
                          {isRecommended && (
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

              <div className="flex-1">
                {activeTab === 'visual' && <VisualTab activeSubtopic={activeSubtopic} />}
                {activeTab === 'auditori' && <AuditoriTab activeSubtopic={activeSubtopic} />}
                {activeTab === 'kinestetik' && <KinestetikTab activeSubtopic={activeSubtopic} />}
              </div>
            </div>
          )}

          {stepIndex === 5 && (
            <section className="flex flex-1 flex-col justify-center rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-[0_1px_3px_rgba(15,23,42,0.06)] sm:p-6 md:min-h-[436px]">
              <h2 className="text-[22px] font-semibold leading-[1.25] text-[#0F172A] sm:text-[24px]">
                {SUMMARY_BOX_DATA.title}
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                {SUMMARY_BOX_DATA.items.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                  >
                    <h3 className="text-[18px] font-semibold leading-[1.3] text-blue-700">
                      {item.label}
                    </h3>
                    <p className="mt-2 max-w-[65ch] text-[16px] leading-[1.6] text-[#1E293B]">
                      {item.rule}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Tombol bawah tetap di posisi yang sama */}
        <div className="flex flex-col gap-2.5 pb-1 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
          <button
            type="button"
            onClick={() => {
              if (stepIndex === 0) {
                setIntroStep((prev) => Math.max(1, prev - 1) as 1 | 2 | 3);
              } else {
                setStepIndex((prev) => Math.max(0, prev - 1));
              }
            }}
            disabled={stepIndex === 0 && introStep === 1}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-2.5 text-[15px] font-semibold text-[#0F172A] transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-blue-600 sm:w-auto"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Sebelumnya</span>
          </button>

          {stepIndex === 0 ? (
            introStep < 3 ? (
              <button
                type="button"
                onClick={() =>
                  setIntroStep((prev) => Math.min(3, prev + 1) as 1 | 2 | 3)
                }
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 sm:w-auto"
              >
                <span>Lanjut</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setStepIndex(1)}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 sm:w-auto"
              >
                <span>Lanjut ke Penjumlahan</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )
          ) : stepIndex < TOTAL_STEPS - 1 ? (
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
    </div>
  );
}
