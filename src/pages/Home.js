import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { gsap } from 'gsap';
import ScrollSmoother from 'gsap/ScrollSmoother';
import playImg from '../assets/images/icons/play.svg';
import trendUp from '../assets/images/icons/trend-up.svg';
import { GlassElement } from '../components/GlassElement/GlassElement';
import { useTranslation } from '../i18n/hooks/useTranslation';

const bgVideo = new URL('../assets/images/magas 2.webp', import.meta.url).href;

// ⚠️ مسیر نسبی داخل یک رشته‌ی ساده توسط Vite پردازش نمی‌شه؛ باید مثل بک‌گراند با new URL ساخته بشه
const VIDEO_SRC = new URL('../assets/images/magas.mp4', import.meta.url).href;

/* ---------------------------------- Icons --------------------------------- */

const PlayIcon = ({ className = '' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor" />
  </svg>
);

const PauseIcon = ({ className = '' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
    <rect x="6.5" y="5" width="4" height="14" rx="1" />
    <rect x="13.5" y="5" width="4" height="14" rx="1" />
  </svg>
);

const VolumeIcon = ({ className = '' }) => (
  <svg
    viewBox="0 0 24 24"
    className={className}
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M11 5 6.5 8.5H3v7h3.5L11 19V5Z" />
    <path d="M15.5 8.5a5 5 0 0 1 0 7" />
    <path d="M18.5 6a9 9 0 0 1 0 12" />
  </svg>
);

const MuteIcon = ({ className = '' }) => (
  <svg
    viewBox="0 0 24 24"
    className={className}
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M11 5 6.5 8.5H3v7h3.5L11 19V5Z" />
    <path d="m16 9.5 5 5" />
    <path d="m21 9.5-5 5" />
  </svg>
);

const ExpandIcon = ({ className = '', isFullscreen = false }) => (
  <svg
    viewBox="0 0 24 24"
    className={className}
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {isFullscreen ? (
      <>
        <path d="M9 4v5H4" />
        <path d="M15 4v5h5" />
        <path d="M9 20v-5H4" />
        <path d="M15 20v-5h5" />
      </>
    ) : (
      <>
        <path d="M4 9V4h5" />
        <path d="M20 9V4h-5" />
        <path d="M4 15v5h5" />
        <path d="M20 15v5h-5" />
      </>
    )}
  </svg>
);

const CloseIcon = ({ className = '' }) => (
  <svg
    viewBox="0 0 24 24"
    className={className}
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
  >
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

/* ------------------------------ Animation utils ---------------------------- */

const FULL_CLIP = 'inset(0px 0px 0px 0px round 0px)';

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(() => resolve()));

/**
 * clip-path ای که دقیقاً روی باکس بندانگشتی می‌نشیند.
 * - اندازه‌ها نسبت به خود overlay گرفته می‌شن (نه window) تا اسکرول‌بار خطا نندازه
 * - radius از خود thumb خونده می‌شه تا گوشه‌ها موقع شروع/پایان پرش نداشته باشن
 */
const getCollapsedClip = (overlay, thumb) => {
  const rect = thumb.getBoundingClientRect();
  const width = overlay.clientWidth;
  const height = overlay.clientHeight;
  const radius = parseFloat(getComputedStyle(thumb).borderTopLeftRadius) || 0;

  const top = Math.max(rect.top, 0);
  const right = Math.max(width - rect.right, 0);
  const bottom = Math.max(height - rect.bottom, 0);
  const left = Math.max(rect.left, 0);

  return `inset(${top}px ${right}px ${bottom}px ${left}px round ${radius}px)`;
};

// خروج از fullscreen و صبر تا ابعاد viewport واقعاً تغییر کنه (وگرنه انیمیشن بسته‌شدن می‌پره)
const exitFullscreenAndSettle = async () => {
  await new Promise((resolve) => {
    let timer;
    const done = () => {
      document.removeEventListener('fullscreenchange', done);
      clearTimeout(timer);
      resolve();
    };
    timer = setTimeout(done, 700);
    document.addEventListener('fullscreenchange', done);
    Promise.resolve(document.exitFullscreen?.()).catch(done);
  });
  await nextFrame();
  await nextFrame();
};

/* ------------------------------ Showreel player ---------------------------- */
/**
 * پلیر، state ویدیو (زمان، پخش، ...) رو داخل خودش نگه می‌داره؛
 * پس با هر timeupdate فقط همین کامپوننت رندر می‌شه و صفحه‌ی Home
 * (که GlassElement سنگین داره) اصلاً دوباره رندر نمی‌شه.
 */
const ShowreelPlayer = forwardRef(function ShowreelPlayer({ thumbRef }, ref) {
  const { t, dir } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [controlsVisible, setControlsVisible] = useState(true);

  const overlayRef = useRef(null);
  const innerRef = useRef(null);
  const videoRef = useRef(null);
  const hideTimerRef = useRef(null);
  const tlRef = useRef(null); // تایم‌لاین فعال (باز یا بسته شدن)
  const openRef = useRef(false); // منبع حقیقت برای باز/بسته بودن (بدون تأخیر state)
  const readyRef = useRef(false); // یعنی انیمیشن باز شدن به حد کافی جلو رفته و کنترل‌ها مجازن
  const seqRef = useRef(0); // جلوگیری از تداخل close (async) با open بعدی
  const warmedRef = useRef(false);
  const lockRef = useRef(null);

  /* ------------------------------ video helpers ----------------------------- */

  // ویدیو رو قبل از کلیک (hover / touch) شروع به بارگذاری می‌کنیم
  // تا شبکه و دیکود با خود انیمیشن رقابت نکنن
  const warmUp = useCallback(() => {
    const video = videoRef.current;
    if (!video || warmedRef.current) return;
    warmedRef.current = true;
    video.preload = 'auto';
    video.load();
  }, []);

  const playVideo = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const attempt = video.play();
    if (attempt && typeof attempt.catch === 'function') {
      // اگر مرورگر اجازه پخش با صدا نداد، بی‌صدا پخش می‌کنیم
      attempt.catch(() => {
        video.muted = true;
        setIsMuted(true);
        video.play().catch(() => {});
      });
    }
  }, []);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) playVideo();
    else video.pause();
  }, [playVideo]);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    if (!video.muted && video.volume === 0) video.volume = 1;
    setIsMuted(video.muted);
  }, []);

  const seekBy = useCallback((seconds) => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration)) return;
    video.currentTime = Math.min(Math.max(video.currentTime + seconds, 0), video.duration);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      overlayRef.current?.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  /* ------------------------------- scroll lock ------------------------------ */

  const lockScroll = useCallback(() => {
    if (lockRef.current) return;
    const { body, documentElement } = document;
    lockRef.current = {
      body: body.style.overflow,
      html: documentElement.style.overflow,
      smoother: ScrollSmoother.get(),
    };
    body.style.overflow = 'hidden';
    documentElement.style.overflow = 'hidden';
    // ScrollSmoother باید موقتاً pause بشه
    lockRef.current.smoother?.paused(true);
  }, []);

  const unlockScroll = useCallback(() => {
    const saved = lockRef.current;
    if (!saved) return;
    document.body.style.overflow = saved.body;
    document.documentElement.style.overflow = saved.html;
    saved.smoother?.paused(false);
    lockRef.current = null;
  }, []);

  /* --------------------------- controls auto hide --------------------------- */

  const scheduleHide = useCallback(() => {
    clearTimeout(hideTimerRef.current);
    if (videoRef.current && !videoRef.current.paused) {
      hideTimerRef.current = setTimeout(() => setControlsVisible(false), 2600);
    }
  }, []);

  const handleActivity = useCallback(() => {
    if (!readyRef.current) return; // وسط انیمیشن باز شدن کنترل‌ها رو زودتر نشون نده
    setControlsVisible(true);
    scheduleHide();
  }, [scheduleHide]);

  useEffect(() => {
    if (!isOpen) {
      clearTimeout(hideTimerRef.current);
      return;
    }
    if (isPlaying) {
      scheduleHide();
    } else {
      clearTimeout(hideTimerRef.current);
      if (readyRef.current) setControlsVisible(true);
    }
  }, [isOpen, isPlaying, scheduleHide]);

  /* ----------------------------- open / close anim --------------------------- */

  const setInteractive = (overlay, on) => {
    overlay.inert = !on;
    overlay.setAttribute('aria-hidden', String(!on));
  };

  const open = useCallback(() => {
    const overlay = overlayRef.current;
    const inner = innerRef.current;
    const thumb = thumbRef.current;
    if (!overlay || !inner || !thumb || openRef.current) return;

    openRef.current = true;
    readyRef.current = false;
    seqRef.current += 1;

    // ⚠️ اندازه‌گیری باید قبل از قفل اسکرول و هر تغییر layout انجام بشه
    const collapsed = getCollapsedClip(overlay, thumb);
    const wasHidden = overlay.style.visibility !== 'visible';

    tlRef.current?.kill();

    warmUp();
    lockScroll();
    setInteractive(overlay, true);
    setIsOpen(true);
    setControlsVisible(false); // کنترل‌ها بعد از جا افتادن انیمیشن میان
    playVideo(); // باید داخل همون gesture کاربر صدا زده بشه

    const header = document.querySelector('header');

    // اگر وسط انیمیشن بسته‌شدن دوباره باز شد، از همون حالت فعلی ادامه می‌دیم (بدون پرش)
    if (wasHidden) {
      gsap.set(overlay, { clipPath: collapsed, opacity: 0 });
      gsap.set(inner, { scale: 1.15 });
    }
    gsap.set(overlay, { visibility: 'visible', pointerEvents: 'auto', willChange: 'clip-path' });
    gsap.set(inner, { willChange: 'transform' });

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set([overlay, inner], { willChange: 'auto' });
      },
    });

    tl.to(overlay, { clipPath: FULL_CLIP, duration: 0.9, ease: 'power4.inOut' }, 0)
      .to(inner, { scale: 1, duration: 1.2, ease: 'power3.out' }, 0)
      .to(overlay, { opacity: 1, duration: 0.45, ease: 'power1.out' }, 0)
      .call(
        () => {
          readyRef.current = true;
          setControlsVisible(true);
          scheduleHide();
        },
        null,
        0.6
      );

    if (header) tl.to(header, { opacity: 0, duration: 0.35, ease: 'power1.out' }, 0);

    tlRef.current = tl;
  }, [thumbRef, warmUp, lockScroll, playVideo, scheduleHide]);

  const close = useCallback(async () => {
    const overlay = overlayRef.current;
    const inner = innerRef.current;
    const thumb = thumbRef.current;
    if (!overlay || !inner || !thumb || !openRef.current) return;

    openRef.current = false;
    readyRef.current = false;
    const seq = ++seqRef.current;

    clearTimeout(hideTimerRef.current);
    videoRef.current?.pause();
    setControlsVisible(false);
    setIsOpen(false);
    setInteractive(overlay, false);
    gsap.set(overlay, { pointerEvents: 'none' });

    // اول از fullscreen خارج می‌شیم، بعد مقصد انیمیشن رو اندازه می‌گیریم
    if (document.fullscreenElement) {
      await exitFullscreenAndSettle();
      if (seq !== seqRef.current) return; // وسط راه دوباره open شد
    }

    const collapsed = getCollapsedClip(overlay, thumb);
    const header = document.querySelector('header');

    tlRef.current?.kill();
    gsap.set(overlay, { willChange: 'clip-path' });
    gsap.set(inner, { willChange: 'transform' });

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(overlay, {
          visibility: 'hidden',
          pointerEvents: 'none',
          willChange: 'auto',
          opacity: 1,
        });
        gsap.set(inner, { clearProps: 'transform,willChange' });
        unlockScroll();
      },
    });

    // ویدیو همزمان با کوچیک شدن، توی باکس اصلی (شیشه‌ای) حل می‌شه؛
    // پس باکس از همون ابتدای انیمیشن زیرش دیده می‌شه و آخرش هیچ پرشی نداره
    tl.to(overlay, { clipPath: collapsed, duration: 0.7, ease: 'power3.inOut' }, 0)
      .to(inner, { scale: 1.1, duration: 0.7, ease: 'power3.inOut' }, 0)
      .to(overlay, { opacity: 0, duration: 0.5, ease: 'power1.in' }, 0.15);

    if (header) tl.to(header, { opacity: 1, duration: 0.4, ease: 'power1.in' }, 0.3);

    tlRef.current = tl;
  }, [thumbRef, unlockScroll]);

  useImperativeHandle(ref, () => ({ open, close, warmUp }), [open, close, warmUp]);

  /* ------------------------------ keyboard nav ------------------------------ */

  useEffect(() => {
    if (!isOpen) return undefined;

    const onKeyDown = (event) => {
      const tag = event.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      switch (event.key) {
        case 'Escape':
          close();
          break;
        case ' ':
        case 'k':
          event.preventDefault();
          togglePlay();
          break;
        case 'ArrowRight':
          event.preventDefault();
          seekBy(dir === 'rtl' ? -5 : 5);
          break;
        case 'ArrowLeft':
          event.preventDefault();
          seekBy(dir === 'rtl' ? 5 : -5);
          break;
        case 'm':
        case 'M':
          toggleMute();
          break;
        case 'f':
        case 'F':
          toggleFullscreen();
          break;
        default:
          break;
      }
      handleActivity();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, close, togglePlay, seekBy, toggleMute, toggleFullscreen, handleActivity, dir]);

  /* ------------------------------- fullscreen ------------------------------- */

  useEffect(() => {
    const onFullscreenChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  /* ------------------------------ mount / cleanup --------------------------- */

  // قبل از اولین paint، overlay غیرتعاملی بشه
  useLayoutEffect(() => {
    if (overlayRef.current) overlayRef.current.inert = true;
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    return () => {
      clearTimeout(hideTimerRef.current);
      tlRef.current?.kill();
      video?.pause();
      unlockScroll();
      const header = document.querySelector('header');
      if (header) gsap.set(header, { opacity: 1 });
    };
  }, [unlockScroll]);

  const progress = duration > 0 ? Math.min((currentTime / duration) * 100, 100) : 0;

  const handleSeek = useCallback((event) => {
    const value = Number(event.target.value);
    const video = videoRef.current;

    if (!video) return;

    video.currentTime = value;
    setCurrentTime(value);
  }, []);

  /* ---------------------------------- view ---------------------------------- */

  return createPortal(
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label={t('home.videoPlayerAria')}
      aria-hidden="true"
      onMouseMove={handleActivity}
      onTouchStart={handleActivity}
      className={`pointer-events-none invisible fixed inset-0 z-[9999] select-none bg-black ${
        controlsVisible ? '' : 'cursor-none'
      }`}
    >
      <div ref={innerRef} className="relative h-full w-full overflow-hidden bg-black">
        <video
          ref={videoRef}
          src={VIDEO_SRC}
          poster={bgVideo}
          preload="none"
          playsInline
          onClick={togglePlay}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={(event) => {
            setIsPlaying(false);
            event.currentTarget.currentTime = 0;
            setCurrentTime(0);
          }}
          onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
          onLoadedMetadata={(event) => {
            const video = event.currentTarget;
            setDuration(Number.isFinite(video.duration) ? video.duration : 0);
            setCurrentTime(video.currentTime);
          }}
          onDurationChange={(event) => {
            const value = event.currentTarget.duration;
            setDuration(Number.isFinite(value) ? value : 0);
          }}
          onVolumeChange={(event) => setIsMuted(event.currentTarget.muted)}
          className="h-full w-full cursor-pointer object-cover"
        />

        {/* vignette */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-black/65" />

        {/* Top bar */}
        <div
          className={`absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-4 p-4 transition-opacity duration-500 sm:p-6 lg:p-[47px] ${
            controlsVisible ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        >
          <div className="min-w-0">
            <p className="font-Neue-Montreal-Medium text-[10px] uppercase tracking-[0.35em] text-white/60 sm:text-[11px]">
              {t('home.showreel')}
            </p>
            <h2 className="mt-1 truncate font-Neue-Montreal-Bold text-base uppercase tracking-3pct text-white sm:text-xl lg:text-2xl">
              {t('home.showreelTitle')}
            </h2>
          </div>

          <button
            type="button"
            onClick={close}
            aria-label={t('home.closeVideoAria')}
            className="flex shrink-0 items-center gap-2 rounded-full border border-white/15 bg-black/30 px-3 py-2.5 text-xs text-white backdrop-blur-md transition-colors hover:bg-black/50 sm:px-4 sm:text-sm"
          >
            <span className="hidden font-Neue-Montreal-Bold sm:inline">{t('common.close')}</span>
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        {/* Center play (when paused) */}
        {!isPlaying && controlsVisible && (
          <button
            type="button"
            onClick={togglePlay}
            aria-label={t('home.playVideoAria')}
            className="absolute inset-0 z-10 flex items-center justify-center"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/40 bg-black/30 text-white backdrop-blur-sm transition-transform duration-300 hover:scale-105 sm:h-16 sm:w-16">
              <PlayIcon
                className={`h-6 w-6 sm:h-7 sm:w-7 ${
                  dir === 'rtl' ? '-translate-x-[2px]' : 'translate-x-[2px]'
                }`}
              />
            </span>
          </button>
        )}

        {/* Bottom Player Controls - Figma Design */}

        <div
          className={`absolute inset-x-0 bottom-0 z-20 transition-all duration-500 ${
            controlsVisible
              ? 'translate-y-0 opacity-100'
              : 'pointer-events-none translate-y-5 opacity-0'
          }`}
        >
          <div className="flex h-[91px] w-full items-center justify-center px-4 py-4 sm:px-6 lg:px-10">
            <div className="flex w-full items-center justify-center gap-4 sm:gap-[30px]">
              {/* Play / Pause */}

              <div className="flex shrink-0 items-center justify-center">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? t('home.pauseVideoAria') : t('home.playVideoAria')}
                  className="flex h-12 w-12 shrink-0 items-center justify-center text-white transition-opacity duration-200 hover:opacity-70"
                >
                  {isPlaying ? <PauseIcon className="h-6 w-6" /> : <PlayIcon className="h-6 w-6" />}
                </button>
              </div>

              {/* Right Side Controllers */}

              <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-5">
                {/* Progress Timeline */}
                <div className="flex min-w-0 flex-1 items-center">
                  <input
                    type="range"
                    min={0}
                    max={duration || 100}
                    step={0.1}
                    value={duration ? Math.min(currentTime, duration) : 0}
                    onChange={handleSeek}
                    aria-label={t('home.videoProgressAria')}
                    className="player-timeline h-[3px] w-full cursor-pointer appearance-none rounded-full outline-none [&::-moz-range-thumb]:h-[12px] [&::-moz-range-thumb]:w-[12px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:shadow-[0_0_8px_rgba(255,255,255,0.4)] [&::-webkit-slider-thumb]:h-[12px] [&::-webkit-slider-thumb]:w-[12px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-0 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-[0_0_8px_rgba(255,255,255,0.4)]"
                    style={{
                      background: `linear-gradient(
                        to ${dir === 'rtl' ? 'left' : 'right'},
                        #FFFFFF 0%,
                        #FFFFFF ${progress}%,
                        #D9D9D9 ${progress}%,
                        #D9D9D9 100%
                      )`,
                    }}
                  />
                </div>

                {/* Mute Button */}

                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={isMuted ? t('home.unmuteVideoAria') : t('home.muteVideoAria')}
                  className="flex h-12 w-12 shrink-0 items-center justify-center text-white transition-opacity duration-200 hover:opacity-60"
                >
                  {isMuted ? <MuteIcon className="h-6 w-6" /> : <VolumeIcon className="h-6 w-6" />}
                </button>

                {/* Fullscreen Button */}

                <button
                  type="button"
                  onClick={toggleFullscreen}
                  aria-label={
                    isFullscreen ? t('home.exitFullscreenAria') : t('home.enterFullscreenAria')
                  }
                  className="flex h-12 w-12 shrink-0 items-center justify-center text-white transition-opacity duration-200 hover:opacity-60"
                >
                  <ExpandIcon className="h-6 w-6" isFullscreen={isFullscreen} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
});

/* ---------------------------------- Page ---------------------------------- */

export default function Home() {
  const { t, dir } = useTranslation();
  const thumbRef = useRef(null);
  const playerRef = useRef(null);

  const warmUpPlayer = () => playerRef.current?.warmUp();

  return (
    <div className="relative h-screen overflow-hidden">
      {/* ✅ Responsive background image */}
      <img
        src={bgVideo}
        alt={t('home.heroImageAlt')}
        className="h-full w-full object-cover"
        width={1920}
        height={1080}
        loading="lazy"
        decoding="async"
        fetchPriority="low"
      />

      {/* ✅ Overlay content */}
      <div className="absolute top-0 z-10 flex h-screen w-full flex-col items-center justify-center gap-4 text-center sm:gap-10">
        <h1 className="max-w-2xl px-5 font-Neue-Montreal-Bold text-4xl uppercase tracking-3pct text-white sm:text-5xl lg:max-w-[1100px] lg:text-6xl xl:text-8xl">
          {t('home.heroTitle')}
        </h1>

        <button
          className="flex h-[35px] w-[115px] cursor-pointer items-center justify-center rounded-3xl font-Neue-Montreal-Regular text-xs text-white sm:h-[43px] sm:w-[135px] sm:text-sm xl:h-[45px] xl:w-[157px] xl:text-base"
          aria-label={t('home.exploreProjectsAria')}
        >
          <GlassElement
            width={100}
            height={100}
            radius={50}
            depth={10}
            blur={3}
            center="flex"
            chromaticAberration={5}
          >
            {t('home.exploreNow')}
            <img
              src={trendUp}
              className="ms-2 mt-0.5 w-2 dir-flip xl:w-3"
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
            />
          </GlassElement>
        </button>

        {/* ✅ Video preview box */}
        <button
          ref={thumbRef}
          type="button"
          onClick={() => playerRef.current?.open()}
          onPointerEnter={warmUpPlayer}
          onFocus={warmUpPlayer}
          onTouchStart={warmUpPlayer}
          aria-label={t('home.watchShowreelAria')}
          className="group absolute bottom-4 end-4 z-30 cursor-pointer overflow-hidden rounded-[38px] text-start sm:bottom-5 xl:bottom-6 xl:end-6 xl:w-[320px]"
        >
          <GlassElement
            height={100}
            width={100}
            radius={38}
            depth={10}
            center="flex"
            blur={4}
            chromaticAberration={2}
          >
            <div className="flex items-center justify-between p-1.5 sm:p-2">
              <div className="relative shrink-0 overflow-hidden rounded-[30px]">
                <img
                  src={bgVideo}
                  className="h-[92px] w-[146px] object-cover sm:h-[104px] sm:w-[160px] xl:h-[107.5px] xl:w-[206px]"
                  alt={t('home.videoPreviewAlt')}
                  loading="lazy"
                  decoding="async"
                  fetchPriority="low"
                />

                {/* hover play hint */}
                <span className="absolute inset-0 flex items-center justify-center bg-black/25 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-black">
                    <PlayIcon
                      className={`h-5 w-5 ${dir === 'rtl' ? '-translate-x-[1px]' : 'translate-x-[1px]'}`}
                    />
                  </span>
                </span>
              </div>

              {/* ✅ Right text section */}
              <div className="hidden h-[107.5px] flex-col justify-between px-2 xl:flex">
                <p className="font-Neue-Montreal-Medium text-xl leading-snug text-white">
                  {t('home.discoverFullVideo')}
                </p>
                <span className="mb-1 flex h-8 w-8 items-center justify-center self-end rounded-full bg-black">
                  <img src={playImg} alt="" className="h-4 w-4" loading="lazy" decoding="async" />
                </span>
              </div>
            </div>
          </GlassElement>
        </button>
      </div>

      {/* ✅ Fullscreen player (خودش با portal توی body رندر می‌شه) */}
      <ShowreelPlayer ref={playerRef} thumbRef={thumbRef} />
    </div>
  );
}
