import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

export interface FeedbackBannerState {
  id: number;
  isCorrect: boolean;
  title: string;
  subtitle: string;
}

interface AnswerFeedbackOverlayProps {
  feedback: FeedbackBannerState | null;
  onDismiss: () => void;
}

export function AnswerFeedbackOverlay({
  feedback,
  onDismiss,
}: AnswerFeedbackOverlayProps) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (!feedback) {
      setExiting(false);
      return;
    }

    setExiting(false);
    const fadeTimer = window.setTimeout(() => {
      setExiting(true);
    }, 2150);

    const removeTimer = window.setTimeout(() => {
      onDismiss();
    }, 2420);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(removeTimer);
    };
  }, [feedback, onDismiss]);

  if (!feedback || typeof document === 'undefined') {
    return null;
  }

  const isCorrect = feedback.isCorrect;

  return createPortal(
    <div
      key={feedback.id}
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-0 z-[110] flex items-center justify-center p-4"
    >
      <div
        onClick={onDismiss}
        className={`pointer-events-auto relative w-full max-w-[330px] cursor-pointer overflow-hidden rounded-3xl border bg-white px-6 py-5 text-center shadow-[0_22px_50px_rgba(15,23,42,0.18)] ${
          isCorrect ? 'border-emerald-200' : 'border-rose-200'
        } ${
          exiting
            ? 'animate-feedback-pop-out'
            : isCorrect
            ? 'animate-feedback-pop-in'
            : 'animate-feedback-shake'
        }`}
      >
        <div className="mx-auto flex h-24 w-32 items-center justify-center">
          {isCorrect ? (
            <svg viewBox="0 0 128 96" className="h-24 w-32" aria-hidden="true">
              {/* Percikan perayaan */}
              <g className="animate-sparkle-burst">
                <circle cx="22" cy="24" r="4" fill="#FBBF24" />
                <circle cx="106" cy="22" r="4.5" fill="#34D399" />
                <circle cx="18" cy="64" r="3" fill="#60A5FA" />
                <circle cx="110" cy="66" r="3.5" fill="#F59E0B" />
                <path
                  d="M28 42 L32 38 M28 38 L32 42"
                  stroke="#10B981"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <path
                  d="M98 40 L103 40 M100.5 37.5 L100.5 42.5"
                  stroke="#3B82F6"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </g>

              {/* Lingkaran centang animasi */}
              <circle
                cx="64"
                cy="48"
                r="28"
                fill="#ECFDF5"
                stroke="#10B981"
                strokeWidth="3"
              />
              <path
                d="M50 48.5 L59.5 58 L78.5 38.5"
                fill="none"
                stroke="#059669"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="animate-check-draw"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 128 96" className="h-24 w-32" aria-hidden="true">
              {/* Tanda tanya / peringatan kecil */}
              <g className="animate-sparkle-burst">
                <circle cx="25" cy="28" r="3.5" fill="#FB923C" />
                <circle cx="104" cy="30" r="3.5" fill="#FDA4AF" />
                <text
                  x="22"
                  y="66"
                  fontSize="13"
                  fontWeight="800"
                  fill="#F59E0B"
                >
                  ?
                </text>
                <text
                  x="101"
                  y="68"
                  fontSize="13"
                  fontWeight="800"
                  fill="#E11D48"
                >
                  !
                </text>
              </g>

              {/* Lingkaran silang */}
              <circle
                cx="64"
                cy="48"
                r="28"
                fill="#FFF1F2"
                stroke="#F43F5E"
                strokeWidth="3"
              />
              <path
                d="M53 37 L75 59 M75 37 L53 59"
                fill="none"
                stroke="#E11D48"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
            </svg>
          )}
        </div>

        <h3
          className={`mt-1 text-[20px] font-bold leading-snug ${
            isCorrect ? 'text-emerald-800' : 'text-rose-800'
          }`}
        >
          {feedback.title}
        </h3>
        <p className="mt-1 text-[14px] font-medium leading-[1.4] text-[#475569]">
          {feedback.subtitle}
        </p>

        {/* Bilah indikator waktu tutup otomatis */}
        <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`animate-feedback-timer h-full w-full rounded-full ${
              isCorrect ? 'bg-emerald-500' : 'bg-rose-500'
            }`}
          />
        </div>
      </div>
    </div>,
    document.body
  );
}
