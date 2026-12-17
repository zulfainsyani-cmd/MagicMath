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

const INTRO_AUDIO_SRC = '/audio/intro.mp3';
const BGM_AUDIO_SRC = '/audio/latar.mp3';
const INTRO_AUDIO_VOLUME = 0.3;
const BGM_AUDIO_VOLUME = 0.12;
const BGM_INTRO_OVERLAP_DELAY_MS = 5500;
const BGM_INITIAL_FADE_IN_MS = 2000;
const BGM_RETURN_FADE_IN_MS = 1500;
const MUSIC_FADE_OUT_MS = 1000;
const SPLASH_FADE_OUT_MS = 600;
const HOME_ENTER_OVERLAP_MS = 260;
const SPLASH_SEEN_KEY = 'magic_math_splash_seen_v3';
const MUSIC_MUTE_STORAGE_KEY = 'magic_math_music_muted_v1';

function hasSeenSplash(): boolean {
  try {
    return window.sessionStorage.getItem(SPLASH_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

function markSplashSeen(): void {
  try {
    window.sessionStorage.setItem(SPLASH_SEEN_KEY, '1');
  } catch {
    // Abaikan jika sessionStorage dibatasi
  }
}

function loadMusicMuted(): boolean {
  try {
    return window.localStorage.getItem(MUSIC_MUTE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function saveMusicMuted(muted: boolean): void {
  try {
    window.localStorage.setItem(MUSIC_MUTE_STORAGE_KEY, muted ? 'true' : 'false');
  } catch {
    // Abaikan jika localStorage dibatasi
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
  const [isAudioMuted, setIsAudioMuted] = useState<boolean>(() => loadMusicMuted());

  const introAudioRef = useRef<HTMLAudioElement | null>(null);
  const bgmAudioRef = useRef<HTMLAudioElement | null>(null);
  const introFadeFrameRef = useRef<number | null>(null);
  const bgmFadeFrameRef = useRef<number | null>(null);
  const bgmDelayTimerRef = useRef<number | null>(null);
  const bgmScheduledTargetAtRef = useRef<number | null>(null);
  const remainingBgmDelayRef = useRef<number | null>(null);
  const splashTimerRef = useRef<number | null>(null);
  const homeEnterTimerRef = useRef<number | null>(null);
  const pausedByVisibilityRef = useRef<{ intro: boolean; bgm: boolean }>({
    intro: false,
    bgm: false,
  });
  const isFadingOutRef = useRef<boolean>(false);

  const currentPageRef = useRef<PageId>(currentPage);
  const prevPageRef = useRef<PageId>(currentPage);
  const showSplashRef = useRef<boolean>(showSplash);
  const isMutedRef = useRef<boolean>(isAudioMuted);

  const cancelFadeFrame = useCallback((frameRef: { current: number | null }) => {
    if (frameRef.current !== null) {
      window.cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
  }, []);

  const clearBgmDelayTimer = useCallback(() => {
    if (bgmDelayTimerRef.current !== null) {
      window.clearTimeout(bgmDelayTimerRef.current);
      bgmDelayTimerRef.current = null;
    }
  }, []);

  const animateVolume = useCallback(
    (
      audio: HTMLAudioElement,
      frameRef: { current: number | null },
      fromVolume: number,
      toVolume: number,
      durationMs: number,
      onComplete?: () => void
    ) => {
      cancelFadeFrame(frameRef);

      if (durationMs <= 0) {
        audio.volume = Math.max(0, Math.min(1, toVolume));
        onComplete?.();
        return;
      }

      const startTime = performance.now();

      const step = (now: number) => {
        if (audio.paused || audio.ended) {
          frameRef.current = null;
          onComplete?.();
          return;
        }

        const progress = Math.min(1, (now - startTime) / durationMs);
        const nextVolume = fromVolume + (toVolume - fromVolume) * progress;
        audio.volume = Math.max(0, Math.min(1, nextVolume));

        if (progress < 1) {
          frameRef.current = window.requestAnimationFrame(step);
        } else {
          frameRef.current = null;
          onComplete?.();
        }
      };

      frameRef.current = window.requestAnimationFrame(step);
    },
    [cancelFadeFrame]
  );

  const getOrCreateIntroAudio = useCallback((): HTMLAudioElement => {
    if (!introAudioRef.current) {
      const audio = new Audio(INTRO_AUDIO_SRC);
      audio.loop = false;
      audio.preload = 'auto';
      audio.volume = INTRO_AUDIO_VOLUME;
      introAudioRef.current = audio;
    }
    return introAudioRef.current;
  }, []);

  const getOrCreateBgmAudio = useCallback((): HTMLAudioElement => {
    if (!bgmAudioRef.current) {
      const audio = new Audio(BGM_AUDIO_SRC);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0;
      bgmAudioRef.current = audio;
    }
    return bgmAudioRef.current;
  }, []);

  const stopAllMusicImmediately = useCallback(() => {
    clearBgmDelayTimer();
    bgmScheduledTargetAtRef.current = null;
    remainingBgmDelayRef.current = null;
    cancelFadeFrame(introFadeFrameRef);
    cancelFadeFrame(bgmFadeFrameRef);
    pausedByVisibilityRef.current = { intro: false, bgm: false };
    isFadingOutRef.current = false;

    const intro = introAudioRef.current;
    if (intro) {
      intro.pause();
      intro.currentTime = 0;
      intro.volume = INTRO_AUDIO_VOLUME;
    }

    const bgm = bgmAudioRef.current;
    if (bgm) {
      bgm.pause();
      bgm.currentTime = 0;
      bgm.volume = 0;
    }
  }, [cancelFadeFrame, clearBgmDelayTimer]);

  const startBgmWithFadeIn = useCallback(
    (fadeDurationMs: number) => {
      if (
        currentPageRef.current !== 'beranda' ||
        isMutedRef.current ||
        document.hidden
      ) {
        return;
      }

      clearBgmDelayTimer();
      bgmScheduledTargetAtRef.current = null;
      remainingBgmDelayRef.current = null;
      isFadingOutRef.current = false;
      pausedByVisibilityRef.current.bgm = false;

      const bgm = getOrCreateBgmAudio();
      cancelFadeFrame(bgmFadeFrameRef);
      bgm.loop = true;
      bgm.muted = false;

      const startVol = bgm.paused ? 0 : Math.min(bgm.volume, BGM_AUDIO_VOLUME);
      if (bgm.paused) {
        bgm.volume = 0;
      }

      bgm
        .play()
        .then(() => {
          if (
            currentPageRef.current !== 'beranda' ||
            isMutedRef.current ||
            document.hidden ||
            isFadingOutRef.current
          ) {
            return;
          }
          animateVolume(
            bgm,
            bgmFadeFrameRef,
            startVol,
            BGM_AUDIO_VOLUME,
            fadeDurationMs
          );
        })
        .catch(() => {
          // Abaikan jika browser memblokir pemutaran otomatis tanpa interaksi
        });
    },
    [animateVolume, cancelFadeFrame, clearBgmDelayTimer, getOrCreateBgmAudio]
  );

  const scheduleBgmAfterIntro = useCallback(
    (delayMs: number) => {
      clearBgmDelayTimer();
      bgmScheduledTargetAtRef.current = performance.now() + delayMs;
      bgmDelayTimerRef.current = window.setTimeout(() => {
        bgmDelayTimerRef.current = null;
        bgmScheduledTargetAtRef.current = null;
        startBgmWithFadeIn(BGM_INITIAL_FADE_IN_MS);
      }, delayMs);
    },
    [clearBgmDelayTimer, startBgmWithFadeIn]
  );

  const fadeOutAndStopAllMusic = useCallback(() => {
    clearBgmDelayTimer();
    bgmScheduledTargetAtRef.current = null;
    remainingBgmDelayRef.current = null;
    pausedByVisibilityRef.current = { intro: false, bgm: false };

    const intro = introAudioRef.current;
    const bgm = bgmAudioRef.current;

    const introPlaying = Boolean(intro && !intro.paused && !intro.ended && intro.volume > 0);
    const bgmPlaying = Boolean(bgm && !bgm.paused && !bgm.ended && bgm.volume > 0);

    if (!introPlaying && !bgmPlaying) {
      stopAllMusicImmediately();
      return;
    }

    if (!introPlaying && intro) {
      intro.pause();
      intro.currentTime = 0;
      intro.volume = INTRO_AUDIO_VOLUME;
    }

    if (!bgmPlaying && bgm) {
      bgm.pause();
      bgm.currentTime = 0;
      bgm.volume = 0;
    }

    if (isFadingOutRef.current) return;
    isFadingOutRef.current = true;

    let activeFades = (introPlaying ? 1 : 0) + (bgmPlaying ? 1 : 0);
    const handleSingleTrackDone = () => {
      activeFades -= 1;
      if (activeFades <= 0 && isFadingOutRef.current) {
        isFadingOutRef.current = false;
      }
    };

    if (introPlaying && intro) {
      animateVolume(
        intro,
        introFadeFrameRef,
        intro.volume,
        0,
        MUSIC_FADE_OUT_MS,
        () => {
          intro.pause();
          intro.currentTime = 0;
          intro.volume = INTRO_AUDIO_VOLUME;
          handleSingleTrackDone();
        }
      );
    }

    if (bgmPlaying && bgm) {
      animateVolume(
        bgm,
        bgmFadeFrameRef,
        bgm.volume,
        0,
        MUSIC_FADE_OUT_MS,
        () => {
          if (isFadingOutRef.current) {
            bgm.pause();
            bgm.currentTime = 0;
            bgm.volume = 0;
          }
          handleSingleTrackDone();
        }
      );
    }
  }, [animateVolume, clearBgmDelayTimer, stopAllMusicImmediately]);

  useEffect(() => {
    showSplashRef.current = showSplash;
  }, [showSplash]);

  useEffect(() => {
    isMutedRef.current = isAudioMuted;
  }, [isAudioMuted]);

  useEffect(() => {
    currentPageRef.current = currentPage;
    window.scrollTo({ top: 0, behavior: 'instant' });

    const prevPage = prevPageRef.current;
    prevPageRef.current = currentPage;

    if (currentPage !== 'beranda') {
      fadeOutAndStopAllMusic();
      return;
    }

    if (prevPage !== 'beranda' && !showSplashRef.current && !isMutedRef.current) {
      cancelFadeFrame(introFadeFrameRef);
      const intro = introAudioRef.current;
      if (intro) {
        intro.pause();
        intro.currentTime = 0;
        intro.volume = INTRO_AUDIO_VOLUME;
      }
      startBgmWithFadeIn(BGM_RETURN_FADE_IN_MS);
    }
  }, [currentPage, cancelFadeFrame, fadeOutAndStopAllMusic, startBgmWithFadeIn]);

  useEffect(() => {
    if (!showSplash && currentPage === 'beranda' && !isAudioMuted) {
      startBgmWithFadeIn(BGM_RETURN_FADE_IN_MS);
    }
    // Hanya dijalankan saat mount jika splash sudah pernah dilewati di sesi ini
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const handleVisibilityChange = () => {
      const intro = introAudioRef.current;
      const bgm = bgmAudioRef.current;

      if (document.hidden) {
        if (isFadingOutRef.current) {
          stopAllMusicImmediately();
          return;
        }

        if (bgmDelayTimerRef.current !== null && bgmScheduledTargetAtRef.current !== null) {
          remainingBgmDelayRef.current = Math.max(
            0,
            bgmScheduledTargetAtRef.current - performance.now()
          );
          clearBgmDelayTimer();
          bgmScheduledTargetAtRef.current = null;
        }

        if (intro && !intro.paused && !intro.ended) {
          cancelFadeFrame(introFadeFrameRef);
          pausedByVisibilityRef.current.intro = true;
          intro.pause();
        }

        if (bgm && !bgm.paused && !bgm.ended) {
          cancelFadeFrame(bgmFadeFrameRef);
          pausedByVisibilityRef.current.bgm = true;
          bgm.pause();
        }
        return;
      }

      const { intro: shouldResumeIntro, bgm: shouldResumeBgm } = pausedByVisibilityRef.current;
      pausedByVisibilityRef.current = { intro: false, bgm: false };

      if (
        currentPageRef.current !== 'beranda' ||
        isMutedRef.current ||
        isFadingOutRef.current
      ) {
        remainingBgmDelayRef.current = null;
        return;
      }

      if (shouldResumeIntro && intro && !intro.ended) {
        intro.volume = INTRO_AUDIO_VOLUME;
        intro.play().catch(() => {});
      }

      if (remainingBgmDelayRef.current !== null) {
        const remainingDelay = remainingBgmDelayRef.current;
        remainingBgmDelayRef.current = null;
        scheduleBgmAfterIntro(remainingDelay);
      }

      if (shouldResumeBgm && bgm && !bgm.ended) {
        bgm
          .play()
          .then(() => {
            if (
              currentPageRef.current !== 'beranda' ||
              isMutedRef.current ||
              document.hidden ||
              isFadingOutRef.current
            ) {
              return;
            }
            const resumeDuration =
              bgm.volume < BGM_AUDIO_VOLUME * 0.95 ? BGM_RETURN_FADE_IN_MS : 200;
            animateVolume(
              bgm,
              bgmFadeFrameRef,
              bgm.volume,
              BGM_AUDIO_VOLUME,
              resumeDuration
            );
          })
          .catch(() => {});
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [
    animateVolume,
    cancelFadeFrame,
    clearBgmDelayTimer,
    scheduleBgmAfterIntro,
    stopAllMusicImmediately,
  ]);

  useEffect(() => {
    return () => {
      if (splashTimerRef.current !== null) {
        window.clearTimeout(splashTimerRef.current);
      }
      if (homeEnterTimerRef.current !== null) {
        window.clearTimeout(homeEnterTimerRef.current);
      }
      stopAllMusicImmediately();
    };
  }, [stopAllMusicImmediately]);

  const handleSplashStart = () => {
    markSplashSeen();
    showSplashRef.current = false;

    if (!isMutedRef.current) {
      isFadingOutRef.current = false;
      pausedByVisibilityRef.current = { intro: false, bgm: false };
      clearBgmDelayTimer();
      bgmScheduledTargetAtRef.current = null;
      remainingBgmDelayRef.current = null;

      const intro = getOrCreateIntroAudio();
      cancelFadeFrame(introFadeFrameRef);
      intro.loop = false;
      intro.muted = false;
      intro.volume = INTRO_AUDIO_VOLUME;
      intro.currentTime = 0;

      const bgm = getOrCreateBgmAudio();
      cancelFadeFrame(bgmFadeFrameRef);
      bgm.pause();
      bgm.currentTime = 0;
      bgm.volume = 0;

      const scheduleOrDeferBgm = () => {
        if (
          currentPageRef.current !== 'beranda' ||
          isMutedRef.current ||
          isFadingOutRef.current
        ) {
          return;
        }
        if (document.hidden) {
          remainingBgmDelayRef.current = BGM_INTRO_OVERLAP_DELAY_MS;
          return;
        }
        scheduleBgmAfterIntro(BGM_INTRO_OVERLAP_DELAY_MS);
      };

      intro
        .play()
        .then(scheduleOrDeferBgm)
        .catch(scheduleOrDeferBgm);
    }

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
    const nextMuted = !isMutedRef.current;
    isMutedRef.current = nextMuted;
    setIsAudioMuted(nextMuted);
    saveMusicMuted(nextMuted);

    if (nextMuted) {
      stopAllMusicImmediately();
      return;
    }

    if (
      currentPageRef.current === 'beranda' &&
      !showSplashRef.current &&
      !document.hidden
    ) {
      startBgmWithFadeIn(BGM_RETURN_FADE_IN_MS);
    }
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

      {isHome && !showSplash && (
        <button
          type="button"
          onClick={handleToggleMute}
          aria-label={isAudioMuted ? 'Nyalakan musik latar' : 'Bisukan musik latar'}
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
