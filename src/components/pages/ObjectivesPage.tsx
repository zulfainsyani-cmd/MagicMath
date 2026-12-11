import { CSSProperties, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { OBJECTIVES_CONTENT } from '../../data/navigationData';
import { PageId } from '../../types';

interface ObjectivesPageProps {
  onNavigate: (page: PageId) => void;
}

type ObjectivesTabId = 'cp' | 'tp';

const OBJECTIVES_TABS: { id: ObjectivesTabId; label: string }[] = [
  { id: 'cp', label: 'Capaian (CP)' },
  { id: 'tp', label: 'Tujuan (TP)' },
];

const MATRIX_OPERATIONS = [
  {
    symbol: '+',
    title: 'Penjumlahan',
    description: 'Menjumlahkan dua matriks.',
    iconBoxClass: 'border-blue-200 bg-blue-50 text-blue-700',
    symbolSizeClass: 'text-[22px]',
  },
  {
    symbol: '−',
    title: 'Pengurangan',
    description: 'Mengurangkan dua matriks.',
    iconBoxClass: 'border-orange-200 bg-orange-50 text-orange-700',
    symbolSizeClass: 'text-[22px]',
  },
  {
    symbol: 'k×',
    title: 'Perkalian skalar',
    description: 'Mengalikan matriks dengan bilangan.',
    iconBoxClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    symbolSizeClass: 'text-[18px]',
  },
  {
    symbol: 'A×B',
    title: 'Perkalian matriks',
    description: 'Mengalikan dua matriks.',
    iconBoxClass: 'border-violet-200 bg-violet-50 text-violet-700',
    symbolSizeClass: 'text-[16px]',
  },
];

export function ObjectivesPage({ onNavigate }: ObjectivesPageProps) {
  const [activeTab, setActiveTab] = useState<ObjectivesTabId>('cp');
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

  return (
    <div className="flex w-full flex-1 flex-col justify-start text-left">
      {/* Header tanpa label oranye, tetap di posisi atas yang sama */}
      <header className="mb-3 space-y-1 text-left">
        <h1 className="text-[28px] font-bold leading-[1.2] tracking-tight text-[#0F172A] sm:text-[32px]">
          {OBJECTIVES_CONTENT.heading}
        </h1>
        <p className="max-w-[65ch] text-[15px] leading-[1.5] text-[#475569]">
          {OBJECTIVES_CONTENT.subheading}
        </p>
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
            className="animate-tab-fade flex flex-1 flex-col justify-between gap-5 md:min-h-[var(--objectives-inner-min-h)]"
          >
            <blockquote className="w-full border-l-4 border-blue-600 pl-4 text-left text-[17px] font-medium leading-[1.55] text-[#0F172A] sm:text-[18px]">
              {OBJECTIVES_CONTENT.capaianPembelajaran}
            </blockquote>

            <div>
              <p className="mb-2.5 text-[15px] font-semibold leading-[1.3] text-[#64748B] min-[1100px]:text-[13px]">
                Materi operasi hitung matriks
              </p>

              <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 lg:grid-cols-4">
                {MATRIX_OPERATIONS.map((op) => (
                  <div
                    key={op.title}
                    className="flex min-w-0 flex-col justify-start rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-left shadow-[0_1px_2px_rgba(15,23,42,0.05)]"
                  >
                    <span
                      className={`inline-flex h-11 w-14 items-center justify-center rounded-xl border font-bold leading-none ${op.iconBoxClass} ${op.symbolSizeClass}`}
                    >
                      {op.symbol}
                    </span>
                    <h2 className="mt-2.5 text-[16px] font-semibold leading-[1.3] text-[#0F172A]">
                      {op.title}
                    </h2>
                    <p className="mt-0.5 text-[15px] leading-[1.4] text-[#475569] min-[1100px]:text-[14px]">
                      {op.description}
                    </p>
                  </div>
                ))}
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
