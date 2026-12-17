import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Volume2, VolumeX } from 'lucide-react';
import { ContentPageBackdrop } from './components/ContentPageBackdrop';
import { Navbar } from './components/Navbar';
import { SplashScreen } from './components/SplashScreen';
import { ExercisesPage } from './components/pages/ExercisesPage';
import { GuidePage } from './components/pages/GuidePage';
import { HomePage } from './components/pages/HomePage';
import { MaterialPage } from './components/pages/MaterialPage';
import { ObjectivesPage } from './components/pages/ObjectivesPage';
import { ProfilePage } from './components/pages/ProfilePage';
import { ReflectionPage } from './components/pages/ReflectionPage';
import { StemPage } from './components/pages/StemPage';
import { VakTestPage } from './components/pages/VakTestPage';
import { PageId, StudentIdentity, VakResult } from './types';
import { loadStudentIdentity } from './utils/studentStorage';

const INTRO_AUDIO_SRC = '/assets/aistudio/soulprodmusic-simple-logo-149190_074861e5.mp3';
const INTRO_AUDIO_VOLUME = 0.3;
const INTRO_FADE_OUT_MS = 1000;
const SPLASH_FADE_OUT_MS = 600;
const HOME_ENTER_OVERLAP_MS = 260;
const SPLASH_SEEN_KEY = 'magic_math_splash_seen_v3';

function hasSeenSplash(): boolean {
  try {
    return window.sessionStorage.getItem(SPLASH_SEEN_KEY) === INTRO_AUDIO_SRC;
  } catch {
    return false;
  }
}

function markSplashSeen(): void {
  try {
    window.sessionStorage.setItem(SPLASH_SEEN_KEY, INTRO_AUDIO_SRC);
  } catch {
    // Abaikan jika sessionStorage dibatasi
  }
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageId>('beranda');
  const [vakAnswers, setVakAnswers] = useState<Record<number, 'A' | 'B' | 'C'>>({});
  const [vakResult, setVakResult] = useState<VakResult | null>(null);
  const [studentIdentity, setStudentIdentity] = useState<StudentIdentity>(() =>
    loadStudentIdentity()
  );
  const [vakSubmitted, setVakSubmitted] = useState<boolean>(false);

  const [showSplash, setShowSplash] = useState<boolean>(() => !hasSeenSplash());
  const [splashClosing, setSplashClosing] = useState<boolean>(false);
  const [homeEntered, setHomeEntered] = useState<boolean>(() => hasSeenSplash());
  const [isAudioActive, setIsAudioActive] = useState<boolean>(false);
  const [isAudioMuted, setIsAudioMuted] = useState<boolean>(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeFrameRef = useRef<number | null>(null);
  const splashTimerRef = useRef<number | null>(null);
  const homeEnterTimerRef = useRef<number | null>(null);
  const pausedByVisibilityRef = useRef<boolean>(false);
  const isFadingOutRef = useRef<boolean>(false);

  const cancelFadeFrame = useCallback(() => {
    if (fadeFrameRef.current !== null) {
      window.cancelAnimationFrame(fadeFrameRef.current);
      fadeFrameRef.current = null;
    }
  }, []);

  const stopAudioImmediately = useCallback(() => {
    cancelFadeFrame();
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
      audio.volume = INTRO_AUDIO_VOLUME;
    }
    isFadingOutRef.current = false;
    pausedByVisibilityRef.current = false;
    setIsAudioActive(false);
  }, [cancelFadeFrame]);

  const fadeOutAndStopAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || audio.ended || isFadingOutRef.current) return;

    if (audio.paused || audio.muted || audio.volume <= 0) {
      stopAudioImmediately();
      return;
    }

    cancelFadeFrame();
    isFadingOutRef.current = true;
    pausedByVisibilityRef.current = false;

    const startVolume = audio.volume;
    const startTime = performance.now();

    const step = (now: number) => {
      const currentAudio = audioRef.current;
      if (!currentAudio || currentAudio.paused || currentAudio.ended) {
        stopAudioImmediately();
        return;
      }

      const progress = Math.min(1, (now - startTime) / INTRO_FADE_OUT_MS);
      currentAudio.volume = Math.max(0, startVolume * (1 - progress));

      if (progress < 1) {
        fadeFrameRef.current = window.requestAnimationFrame(step);
      } else {
        stopAudioImmediately();
      }
    };

    fadeFrameRef.current = window.requestAnimationFrame(step);
  }, [cancelFadeFrame, stopAudioImmediately]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [currentPage]);

  useEffect(() => {
    if (currentPage !== 'beranda' && isAudioActive) {
      fadeOutAndStopAudio();
    }
  }, [currentPage, isAudioActive, fadeOutAndStopAudio]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      const audio = audioRef.current;
      if (!audio) return;

      if (document.hidden) {
        if (isFadingOutRef.current) {
          stopAudioImmediately();
          return;
        }
        if (!audio.paused && !audio.ended) {
          pausedByVisibilityRef.current = true;
          audio.pause();
        }
      } else if (pausedByVisibilityRef.current) {
        pausedByVisibilityRef.current = false;
        if (!audio.ended && !isFadingOutRef.current && currentPage === 'beranda') {
          audio.play().catch(() => {
            setIsAudioActive(false);
          });
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [currentPage, stopAudioImmediately]);

  useEffect(() => {
    return () => {
      if (splashTimerRef.current !== null) {
        window.clearTimeout(splashTimerRef.current);
      }
      if (homeEnterTimerRef.current !== null) {
        window.clearTimeout(homeEnterTimerRef.current);
      }
      stopAudioImmediately();
    };
  }, [stopAudioImmediately]);

  const handleSplashStart = () => {
    markSplashSeen();

    if (!audioRef.current) {
      const audio = new Audio(INTRO_AUDIO_SRC);
      audio.loop = false;
      audio.preload = 'auto';
      audio.addEventListener('ended', () => {
        pausedByVisibilityRef.current = false;
        isFadingOutRef.current = false;
        setIsAudioActive(false);
      });
      audio.addEventListener('error', () => {
        pausedByVisibilityRef.current = false;
        isFadingOutRef.current = false;
        setIsAudioActive(false);
      });
      audioRef.current = audio;
    }

    const audio = audioRef.current;
    cancelFadeFrame();
    isFadingOutRef.current = false;
    pausedByVisibilityRef.current = false;
    audio.loop = false;
    audio.volume = INTRO_AUDIO_VOLUME;
    audio.muted = false;
    audio.currentTime = 0;
    setIsAudioMuted(false);
    setIsAudioActive(true);
    audio.play().catch(() => {
      setIsAudioActive(false);
    });

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      setShowSplash(false);
      setSplashClosing(false);
      setHomeEntered(true);
    } else {
      setSplashClosing(true);
      homeEnterTimerRef.current = window.setTimeout(() => {
        setHomeEntered(true);
        homeEnterTimerRef.current = null;
      }, HOME_ENTER_OVERLAP_MS);
      splashTimerRef.current = window.setTimeout(() => {
        setShowSplash(false);
        setSplashClosing(false);
        splashTimerRef.current = null;
      }, SPLASH_FADE_OUT_MS);
    }
  };

  const handleToggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    const nextMuted = !audio.muted;
    audio.muted = nextMuted;
    setIsAudioMuted(nextMuted);
  };

  const handleNavigate = (page: PageId) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleSaveVak = (answers: Record<number, 'A' | 'B' | 'C'>, result: VakResult) => {
    setVakAnswers(answers);
    setVakResult(result);
  };

  const handleResetVak = () => {
    setVakAnswers({});
    setVakResult(null);
    setVakSubmitted(false);
  };

  const isHome = currentPage === 'beranda';

  return (
    <div
      className={`relative flex min-h-screen flex-col overflow-x-clip text-[#0F172A] ${
        isHome
          ? 'bg-gradient-to-br from-[#E6F0FF] via-[#F7FAFC] to-[#FEF8E8]'
          : 'bg-gradient-to-br from-[#EBF2FF] via-[#F8FAFD] to-[#FEF8ED]'
      }`}
    >
      {showSplash && (
        <SplashScreen isClosing={splashClosing} onStart={handleSplashStart} />
      )}

      {!isHome && <ContentPageBackdrop />}
      <Navbar currentPage={currentPage} onNavigate={handleNavigate} />

      <main
        className={`relative z-10 mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-6xl flex-1 flex-col justify-center px-3.5 py-4 sm:px-6 sm:py-6 lg:px-8 ${
          isHome ? 'lg:py-8' : 'lg:pt-5 lg:pb-8'
        }`}
      >
        {!isHome && (
          <div className="mb-2.5 flex w-full items-center">
            <button
              type="button"
              onClick={() => handleNavigate('beranda')}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white/95 px-3 py-1.5 text-[13.5px] font-semibold text-[#334155] shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Kembali ke Beranda</span>
            </button>
          </div>
        )}

        {currentPage === 'beranda' && (
          <HomePage onNavigate={handleNavigate} entered={homeEntered} />
        )}
        {currentPage === 'petunjuk' && <GuidePage onNavigate={handleNavigate} />}
        {currentPage === 'tujuan' && <ObjectivesPage onNavigate={handleNavigate} />}
        {currentPage === 'tes' && (
          <VakTestPage
            answers={vakAnswers}
            vakResult={vakResult}
            identity={studentIdentity}
            isSubmitted={vakSubmitted}
            onSaveIdentity={setStudentIdentity}
            onMarkSubmitted={() => setVakSubmitted(true)}
            onSaveAnswers={handleSaveVak}
            onResetTest={handleResetVak}
            onNavigate={handleNavigate}
          />
        )}
        {currentPage === 'materi' && (
          <MaterialPage vakResult={vakResult} onNavigate={handleNavigate} />
        )}
        {currentPage === 'latihan' && (
          <ExercisesPage vakResult={vakResult} onNavigate={handleNavigate} />
        )}
        {currentPage === 'stem' && (
          <StemPage vakResult={vakResult} onNavigate={handleNavigate} />
        )}
        {currentPage === 'refleksi' && (
          <ReflectionPage
            vakResult={vakResult}
            identity={studentIdentity}
            onSaveIdentity={setStudentIdentity}
            onNavigate={handleNavigate}
          />
        )}
        {currentPage === 'profil' && <ProfilePage />}
      </main>

      {!showSplash && isAudioActive && (
        <button
          type="button"
          onClick={handleToggleMute}
          aria-label={isAudioMuted ? 'Nyalakan suara musik intro' : 'Bisukan musik intro'}
          aria-pressed={isAudioMuted}
          className="fixed right-5 bottom-5 z-40 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white/95 text-[#0F172A] shadow-[0_6px_18px_rgba(15,23,42,0.12)] backdrop-blur-sm transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          {isAudioMuted ? (
            <VolumeX className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Volume2 className="h-5 w-5 text-blue-600" aria-hidden="true" />
          )}
        </button>
      )}

      <footer className="relative z-10 border-t border-slate-200 bg-white py-4">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-center text-[15px] text-[#475569] sm:flex-row sm:px-6 sm:text-left lg:px-8 min-[1100px]:text-[14px]">
          <p className="font-semibold text-[#0F172A]">
            Magic Math, media pembelajaran operasi hitung matriks kelas XI SMA
          </p>
          <p>Pendidikan Matematika, Universitas Muhammadiyah Semarang</p>
        </div>
      </footer>
    </div>
  );
}
