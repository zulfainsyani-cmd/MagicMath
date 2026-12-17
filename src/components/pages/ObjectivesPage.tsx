import { CSSProperties, ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, RotateCw } from 'lucide-react';
import { OBJECTIVES_CONTENT } from '../../data/navigationData';
import { PageId } from '../../types';

interface ObjectivesPageProps {
  onNavigate: (page: PageId) => void;
}

type ObjectivesTabId = 'cp' | 'tp';
type MatrixOpId = 'penjumlahan' | 'pengurangan' | 'skalar' | 'perkalian';

const OBJECTIVES_TABS: { id: ObjectivesTabId; label: string }[] = [
  { id: 'cp', label: 'Capaian (CP)' },
  { id: 'tp', label: 'Tujuan (TP)' },
];

function OperationIllustration({ id }: { id: MatrixOpId }): ReactNode {
  if (id === 'penjumlahan') {
    return (
      <svg
        viewBox="0 0 180 76"
        className="h-[68px] w-full max-w-[172px]"
        aria-hidden="true"
      >
        {/* Matriks kiri */}
        <path d="M18 12 H11 V64 H18" fill="none" stroke="#2563EB" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M58 12 H65 V64 H58" fill="none" stroke="#2563EB" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="20" y="18" width="16" height="16" rx="4" fill="#DBEAFE" stroke="#60A5FA" strokeWidth="1.2" />
        <rect x="40" y="18" width="16" height="16" rx="4" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="1.2" />
        <rect x="20" y="42" width="16" height="16" rx="4" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="1.2" />
        <rect x="40" y="42" width="16" height="16" rx="4" fill="#DBEAFE" stroke="#60A5FA" strokeWidth="1.2" />
        <text x="28" y="30" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1D4ED8">2</text>
        <text x="48" y="30" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E40AF">1</text>
        <text x="28" y="54" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E40AF">3</text>
        <text x="48" y="54" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1D4ED8">4</text>

        {/* Tanda tambah */}
        <circle cx="90" cy="38" r="12" fill="#2563EB" />
        <path d="M85 38 H95 M90 33 V43" stroke="#FFFFFF" strokeWidth="2.3" strokeLinecap="round" />

        {/* Matriks kanan */}
        <path d="M122 12 H115 V64 H122" fill="none" stroke="#2563EB" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M162 12 H169 V64 H162" fill="none" stroke="#2563EB" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="124" y="18" width="16" height="16" rx="4" fill="#DBEAFE" stroke="#60A5FA" strokeWidth="1.2" />
        <rect x="144" y="18" width="16" height="16" rx="4" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="1.2" />
        <rect x="124" y="42" width="16" height="16" rx="4" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="1.2" />
        <rect x="144" y="42" width="16" height="16" rx="4" fill="#DBEAFE" stroke="#60A5FA" strokeWidth="1.2" />
        <text x="132" y="30" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1D4ED8">1</text>
        <text x="152" y="30" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E40AF">5</text>
        <text x="132" y="54" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E40AF">2</text>
        <text x="152" y="54" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1D4ED8">1</text>
      </svg>
    );
  }

  if (id === 'pengurangan') {
    return (
      <svg
        viewBox="0 0 180 76"
        className="h-[68px] w-full max-w-[172px]"
        aria-hidden="true"
      >
        {/* Matriks kiri */}
        <path d="M18 12 H11 V64 H18" fill="none" stroke="#EA580C" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M58 12 H65 V64 H58" fill="none" stroke="#EA580C" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="20" y="18" width="16" height="16" rx="4" fill="#FFEDD5" stroke="#FB923C" strokeWidth="1.2" />
        <rect x="40" y="18" width="16" height="16" rx="4" fill="#FFF7ED" stroke="#FDBA74" strokeWidth="1.2" />
        <rect x="20" y="42" width="16" height="16" rx="4" fill="#FFF7ED" stroke="#FDBA74" strokeWidth="1.2" />
        <rect x="40" y="42" width="16" height="16" rx="4" fill="#FFEDD5" stroke="#FB923C" strokeWidth="1.2" />
        <text x="28" y="30" textAnchor="middle" fontSize="10" fontWeight="700" fill="#C2410C">6</text>
        <text x="48" y="30" textAnchor="middle" fontSize="10" fontWeight="700" fill="#9A3412">4</text>
        <text x="28" y="54" textAnchor="middle" fontSize="10" fontWeight="700" fill="#9A3412">5</text>
        <text x="48" y="54" textAnchor="middle" fontSize="10" fontWeight="700" fill="#C2410C">3</text>

        {/* Tanda kurang */}
        <circle cx="90" cy="38" r="12" fill="#EA580C" />
        <path d="M84.5 38 H95.5" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />

        {/* Matriks kanan */}
        <path d="M122 12 H115 V64 H122" fill="none" stroke="#EA580C" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M162 12 H169 V64 H162" fill="none" stroke="#EA580C" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="124" y="18" width="16" height="16" rx="4" fill="#FFEDD5" stroke="#FB923C" strokeWidth="1.2" />
        <rect x="144" y="18" width="16" height="16" rx="4" fill="#FFF7ED" stroke="#FDBA74" strokeWidth="1.2" />
        <rect x="124" y="42" width="16" height="16" rx="4" fill="#FFF7ED" stroke="#FDBA74" strokeWidth="1.2" />
        <rect x="144" y="42" width="16" height="16" rx="4" fill="#FFEDD5" stroke="#FB923C" strokeWidth="1.2" />
        <text x="132" y="30" textAnchor="middle" fontSize="10" fontWeight="700" fill="#C2410C">2</text>
        <text x="152" y="30" textAnchor="middle" fontSize="10" fontWeight="700" fill="#9A3412">1</text>
        <text x="132" y="54" textAnchor="middle" fontSize="10" fontWeight="700" fill="#9A3412">3</text>
        <text x="152" y="54" textAnchor="middle" fontSize="10" fontWeight="700" fill="#C2410C">2</text>
      </svg>
    );
  }

  if (id === 'skalar') {
    return (
      <svg
        viewBox="0 0 180 76"
        className="h-[68px] w-full max-w-[172px]"
        aria-hidden="true"
      >
        {/* Skalar k */}
        <rect x="18" y="24" width="28" height="28" rx="8" fill="#059669" />
        <text x="32" y="43" textAnchor="middle" fontSize="13" fontWeight="800" fill="#FFFFFF">k</text>

        {/* Panah distribusi ke semua elemen */}
        <path d="M48 34 C64 26, 70 24, 82 26" fill="none" stroke="#10B981" strokeWidth="1.8" strokeDasharray="3 2" />
        <path d="M48 42 C64 50, 70 52, 82 50" fill="none" stroke="#10B981" strokeWidth="1.8" strokeDasharray="3 2" />
        <circle cx="66" cy="38" r="8" fill="#ECFDF5" stroke="#34D399" strokeWidth="1.4" />
        <text x="66" y="42" textAnchor="middle" fontSize="11" fontWeight="800" fill="#047857">×</text>

        {/* Matriks target */}
        <path d="M96 12 H88 V64 H96" fill="none" stroke="#059669" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M150 12 H158 V64 H150" fill="none" stroke="#059669" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="98" y="18" width="22" height="16" rx="4" fill="#D1FAE5" stroke="#34D399" strokeWidth="1.2" />
        <rect x="125" y="18" width="22" height="16" rx="4" fill="#D1FAE5" stroke="#34D399" strokeWidth="1.2" />
        <rect x="98" y="42" width="22" height="16" rx="4" fill="#D1FAE5" stroke="#34D399" strokeWidth="1.2" />
        <rect x="125" y="42" width="22" height="16" rx="4" fill="#D1FAE5" stroke="#34D399" strokeWidth="1.2" />
        <text x="109" y="30" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#065F46">ka</text>
        <text x="136" y="30" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#065F46">kb</text>
        <text x="109" y="54" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#065F46">kc</text>
        <text x="136" y="54" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#065F46">kd</text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 180 76"
      className="h-[68px] w-full max-w-[172px]"
      aria-hidden="true"
    >
      {/* Matriks A dengan sorotan BARIS */}
      <path d="M18 12 H11 V64 H18" fill="none" stroke="#7C3AED" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M58 12 H65 V64 H58" fill="none" stroke="#7C3AED" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="18" y="16" width="40" height="20" rx="5" fill="#7C3AED" />
      <text x="29" y="30" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">a</text>
      <text x="47" y="30" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">b</text>
      <rect x="20" y="42" width="16" height="16" rx="4" fill="#F5F3FF" stroke="#DDD6FE" strokeWidth="1.2" />
      <rect x="40" y="42" width="16" height="16" rx="4" fill="#F5F3FF" stroke="#DDD6FE" strokeWidth="1.2" />
      <text x="28" y="54" textAnchor="middle" fontSize="10" fontWeight="700" fill="#6D28D9">c</text>
      <text x="48" y="54" textAnchor="middle" fontSize="10" fontWeight="700" fill="#6D28D9">d</text>

      {/* Tanda kali */}
      <circle cx="90" cy="38" r="12" fill="#EDE9FE" stroke="#8B5CF6" strokeWidth="1.5" />
      <path d="M85.5 33.5 L94.5 42.5 M94.5 33.5 L85.5 42.5" stroke="#6D28D9" strokeWidth="2.2" strokeLinecap="round" />

      {/* Matriks B dengan sorotan KOLOM */}
      <path d="M122 12 H115 V64 H122" fill="none" stroke="#7C3AED" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M162 12 H169 V64 H162" fill="none" stroke="#7C3AED" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="122" y="16" width="20" height="44" rx="5" fill="#7C3AED" />
      <text x="132" y="30" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">p</text>
      <text x="132" y="54" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">r</text>
      <rect x="145" y="18" width="16" height="16" rx="4" fill="#F5F3FF" stroke="#DDD6FE" strokeWidth="1.2" />
      <rect x="145" y="42" width="16" height="16" rx="4" fill="#F5F3FF" stroke="#DDD6FE" strokeWidth="1.2" />
      <text x="153" y="30" textAnchor="middle" fontSize="10" fontWeight="700" fill="#6D28D9">q</text>
      <text x="153" y="54" textAnchor="middle" fontSize="10" fontWeight="700" fill="#6D28D9">s</text>
    </svg>
  );
}

const MATRIX_OPERATIONS: {
  id: MatrixOpId;
  symbol: string;
  title: string;
  description: string;
  note: string;
  frontCardClass: string;
  frontVisualBgClass: string;
  backCardClass: string;
  iconBoxClass: string;
  symbolSizeClass: string;
  cueTextClass: string;
}[] = [
  {
    id: 'penjumlahan',
    symbol: '+',
    title: 'Penjumlahan',
    description: 'Menjumlahkan dua matriks.',
    note: 'Elemen seletak dijumlahkan (ordo sama).',
    frontCardClass: 'border-blue-200 bg-gradient-to-b from-blue-50/85 to-white hover:border-blue-400',
    frontVisualBgClass: 'bg-white border-blue-100',
    backCardClass: 'border-blue-300 bg-blue-50/75',
    iconBoxClass: 'border-blue-200 bg-white text-blue-700',
    symbolSizeClass: 'text-[20px]',
    cueTextClass: 'text-blue-700',
  },
  {
    id: 'pengurangan',
    symbol: '−',
    title: 'Pengurangan',
    description: 'Mengurangkan dua matriks.',
    note: 'Elemen seletak dikurangkan (ordo sama).',
    frontCardClass: 'border-orange-200 bg-gradient-to-b from-orange-50/85 to-white hover:border-orange-400',
    frontVisualBgClass: 'bg-white border-orange-100',
    backCardClass: 'border-orange-300 bg-orange-50/75',
    iconBoxClass: 'border-orange-200 bg-white text-orange-700',
    symbolSizeClass: 'text-[20px]',
    cueTextClass: 'text-orange-700',
  },
  {
    id: 'skalar',
    symbol: 'k×',
    title: 'Perkalian skalar',
    description: 'Mengalikan matriks dengan bilangan.',
    note: 'Semua elemen matriks dikali skalar k.',
    frontCardClass: 'border-emerald-200 bg-gradient-to-b from-emerald-50/85 to-white hover:border-emerald-400',
    frontVisualBgClass: 'bg-white border-emerald-100',
    backCardClass: 'border-emerald-300 bg-emerald-50/75',
    iconBoxClass: 'border-emerald-200 bg-white text-emerald-700',
    symbolSizeClass: 'text-[17px]',
    cueTextClass: 'text-emerald-700',
  },
  {
    id: 'perkalian',
    symbol: 'A×B',
    title: 'Perkalian matriks',
    description: 'Mengalikan dua matriks.',
    note: 'Baris kali kolom (kolom A = baris B).',
    frontCardClass: 'border-violet-200 bg-gradient-to-b from-violet-50/85 to-white hover:border-violet-400',
    frontVisualBgClass: 'bg-white border-violet-100',
    backCardClass: 'border-violet-300 bg-violet-50/75',
    iconBoxClass: 'border-violet-200 bg-white text-violet-700',
    symbolSizeClass: 'text-[15px]',
    cueTextClass: 'text-violet-700',
  },
];

export function ObjectivesPage({ onNavigate }: ObjectivesPageProps) {
  const [activeTab, setActiveTab] = useState<ObjectivesTabId>('cp');
  const [flippedCards, setFlippedCards] = useState<Record<MatrixOpId, boolean>>({
    penjumlahan: false,
    pengurangan: false,
    skalar: false,
    perkalian: false,
  });
  const [minInnerHeight, setMinInnerHeight] = useState<number>(248);
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [activeTab]);

  useLayoutEffect(() => {
    const el = panelRef.current;
    if (!el) return;

    const measure = () => {
      if (window.innerWidth < 768) return;
      const h = Math.ceil(el.getBoundingClientRect().height);
      if (h > 0) {
        setMinInnerHeight((prev) => Math.max(prev, h));
      }
    };

    measure();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(measure);
      observer.observe(el);
      return () => observer.disconnect();
    }
  }, [activeTab]);

  const panelHeightStyle = {
    '--objectives-inner-min-h': `${minInnerHeight}px`,
  } as CSSProperties;

  const toggleCard = (id: MatrixOpId) => {
    setFlippedCards((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <div className="flex w-full flex-1 flex-col justify-start text-left">
      {/* Header tanpa label oranye, tetap di posisi atas yang sama */}
      <header className="mb-3 text-left">
        <h1 className="text-[28px] font-bold leading-[1.2] tracking-tight text-[#0F172A] sm:text-[32px]">
          {OBJECTIVES_CONTENT.heading}
        </h1>
      </header>

      {/* Dua tab rata kiri dengan ukuran tetap seperti pada halaman Petunjuk */}
      <div
        role="tablist"
        aria-label="Bagian tujuan pembelajaran"
        className="mb-3 grid w-full max-w-[374px] grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-white p-1"
      >
        {OBJECTIVES_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`flex min-h-[44px] w-full items-center justify-center whitespace-nowrap rounded-lg px-3 text-[15px] font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-blue-600 min-[1100px]:h-[40px] min-[1100px]:min-h-[40px] min-[1100px]:text-[14px] ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'bg-transparent text-[#475569] hover:bg-slate-50 hover:text-[#0F172A]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Kartu isi bersih dengan tinggi sama dan konten diratakan ke atas */}
      <section className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.06)]">
        {activeTab === 'cp' && (
          <div
            key="cp"
            ref={panelRef}
            role="tabpanel"
            aria-label="Capaian (CP)"
            style={panelHeightStyle}
            className="animate-tab-fade flex flex-1 flex-col justify-between gap-4 md:min-h-[var(--objectives-inner-min-h)]"
          >
            <blockquote className="w-full border-l-4 border-blue-600 pl-4 text-left text-[17px] font-medium leading-[1.55] text-[#0F172A] sm:text-[18px]">
              {OBJECTIVES_CONTENT.capaianPembelajaran}
            </blockquote>

            <div>
              <div className="mb-2.5">
                <p className="text-[15px] font-semibold leading-[1.3] text-[#64748B] min-[1100px]:text-[13px]">
                  Materi operasi hitung matriks
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 min-[460px]:grid-cols-2 lg:grid-cols-4">
                {MATRIX_OPERATIONS.map((op) => {
                  const isFlipped = flippedCards[op.id];

                  return (
                    <button
                      key={op.id}
                      type="button"
                      onClick={() => toggleCard(op.id)}
                      aria-pressed={isFlipped}
                      aria-label={`${op.title}. ${
                        isFlipped
                          ? 'Klik untuk kembali ke gambar kartu'
                          : 'Klik untuk membalik kartu dan melihat penjelasan'
                      }`}
                      className="flip-card-perspective group h-[176px] w-full cursor-pointer rounded-2xl text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                    >
                      <div className={`flip-card-inner ${isFlipped ? 'is-flipped' : ''}`}>
                        {/* Sisi depan: gambar ciri khas operasi + judul singkat */}
                        <div
                          className={`flip-card-face flex flex-col justify-between rounded-2xl border p-3 shadow-[0_2px_6px_rgba(15,23,42,0.05)] transition-colors ${op.frontCardClass}`}
                        >
                          <div
                            className={`flex flex-1 items-center justify-center rounded-xl border px-2 py-1.5 ${op.frontVisualBgClass}`}
                          >
                            <OperationIllustration id={op.id} />
                          </div>

                          <div className="mt-2.5 flex items-center justify-between gap-2 px-0.5">
                            <span className="truncate text-[15px] font-bold leading-tight text-[#0F172A]">
                              {op.title}
                            </span>
                            <span
                              className={`inline-flex shrink-0 items-center gap-1 text-[12px] font-semibold ${op.cueTextClass}`}
                            >
                              <RotateCw className="h-3.5 w-3.5 transition-transform duration-200 group-hover:rotate-45" aria-hidden="true" />
                              <span>Balik</span>
                            </span>
                          </div>
                        </div>

                        {/* Sisi belakang: penjelasan seperti yang sudah ada di web */}
                        <div
                          className={`flip-card-face flip-card-back flex flex-col justify-between rounded-2xl border p-3.5 shadow-[0_4px_12px_rgba(15,23,42,0.07)] ${op.backCardClass}`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`inline-flex h-10 w-13 items-center justify-center rounded-xl border font-bold leading-none ${op.iconBoxClass} ${op.symbolSizeClass}`}
                              >
                                {op.symbol}
                              </span>
                              <span
                                className={`inline-flex items-center gap-1 text-[12px] font-semibold ${op.cueTextClass}`}
                              >
                                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Tutup</span>
                              </span>
                            </div>

                            <h2 className="mt-2.5 text-[16px] font-semibold leading-[1.3] text-[#0F172A]">
                              {op.title}
                            </h2>
                            <p className="mt-1 text-[14.5px] leading-[1.4] text-[#334155] min-[1100px]:text-[13.5px]">
                              {op.description}
                            </p>
                          </div>

                          <p className="text-[12.5px] font-medium leading-[1.35] text-[#475569]">
                            {op.note}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'tp' && (
          <div
            key="tp"
            ref={panelRef}
            role="tabpanel"
            aria-label="Tujuan (TP)"
            style={panelHeightStyle}
            className="animate-tab-fade flex flex-1 flex-col justify-start md:min-h-[var(--objectives-inner-min-h)]"
          >
            <ol className="space-y-4 sm:space-y-5">
              {OBJECTIVES_CONTENT.tujuanPembelajaran.map((item) => (
                <li key={item.number} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[13px] font-bold text-white">
                    {item.number}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[16px] font-semibold leading-[1.35] text-[#0F172A]">
                      {item.goal}
                    </p>
                    <p className="mt-1 text-[15px] leading-[1.45] text-[#475569]">
                      Indikator: {item.indicator}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}
      </section>

      {/* Tombol navigasi bawah pada posisi tetap */}
      <div className="mt-3.5 flex flex-col gap-2.5 pb-1 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
        <button
          type="button"
          onClick={() => onNavigate('petunjuk')}
          className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-2.5 text-[15px] font-semibold text-[#0F172A] transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600 sm:w-auto"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Sebelumnya</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('tes')}
          className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 sm:w-auto"
        >
          <span>Lanjut ke Tes Gaya Belajar</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
