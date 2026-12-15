import { useState } from 'react';
import { ArrowRight, Compass, Layers, Leaf, Sparkles } from 'lucide-react';
import { HOME_CONTENT } from '../../data/navigationData';
import { PageId } from '../../types';

interface HomePageProps {
  onNavigate: (page: PageId) => void;
}

const CHIP_STYLES = [
  {
    icon: Compass,
    wrapper: 'border-blue-200 bg-blue-50 text-blue-950',
    iconBox: 'bg-blue-600 text-white',
  },
  {
    icon: Layers,
    wrapper: 'border-orange-200 bg-orange-50 text-orange-950',
    iconBox: 'bg-orange-500 text-white',
  },
  {
    icon: Leaf,
    wrapper: 'border-emerald-200 bg-emerald-50 text-emerald-950',
    iconBox: 'bg-emerald-600 text-white',
  },
];

interface BackgroundSymbol {
  text: string;
  positionClass: string;
  sizePx: number;
  rotateDeg: number;
  variant: 'blue-fill' | 'orange-fill' | 'blue-outline' | 'orange-outline';
  floatClass: 'animate-float-slow' | 'animate-float-alt';
  durationSec: number;
  delaySec: number;
}

// 18 scattered math symbols placed strictly in outer perimeter zones away from text, button, and illustration
const BACKGROUND_SYMBOLS: BackgroundSymbol[] = [
  // Top perimeter
  { text: '+', positionClass: 'left-[3%] top-[9%]', sizePx: 42, rotateDeg: -14, variant: 'blue-fill', floatClass: 'animate-float-slow', durationSec: 5.4, delaySec: 0 },
  { text: 'π', positionClass: 'left-[22%] top-[7%]', sizePx: 36, rotateDeg: 12, variant: 'orange-outline', floatClass: 'animate-float-alt', durationSec: 6.2, delaySec: 0.6 },
  { text: 'Σ', positionClass: 'left-[45%] top-[8%]', sizePx: 54, rotateDeg: -8, variant: 'blue-outline', floatClass: 'animate-float-slow', durationSec: 5.8, delaySec: 1.1 },
  { text: '÷', positionClass: 'right-[27%] top-[7%]', sizePx: 38, rotateDeg: 16, variant: 'orange-fill', floatClass: 'animate-float-alt', durationSec: 6.6, delaySec: 0.3 },
  { text: '×', positionClass: 'right-[6%] top-[9%]', sizePx: 48, rotateDeg: -18, variant: 'blue-fill', floatClass: 'animate-float-slow', durationSec: 5.2, delaySec: 0.9 },

  // Far left edge
  { text: '[ ]', positionClass: 'left-[1.5%] top-[34%]', sizePx: 44, rotateDeg: 10, variant: 'orange-outline', floatClass: 'animate-float-alt', durationSec: 6.4, delaySec: 0.4 },
  { text: '√', positionClass: 'left-[2%] bottom-[30%]', sizePx: 52, rotateDeg: -12, variant: 'blue-outline', floatClass: 'animate-float-slow', durationSec: 5.6, delaySec: 1.4 },
  { text: '2', positionClass: 'left-[4%] bottom-[13%]', sizePx: 62, rotateDeg: 15, variant: 'orange-fill', floatClass: 'animate-float-alt', durationSec: 6.8, delaySec: 0.7 },

  // Center gap & upper-mid edges
  { text: '−', positionClass: 'left-[47%] top-[26%]', sizePx: 40, rotateDeg: -15, variant: 'orange-fill', floatClass: 'animate-float-slow', durationSec: 5.9, delaySec: 1.2 },
  { text: '=', positionClass: 'left-[48%] bottom-[22%]', sizePx: 46, rotateDeg: 11, variant: 'blue-outline', floatClass: 'animate-float-alt', durationSec: 6.1, delaySec: 0.2 },

  // Bottom perimeter
  { text: '[ 3  5 ]', positionClass: 'left-[18%] bottom-[7%]', sizePx: 28, rotateDeg: -7, variant: 'blue-fill', floatClass: 'animate-float-slow', durationSec: 6.5, delaySec: 0.5 },
  { text: '8', positionClass: 'left-[37%] bottom-[8%]', sizePx: 56, rotateDeg: 18, variant: 'orange-outline', floatClass: 'animate-float-alt', durationSec: 5.5, delaySec: 1.0 },
  { text: '×', positionClass: 'right-[36%] bottom-[7%]', sizePx: 44, rotateDeg: -16, variant: 'blue-fill', floatClass: 'animate-float-slow', durationSec: 6.0, delaySec: 0.8 },
  { text: 'Σ', positionClass: 'right-[19%] bottom-[8%]', sizePx: 64, rotateDeg: 9, variant: 'orange-fill', floatClass: 'animate-float-alt', durationSec: 6.7, delaySec: 1.5 },

  // Far right edge
  { text: '5', positionClass: 'right-[1.5%] top-[32%]', sizePx: 68, rotateDeg: -11, variant: 'blue-outline', floatClass: 'animate-float-slow', durationSec: 5.7, delaySec: 0.4 },
  { text: 'π', positionClass: 'right-[2%] top-[56%]', sizePx: 46, rotateDeg: 17, variant: 'orange-fill', floatClass: 'animate-float-alt', durationSec: 6.3, delaySec: 1.3 },
  { text: '√', positionClass: 'right-[3%] bottom-[16%]', sizePx: 58, rotateDeg: -19, variant: 'blue-fill', floatClass: 'animate-float-slow', durationSec: 5.3, delaySec: 0.6 },
  { text: '+', positionClass: 'right-[11%] top-[14%]', sizePx: 32, rotateDeg: 14, variant: 'orange-outline', floatClass: 'animate-float-alt', durationSec: 6.0, delaySec: 1.6 },
];

export function HomePage({ onNavigate }: HomePageProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <section className="relative flex items-center py-0 min-[700px]:py-2">
      {/* Scattered math symbols layer in the very back */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      >
        {/* 4 static symbols at top/bottom edges on mobile */}
        <span
          className="absolute left-[44%] top-[66px] inline-block text-[32px] font-bold leading-none text-blue-600/20 md:hidden"
          style={{ transform: 'rotate(-10deg)' }}
        >
          +
        </span>
        <span
          className="symbol-outline-orange-subtle absolute right-[14px] top-[66px] inline-block text-[34px] font-bold leading-none md:hidden"
          style={{ transform: 'rotate(12deg)' }}
        >
          π
        </span>
        <span
          className="absolute left-[14px] bottom-[54px] inline-block text-[36px] font-bold leading-none text-orange-500/20 md:hidden"
          style={{ transform: 'rotate(-12deg)' }}
        >
          Σ
        </span>
        <span
          className="symbol-outline-blue-subtle absolute right-[14px] bottom-[54px] inline-block text-[34px] font-bold leading-none md:hidden"
          style={{ transform: 'rotate(10deg)' }}
        >
          =
        </span>

        {BACKGROUND_SYMBOLS.map((sym, idx) => {
          const colorClass =
            sym.variant === 'blue-fill'
              ? 'text-blue-600/30'
              : sym.variant === 'orange-fill'
              ? 'text-orange-500/30'
              : sym.variant === 'blue-outline'
              ? 'symbol-outline-blue'
              : 'symbol-outline-orange';

          return (
            <div
              key={idx}
              className={`absolute hidden md:block ${sym.positionClass}`}
            >
              <div
                className={sym.floatClass}
                style={{
                  animationDuration: `${sym.durationSec}s`,
                  animationDelay: `${sym.delaySec}s`,
                }}
              >
                <span
                  className={`inline-block font-bold leading-none ${colorClass}`}
                  style={{
                    fontSize: `${sym.sizePx}px`,
                    transform: `rotate(${sym.rotateDeg}deg)`,
                  }}
                >
                  {sym.text}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="relative z-10 grid w-full grid-cols-1 items-center gap-4 min-[700px]:gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Left Column: Title, Larger Semibold Subtitle, Description, CTA, 1-row Chips */}
        <div className="flex flex-col justify-center text-left lg:col-span-7 xl:col-span-6">
          <h1
            className="animate-fade-up text-[32px] font-bold leading-[1.12] tracking-tight text-[#0F172A] min-[700px]:text-[46px] min-[700px]:leading-[1.15] lg:text-[52px]"
            style={{ animationDelay: '0ms' }}
          >
            {HOME_CONTENT.title}
          </h1>

          <p
            className="animate-fade-up mt-1.5 text-[18px] font-semibold leading-[1.25] text-blue-700 min-[700px]:mt-3 min-[700px]:whitespace-nowrap min-[700px]:text-[23px] min-[700px]:leading-[1.3]"
            style={{ animationDelay: '90ms' }}
          >
            {HOME_CONTENT.subtitle}
          </p>

          <p
            className="animate-fade-up mt-2.5 max-w-[58ch] text-[15px] leading-[1.55] text-[#475569] min-[700px]:mt-5 min-[700px]:text-[16px] min-[700px]:leading-[1.65]"
            style={{ animationDelay: '180ms' }}
          >
            {HOME_CONTENT.description}
          </p>

          <div
            className="animate-fade-up mt-3.5 min-[700px]:mt-6"
            style={{ animationDelay: '270ms' }}
          >
            <button
              type="button"
              onClick={() => onNavigate('petunjuk')}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-3 rounded-xl bg-blue-600 px-8 py-2.5 text-[16px] font-semibold text-white shadow-[0_10px_25px_-5px_rgba(37,99,235,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-[0_14px_28px_-5px_rgba(37,99,235,0.55)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 min-[700px]:min-h-[52px] min-[700px]:w-auto min-[700px]:py-3.5"
            >
              <span>{HOME_CONTENT.ctaLabel}</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>

          {/* 3 Colored Chips: flex-wrap compact pills on <700px, 1 row on laptop */}
          <div
            className="animate-fade-up mt-3.5 flex flex-wrap items-center gap-1.5 min-[700px]:mt-6 min-[700px]:grid min-[700px]:grid-cols-3 min-[700px]:gap-2 lg:flex lg:flex-nowrap lg:items-center lg:gap-2"
            style={{ animationDelay: '360ms' }}
          >
            {HOME_CONTENT.highlights.map((item, idx) => {
              const style = CHIP_STYLES[idx] ?? CHIP_STYLES[0];
              const Icon = style.icon;
              return (
                <div
                  key={item.title}
                  className={`flex w-auto shrink-0 items-center gap-1.5 rounded-full border py-1 pl-1 pr-2.5 shadow-[0_2px_8px_rgba(15,23,42,0.06)] min-[700px]:w-full min-[700px]:gap-2 min-[700px]:py-1.5 min-[700px]:pl-1.5 min-[700px]:pr-3 lg:w-auto lg:shrink-0 min-[1100px]:gap-1.5 min-[1100px]:py-1 min-[1100px]:pl-1 min-[1100px]:pr-2.5 ${style.wrapper}`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full min-[700px]:h-6 min-[700px]:w-6 ${style.iconBox}`}
                  >
                    <Icon className="h-3 w-3 min-[700px]:h-3.5 min-[700px]:w-3.5" />
                  </span>
                  <span className="whitespace-nowrap text-[13px] font-semibold leading-none min-[700px]:text-[15px] min-[1100px]:text-[12px]">
                    {item.title}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Uncropped Illustration with Clean Uniform Corners & Separated Floating Cards */}
        <div
          className="animate-fade-up relative flex items-center justify-center py-0 min-[700px]:py-2 lg:col-span-5 xl:col-span-6"
          style={{ animationDelay: '120ms' }}
        >
          {/* Soft blue and orange background blobs */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-44 w-44 -translate-x-[62%] -translate-y-[52%] rounded-full bg-blue-300/35 blur-3xl min-[700px]:h-72 min-[700px]:w-72"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-36 w-36 -translate-x-[25%] -translate-y-[38%] rounded-full bg-orange-200/50 blur-3xl min-[700px]:h-64 min-[700px]:w-64"
          />

          <div className="relative flex w-full max-w-[580px] flex-col items-center">
            {/* Top floating cards placed above illustration frame with clear gap (hidden below 700px) */}
            <div
              aria-hidden="true"
              className="mb-3 hidden w-full items-center justify-between px-2 min-[700px]:flex"
            >
              <div className="animate-float-alt rounded-2xl border border-blue-200/90 bg-white/95 p-2 shadow-[0_10px_24px_rgba(37,99,235,0.12)]">
                <div className="matrix-brackets inline-block text-blue-700">
                  <div className="tabular-nums grid grid-cols-2 gap-1 text-[13px] font-bold">
                    <span
                      className="animate-cell-glow flex h-6 w-6 items-center justify-center rounded-md bg-blue-600 text-white"
                      style={{ animationDelay: '0s' }}
                    >
                      5
                    </span>
                    <span
                      className="animate-cell-glow flex h-6 w-6 items-center justify-center rounded-md bg-orange-500 text-white"
                      style={{ animationDelay: '0.8s' }}
                    >
                      2
                    </span>
                    <span
                      className="animate-cell-glow flex h-6 w-6 items-center justify-center rounded-md bg-orange-500 text-white"
                      style={{ animationDelay: '1.6s' }}
                    >
                      9
                    </span>
                    <span
                      className="animate-cell-glow flex h-6 w-6 items-center justify-center rounded-md bg-blue-600 text-white"
                      style={{ animationDelay: '2.4s' }}
                    >
                      1
                    </span>
                  </div>
                </div>
              </div>

              <div
                className="animate-float-slow rounded-2xl border border-orange-200/90 bg-white/95 px-3.5 py-2 shadow-[0_8px_20px_rgba(234,88,12,0.12)]"
                style={{ animationDelay: '1.0s' }}
              >
                <span className="tabular-nums text-[14px] font-bold text-orange-600">
                  A × B
                </span>
              </div>
            </div>

            {/* Illustration card with uniform rounded corners, extra bottom breathing room, no corner stripes */}
            <div className="animate-float-slow relative w-full overflow-hidden rounded-2xl bg-[#FCFBF7] px-2.5 pt-2.5 pb-3 shadow-[0_18px_42px_rgba(37,99,235,0.12)] min-[700px]:px-3 min-[700px]:pt-3 min-[700px]:pb-5">
              {!imgError ? (
                <div className="relative w-full overflow-hidden rounded-xl">
                  <img
                    src={HOME_CONTENT.heroImage}
                    alt={HOME_CONTENT.heroImageAlt}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="mx-auto block h-auto max-h-[190px] w-full rounded-xl object-contain min-[700px]:max-h-none"
                  />
                  {/* Soft edge vignette at the extreme corners to blend out diagonal corner hatch lines without touching center illustration or desk legs */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-3 -top-3 h-20 w-20 rounded-full bg-[#FCFBF7] blur-md"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-3 -bottom-3 h-20 w-20 rounded-full bg-[#FCFBF7] blur-md"
                  />
                </div>
              ) : (
                <div className="flex min-h-[160px] flex-col items-center justify-center gap-2 p-4 text-center min-[700px]:min-h-[240px] min-[700px]:p-6">
                  <Sparkles className="h-10 w-10 text-blue-600" />
                  <p className="text-[18px] font-semibold text-[#0F172A]">
                    Operasi hitung matriks interaktif
                  </p>
                </div>
              )}
            </div>

            {/* Bottom-right floating result badge placed below frame with clear gap (hidden below 700px) */}
            <div
              aria-hidden="true"
              className="mt-3 hidden w-full justify-end px-2 min-[700px]:flex"
            >
              <div
                className="animate-float-alt rounded-2xl border border-emerald-200/90 bg-white/95 px-3.5 py-2 shadow-[0_8px_20px_rgba(5,150,105,0.12)]"
                style={{ animationDelay: '0.6s' }}
              >
                <div className="tabular-nums flex items-center gap-1.5 text-[14px] font-bold text-emerald-700">
                  <span
                    className="animate-cell-glow inline-flex h-6 w-6 items-center justify-center rounded-md bg-emerald-600 text-white"
                    style={{ animationDelay: '1.2s' }}
                  >
                    7
                  </span>
                  <span>+</span>
                  <span
                    className="animate-cell-glow inline-flex h-6 w-6 items-center justify-center rounded-md bg-blue-600 text-white"
                    style={{ animationDelay: '2.0s' }}
                  >
                    4
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
