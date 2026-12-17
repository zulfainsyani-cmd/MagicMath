import { Play } from 'lucide-react';

interface SplashScreenProps {
  isClosing: boolean;
  onStart: () => void;
}

export function SplashScreen({ isClosing, onStart }: SplashScreenProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Layar pembuka Magic Math"
      className={`fixed inset-0 z-[60] flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#CFE2FF] via-[#F0F6FF] to-[#FDECC8] px-6 transition-opacity duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
        isClosing ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-blue-400/25 blur-3xl sm:h-[28rem] sm:w-[28rem]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 rounded-full bg-orange-300/25 blur-3xl sm:h-[28rem] sm:w-[28rem]"
      />

      <div
        className={`relative flex flex-col items-center transition-all duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transform-none motion-reduce:transition-none ${
          isClosing ? '-translate-y-1 scale-[0.97] opacity-0' : 'translate-y-0 scale-100 opacity-100'
        }`}
      >
        <h1 className="text-center text-[40px] font-bold leading-[1.1] tracking-tight text-[#0F172A] sm:text-[52px]">
          Magic Math
        </h1>

        <div className="relative mt-8 flex items-center justify-center">
          <span
            aria-hidden="true"
            className="animate-splash-pulse pointer-events-none absolute inset-0 rounded-full border-2 border-blue-600/55"
          />
          <button
            type="button"
            onClick={onStart}
            aria-label="Putar musik dan masuk ke Magic Math"
            className="relative flex h-20 w-20 cursor-pointer items-center justify-center rounded-full bg-blue-600 text-white shadow-[0_14px_30px_-6px_rgba(37,99,235,0.5)] transition-transform duration-200 hover:scale-105 hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 focus-visible:ring-4 focus-visible:ring-blue-300 active:scale-95 motion-reduce:transition-none sm:h-[88px] sm:w-[88px]"
          >
            <Play
              className="ml-1 h-8 w-8 fill-current sm:h-9 sm:w-9"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </div>
  );
}
