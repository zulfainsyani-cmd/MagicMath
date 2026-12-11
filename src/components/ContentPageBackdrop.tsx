import { CSSProperties } from 'react';

interface DesktopBackdropSymbol {
  text: string;
  style: CSSProperties;
  sizePx: number;
  rotateDeg: number;
  variant: 'blue-fill' | 'orange-fill' | 'blue-outline' | 'orange-outline';
}

interface NarrowBackdropSymbol {
  text: string;
  positionClass: string;
  sizePx: number;
  rotateDeg: number;
  variant: 'blue-fill' | 'orange-fill' | 'blue-outline' | 'orange-outline';
}

// 8 static math symbols (4 left, 4 right) staggered horizontally (20-112px from edges) and unevenly spaced vertically, strictly outside max-w-6xl cards
const DESKTOP_SYMBOLS: DesktopBackdropSymbol[] = [
  // Left side (4 staggered symbols, unequal vertical gaps)
  {
    text: '+',
    style: { top: '11%', left: '20px' },
    sizePx: 38,
    rotateDeg: -16,
    variant: 'blue-fill',
  },
  {
    text: 'Σ',
    style: {
      top: '31%',
      left: 'clamp(24px, calc((100vw - 1152px) / 2 - 42px), 112px)',
    },
    sizePx: 68,
    rotateDeg: 13,
    variant: 'orange-outline',
  },
  {
    text: '[ ]',
    style: {
      top: '63%',
      left: 'clamp(22px, calc((100vw - 1152px) / 2 - 80px), 64px)',
    },
    sizePx: 48,
    rotateDeg: -11,
    variant: 'blue-outline',
  },
  {
    text: '5',
    style: { bottom: '9%', left: '26px' },
    sizePx: 56,
    rotateDeg: 18,
    variant: 'orange-fill',
  },

  // Right side (4 staggered symbols, asymmetric heights and varied horizontal distances)
  {
    text: 'π',
    style: {
      top: '15%',
      right: 'clamp(24px, calc((100vw - 1152px) / 2 - 44px), 108px)',
    },
    sizePx: 44,
    rotateDeg: -18,
    variant: 'orange-outline',
  },
  {
    text: '√',
    style: { top: '42%', right: '20px' },
    sizePx: 72,
    rotateDeg: 9,
    variant: 'blue-fill',
  },
  {
    text: '×',
    style: {
      top: '68%',
      right: 'clamp(22px, calc((100vw - 1152px) / 2 - 74px), 70px)',
    },
    sizePx: 40,
    rotateDeg: -14,
    variant: 'orange-fill',
  },
  {
    text: '=',
    style: { bottom: '8%', right: '28px' },
    sizePx: 54,
    rotateDeg: 16,
    variant: 'blue-outline',
  },
];

// 4 static math symbols on mobile and narrower screens (< 1280px), strictly at top and bottom edges
const NARROW_EDGE_SYMBOLS: NarrowBackdropSymbol[] = [
  { text: '+', positionClass: 'left-[44%] top-[66px]', sizePx: 32, rotateDeg: -10, variant: 'blue-fill' },
  { text: 'π', positionClass: 'right-[14px] top-[66px]', sizePx: 34, rotateDeg: 12, variant: 'orange-outline' },
  { text: 'Σ', positionClass: 'left-[14px] bottom-[54px]', sizePx: 36, rotateDeg: -12, variant: 'orange-fill' },
  { text: '=', positionClass: 'right-[14px] bottom-[54px]', sizePx: 34, rotateDeg: 10, variant: 'blue-outline' },
];

function getVariantClass(variant: DesktopBackdropSymbol['variant']): string {
  switch (variant) {
    case 'blue-fill':
      return 'text-blue-700/15';
    case 'orange-fill':
      return 'text-orange-600/15';
    case 'blue-outline':
      return 'symbol-outline-blue-subtle';
    default:
      return 'symbol-outline-orange-subtle';
  }
}

export function ContentPageBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {DESKTOP_SYMBOLS.map((sym, idx) => (
        <span
          key={`desktop-${idx}`}
          className={`absolute hidden font-bold leading-none xl:inline-block ${getVariantClass(
            sym.variant
          )}`}
          style={{
            ...sym.style,
            fontSize: `${sym.sizePx}px`,
            transform: `rotate(${sym.rotateDeg}deg)`,
          }}
        >
          {sym.text}
        </span>
      ))}

      {NARROW_EDGE_SYMBOLS.map((sym, idx) => (
        <span
          key={`narrow-${idx}`}
          className={`absolute inline-block font-bold leading-none xl:hidden ${sym.positionClass} ${getVariantClass(
            sym.variant
          )}`}
          style={{
            fontSize: `${sym.sizePx}px`,
            transform: `rotate(${sym.rotateDeg}deg)`,
          }}
        >
          {sym.text}
        </span>
      ))}
    </div>
  );
}
