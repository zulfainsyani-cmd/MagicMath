import { CSSProperties, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  Hand,
  Lightbulb,
  MousePointerClick,
  Star,
  Volume2,
  XCircle,
} from 'lucide-react';
import { GUIDE_CONTENT } from '../../data/navigationData';
import { PageId } from '../../types';

interface GuidePageProps {
  onNavigate: (page: PageId) => void;
}

type GuideTabId = 'penggunaan' | 'alur' | 'ikon';

const GUIDE_TABS: { id: GuideTabId; label: string }[] = [
  { id: 'penggunaan', label: 'Cara penggunaan' },
  { id: 'alur', label: 'Alur pembelajaran' },
  { id: 'ikon', label: 'Makna ikon' },
];

function renderSmallStyleIcon(key: string) {
  switch (key) {
    case 'eye':
      return <Eye className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />;
    case 'volume':
      return <Volume2 className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" />;
    default:
      return <Hand className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />;
  }
}

function renderMeaningIcon(key: string) {
  switch (key) {
    case 'eye':
      return (
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-blue-50">
          <Eye className="h-5 w-5 text-blue-600" />
        </div>
      );
    case 'volume':
      return (
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-orange-200 bg-orange-50">
          <Volume2 className="h-5 w-5 text-orange-600" />
        </div>
      );
    case 'hand':
      return (
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50">
          <Hand className="h-5 w-5 text-emerald-600" />
        </div>
      );
    case 'lightbulb':
      return (
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-200 bg-amber-50">
          <Lightbulb className="h-5 w-5 text-orange-600" />
        </div>
      );
    case 'recommended':
      return (
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-orange-200 bg-orange-100">
          <Star className="h-5 w-5 text-orange-700" />
        </div>
      );
    default:
      return (
        <div className="flex h-11 w-11 shrink-0 items-center justify-center gap-0.5 rounded-xl border border-slate-200 bg-white">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <XCircle className="h-4 w-4 text-rose-600" />
        </div>
      );
  }
}

export function GuidePage({ onNavigate }: GuidePageProps) {
  const [activeTab, setActiveTab] = useState<GuideTabId>('penggunaan');
  const [minInnerHeight, setMinInnerHeight] = useState<number>(336);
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
    '--guide-inner-min-h': `${minInnerHeight}px`,
  } as CSSProperties;

  return (
    <div className="flex w-full flex-1 flex-col justify-start text-left">
      {/* Header tetap di posisi atas yang sama pada setiap tab */}
      <header className="mb-3 space-y-1 text-left">
        <h1 className="text-[28px] font-bold leading-[1.2] tracking-tight text-[#0F172A] sm:text-[32px]">
          {GUIDE_CONTENT.heading}
        </h1>
        <p className="max-w-[65ch] text-[15px] leading-[1.5] text-[#475569]">
          {GUIDE_CONTENT.subheading}
        </p>
      </header>

      {/* Tiga tab rata kiri dengan ukuran lebar dan tinggi tetap */}
      <div className="mb-3 max-w-full overflow-x-auto pb-0.5 sm:overflow-visible sm:pb-0">
        <div
          role="tablist"
          aria-label="Bagian petunjuk penggunaan"
          className="inline-flex flex-nowrap gap-1 rounded-xl border border-slate-200 bg-white p-1 sm:grid sm:w-full sm:max-w-[560px] sm:grid-cols-3"
        >
          {GUIDE_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`flex min-h-[44px] w-auto items-center justify-center whitespace-nowrap rounded-lg px-3.5 text-[15px] font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-blue-600 sm:w-full sm:px-3 min-[1100px]:h-[40px] min-[1100px]:min-h-[40px] min-[1100px]:text-[14px] ${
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
      </div>

      {/* Wadah kartu stabil dengan tinggi seragam di ketiga tab */}
      <section className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.06)]">
        {activeTab === 'penggunaan' && (
          <div
            key="penggunaan"
            ref={panelRef}
            role="tabpanel"
            aria-label="Cara penggunaan"
            style={panelHeightStyle}
            className="animate-tab-fade flex flex-1 flex-col justify-between md:min-h-[var(--guide-inner-min-h)]"
          >
            <ol className="flex flex-1 flex-col justify-between">
              {GUIDE_CONTENT.howToUse.map((item, idx) => {
                const isLast = idx === GUIDE_CONTENT.howToUse.length - 1;
                return (
                  <li key={item.step} className="flex flex-1 items-stretch gap-3">
                    <div className="flex flex-col items-center">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[13px] font-bold text-white">
                        {item.step}
                      </span>
                      {!isLast && (
                        <span
                          aria-hidden="true"
                          className="my-1 w-0.5 flex-1 rounded-full bg-blue-200"
                        />
                      )}
                    </div>

                    <div className={`min-w-0 flex-1 ${isLast ? 'pb-0' : 'pb-2.5'}`}>
                      <h2 className="text-[16px] font-semibold leading-[1.3] text-[#0F172A]">
                        {item.title}
                      </h2>
                      <p className="mt-0.5 text-[15px] leading-[1.45] text-[#475569]">
                        {item.description}
                      </p>

                      {'styles' in item && item.styles && (
                        <ul className="mt-2 grid grid-cols-1 gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                          {item.styles.map((styleItem) => (
                            <li
                              key={styleItem.label}
                              className="flex items-start gap-2 text-[15px] leading-[1.4] text-[#334155] min-[1100px]:text-[14px]"
                            >
                              {renderSmallStyleIcon(styleItem.iconKey)}
                              <span>
                                <strong className="font-semibold text-[#0F172A]">
                                  {styleItem.label}:
                                </strong>{' '}
                                {styleItem.text}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>

            <p className="mt-2.5 flex items-center gap-1.5 text-[15px] leading-[1.4] text-[#475569] min-[1100px]:text-[14px]">
              <Lightbulb className="h-4 w-4 shrink-0 text-orange-600" />
              <span>{GUIDE_CONTENT.practiceHintNote}</span>
            </p>
          </div>
        )}

        {activeTab === 'alur' && (
          <div
            key="alur"
            ref={panelRef}
            role="tabpanel"
            aria-label="Alur pembelajaran"
            style={panelHeightStyle}
            className="animate-tab-fade flex flex-1 flex-col justify-between md:min-h-[var(--guide-inner-min-h)]"
          >
            <ol className="flex flex-1 flex-col justify-between">
              {GUIDE_CONTENT.learningFlow.map((flow, index) => {
                const isFirst = index === 0;
                const isLast = index === GUIDE_CONTENT.learningFlow.length - 1;
                return (
                  <li key={flow.id} className="flex flex-1 items-stretch gap-3">
                    <div className="flex w-7 shrink-0 flex-col items-center">
                      <span
                        aria-hidden="true"
                        className={`w-0.5 flex-1 ${isFirst ? 'bg-transparent' : 'bg-blue-200'}`}
                      />
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[13px] font-bold text-white">
                        {index + 1}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`w-0.5 flex-1 ${isLast ? 'bg-transparent' : 'bg-blue-200'}`}
                      />
                    </div>

                    <div className="flex min-w-0 flex-1 items-center py-0.5">
                      <button
                        type="button"
                        onClick={() => onNavigate(flow.id as PageId)}
                        className="group flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-left transition-colors hover:border-blue-300 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-600"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[16px] font-semibold leading-[1.25] text-[#0F172A]">
                            {flow.title}
                          </div>
                          <p className="text-[15px] leading-[1.35] text-[#475569] min-[1100px]:text-[14px]">
                            {flow.subtitle}
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ol>

            <p className="mt-2.5 flex items-center gap-1.5 text-[15px] leading-[1.4] text-[#475569] min-[1100px]:text-[14px]">
              <MousePointerClick className="h-4 w-4 shrink-0 text-blue-600" />
              <span>Klik tahap untuk membuka halamannya.</span>
            </p>
          </div>
        )}

        {activeTab === 'ikon' && (
          <div
            key="ikon"
            ref={panelRef}
            role="tabpanel"
            aria-label="Makna ikon"
            style={panelHeightStyle}
            className="animate-tab-fade flex flex-1 flex-col justify-start md:min-h-[var(--guide-inner-min-h)]"
          >
            <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col">
                <p className="mb-2 text-[15px] font-semibold leading-[1.3] text-[#64748B] min-[1100px]:text-[13px]">
                  Gaya belajar
                </p>
                <div className="grid flex-1 grid-cols-1 gap-2.5 sm:grid-rows-3">
                  {GUIDE_CONTENT.iconMeanings.slice(0, 3).map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left"
                    >
                      {renderMeaningIcon(item.iconKey)}
                      <div className="min-w-0 flex-1">
                        <h2 className="text-[16px] font-semibold leading-[1.3] text-[#0F172A] sm:whitespace-nowrap">
                          {item.label}
                        </h2>
                        <p className="mt-0.5 text-[15px] leading-[1.45] text-[#475569]">
                          {item.meaning}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col">
                <p className="mb-2 text-[15px] font-semibold leading-[1.3] text-[#64748B] min-[1100px]:text-[13px]">
                  Fitur dan tanda
                </p>
                <div className="grid flex-1 grid-cols-1 gap-2.5 sm:grid-rows-3">
                  {GUIDE_CONTENT.iconMeanings.slice(3, 6).map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left"
                    >
                      {renderMeaningIcon(item.iconKey)}
                      <div className="min-w-0 flex-1">
                        <h2 className="text-[16px] font-semibold leading-[1.3] text-[#0F172A] sm:whitespace-nowrap">
                          {item.label}
                        </h2>
                        <p className="mt-0.5 text-[15px] leading-[1.45] text-[#475569]">
                          {item.meaning}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Satu tombol utama rata kanan di bagian bawah dengan jarak aman */}
      <div className="mt-3 flex justify-end pb-1">
        <button
          type="button"
          onClick={() => onNavigate('tujuan')}
          className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 sm:w-auto"
        >
          <span>Lanjut ke Tujuan Pembelajaran</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
