import React, { useRef, useEffect, useState, useMemo, useCallback } from 'react';
import { GlassElement } from '../components/GlassElement/GlassElement';
import adobe from '../assets/images/icons/adobe.svg';
import blender from '../assets/images/icons/blender.svg';
import artstation from '../assets/images/icons/artstation-seeklogo.svg';
import cgtrader from '../assets/images/icons/cgtrader.svg';
import turbo from '../assets/images/icons/turbo.png';
import renderhub from '../assets/images/icons/renderhub.png';
import sketchfab from '../assets/images/icons/sketchfab.svg';
import patreon from '../assets/images/icons/patreon.svg';
import projectImg1 from '../assets/images/projects/aboutus12.webp';
import projectImg2 from '../assets/images/projects/Rain-022.1038.webp';
import projectImg3 from '../assets/images/projects/aboutusc==.webp';
import trendUp from '../assets/images/icons/trend-up.svg';
import copyIcon from '../assets/images/icons/copy.svg';
import star from '../assets/images/icons/star.svg';
import rightArrow from '../assets/images/icons/right-arrow.svg';
import checkIcon from '../assets/images/checkIcon.png';
import LogoLoop from '../components/LogoLoop';
import { LocalizedLink } from '../i18n';
import { useTranslation } from '../i18n/hooks/useTranslation';

export default function AboutUs() {
  const { t } = useTranslation();
  const counter1Ref = useRef();
  const counter2Ref = useRef();
  const gsapRef = useRef(null);
  const containerRef = useRef(null);
  const timeoutRef = useRef(null);

  const imageLogos = useMemo(
    () => [
      { src: adobe, alt: 'adobe', href: 'https://adobe.com' },
      { src: artstation, alt: 'artstation', href: 'https://artstation.com' },
      { src: blender, alt: 'blender', href: 'https://blender.com' },
      { src: cgtrader, alt: 'cgtrader', href: 'https://cgtrader.com' },
      { src: turbo, alt: 'turbo', href: 'https://turbo.com' },
      { src: renderhub, alt: 'renderhub', href: 'https://renderhub.com' },
      { src: sketchfab, alt: 'sketchfab', href: 'https://sketchfab.com' },
      { src: patreon, alt: 'patreon', href: 'https://patreon.com' },
    ],
    []
  );

  useEffect(() => {
    // Dynamically import GSAP and ScrollTrigger so they're only loaded when
    // this component mounts (reduces initial bundle size).
    let ctx;
    let gsapLocal;

    (async () => {
      const gsapModule = (await import('gsap')).default;
      const { ScrollTrigger } = await import('gsap/ScrollTrigger');
      gsapModule.registerPlugin(ScrollTrigger);
      gsapRef.current = gsapModule;
      gsapLocal = gsapModule;

      // scope animations to this component to make cleanup easy
      ctx = gsapLocal.context(() => {
        const aboutEl = containerRef.current?.querySelector('.aboutSection');

        if (counter1Ref.current) {
          gsapLocal.to(counter1Ref.current, {
            textContent: '31k',
            duration: 3,
            ease: 'power1.in',
            snap: { textContent: 1 },
            scrollTrigger: {
              trigger: aboutEl,
              start: 'top 70%',
              toggleActions: 'play none none none',
            },
          });
        }

        if (counter2Ref.current) {
          gsapLocal.to(counter2Ref.current, {
            textContent: '72k',
            duration: 3,
            ease: 'power1.in',
            snap: { textContent: 1 },
            scrollTrigger: {
              trigger: aboutEl,
              start: 'top 60%',
              toggleActions: 'play none none none',
            },
          });
        }
      }, containerRef);
    })();

    return () => {
      if (ctx && typeof ctx.revert === 'function') ctx.revert();
      // Clear any timers used by handlers
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const [copied, setCopied] = useState(false);
  const iconRef = useRef(null);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText('zirodesign3D@gmail.com');
      setCopied(true);

      const g = gsapRef.current;
      if (g && iconRef.current) {
        g.fromTo(
          iconRef.current,
          { scale: 0, rotate: -90, opacity: 0 },
          { scale: 1, rotate: 0, opacity: 1, duration: 0.4, ease: 'back.out(1.7)' }
        );
      }

      // hide copied after a little while
      timeoutRef.current = setTimeout(() => {
        setCopied(false);
        if (g && iconRef.current) {
          g.fromTo(
            iconRef.current,
            { scale: 0, rotate: 90, opacity: 0 },
            { scale: 1, rotate: 0, opacity: 1, duration: 0.4, ease: 'back.out(1.7)' }
          );
        }
      }, 2000);
    } catch (e) {
      // fallback: still toggle UI
      setCopied(true);
      timeoutRef.current = setTimeout(() => setCopied(false), 2000);
    }
  }, []);

  return (
    <div className="container bg-black py-10" id="aboutus" ref={containerRef}>
      <div className="relative flex items-center justify-center overflow-hidden whitespace-nowrap px-8">
        <div className="absolute right-0 top-0 z-10 h-full w-24 bg-gradient-to-l from-black from-50% to-transparent sm:w-32"></div>
        <img src={star} alt="" aria-hidden="true" className="absolute start-0 z-30 w-7 sm:w-9" />

        <LogoLoop
          logos={imageLogos}
          speed={120}
          direction="left"
          logoHeight={30}
          gap={40}
          pauseOnHover
          ariaLabel={t('about.partnersAria')}
        />

        <img src={star} alt="" aria-hidden="true" className="absolute end-0 z-30 w-7 sm:w-9" />
        <div className="absolute left-0 top-0 h-full w-24 bg-gradient-to-r from-black from-50% to-transparent sm:w-32"></div>
      </div>
      <div>
        <div className="mt-10 flex flex-col gap-4 xl:flex-row xl:justify-between">
          <h1 className="max-w-sm font-Neue-Montreal-Bold text-3xl uppercase tracking-3pct text-white sm:max-w-xl sm:text-5xl lg:max-w-3xl lg:text-6xl xl:text-6xl 2xl:max-w-4xl 2xl:text-7xl">
            {t('about.title')}
          </h1>
          <p className="max-w-sm font-Neue-Montreal-Bold text-xs tracking-3pct text-white sm:max-w-xl sm:text-base xl:text-2xl">
            {t('about.introLeading')}{' '}
            <span className="text-secondery">{t('about.introAccent')}</span>
          </p>
        </div>
        <div className="mt-3 grid grid-cols-1 grid-rows-2 gap-4 sm:grid-cols-[40%_20%_1fr] sm:grid-rows-1 xl:grid-cols-[1fr_460px_1fr] xl:grid-rows-1">
          <div className="col-span-3 sm:col-span-2 xl:col-span-1">
            <div className="flex items-center gap-2 xl:gap-3">
              <LocalizedLink
                to="/shop"
                className="glassBtn flex h-[40px] w-[115px] cursor-pointer items-center justify-center rounded-[50px] font-Neue-Montreal-Medium text-xs text-white sm:h-[43px] sm:w-[135px] sm:text-sm xl:h-[53px] xl:w-[140px] xl:text-base"
              >
                <span
                  style={{
                    backgroundImage:
                      'linear-gradient(120deg, #ffffff 50%, #dbdbdba4 60%, #ffffff 70%)',
                    backgroundSize: '200% 100%',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    animationDuration: '3s',
                  }}
                  className="animate-shine bg-clip-text font-Neue-Montreal-Medium"
                >
                  {t('about.shopNow')}
                </span>
                <img
                  src={trendUp}
                  className="ms-2 mt-0.5 w-2 dir-flip xl:w-3"
                  alt=""
                  aria-hidden="true"
                />
              </LocalizedLink>
              <button
                onClick={handleCopy}
                aria-label={t('about.copyEmailAria')}
                className="glassBtn flex h-[40px] w-[130px] cursor-pointer items-center justify-center rounded-[50px] font-Neue-Montreal-Regular text-xs text-white sm:my-6 sm:h-[43px] sm:w-[145px] sm:text-sm xl:my-9 xl:h-[53px] xl:w-[170px] xl:text-base"
              >
                <span ref={iconRef} className="flex h-5 w-5 items-center justify-center">
                  {copied ? (
                    <img src={checkIcon} alt="" className="me-3 w-4 sm:w-full" />
                  ) : (
                    <img
                      src={copyIcon}
                      alt=""
                      className="me-3 mt-0.5 w-4 sm:w-full"
                    />
                  )}
                </span>
                <span aria-live="polite">
                  {copied ? t('about.emailCopied') : t('about.copyEmail')}
                </span>
              </button>
            </div>
            <div
              className="aboutSection relative col-span-4 h-[550px] rounded-[30px] bg-cover bg-center xl:h-[719px]"
              role="img"
              aria-label={t('about.galleryImageAlt')}
              style={{ backgroundImage: `url(${projectImg3})` }}
            >
              <button
                type="button"
                className="absolute end-6 top-6 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full xl:h-12 xl:w-12"
              >
                <GlassElement
                  width={100}
                  height={100}
                  radius={100}
                  depth={10}
                  blur={3}
                  center={'flex'}
                  chromaticAberration={5}
                >
                  <img
                    src={trendUp}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    className="w-3 -rotate-[105deg] dir-flip xl:w-4"
                  />
                </GlassElement>
              </button>
              <h2 className="absolute bottom-7 start-7 max-w-xs font-Neue-Montreal-Bold text-xl tracking-3pct text-white sm:bottom-10 sm:start-10 sm:max-w-md sm:text-4xl xl:bottom-8 xl:start-8 xl:text-[40px]">
                {t('about.galleryTitle')}
              </h2>
            </div>
          </div>

          <div className="col-span-3 flex w-full flex-col items-center justify-between gap-4 sm:flex-row xl:col-span-1 xl:grid-cols-1 xl:grid-rows-2 xl:flex-col">
            <div className="order-1 flex w-full flex-col items-center justify-center gap-6 rounded-[30px] bg-[#0F0F0F] px-7 py-8 text-white sm:max-w-[500px] sm:py-12 xl:order-2 xl:gap-12">
              <h2 className="text-center font-Neue-Montreal-Bold text-[7vw] tracking-3pct sm:text-3xl lg:text-4xl xl:text-4xl">
                {t('about.visionTitle')}
              </h2>
              <div className="flex w-full max-w-xs items-center justify-between gap-9 sm:max-w-sm sm:flex-row xl:max-w-lg">
                <h1
                  className="w-24 font-Neue-Montreal-Bold text-5xl tracking-3pct sm:text-6xl xl:text-8xl"
                  ref={counter1Ref}
                >
                  0k
                </h1>
                <div className="flex flex-col gap-2 sm:gap-3">
                  <h3 className="font-Neue-Montreal-Bold text-xl tracking-3pct lg:text-2xl xl:text-3xl">
                    {t('about.platformLabel')}
                  </h3>
                  <p className="font-Neue-Montreal-Regular text-sm tracking-3pct text-secondery xl:text-lg">
                    {t('about.opportunity')}
                  </p>
                </div>
              </div>
              <div className="flex w-full max-w-xs items-center justify-between gap-9 sm:max-w-sm sm:flex-row xl:max-w-lg">
                <h1
                  className="w-24 font-Neue-Montreal-Bold text-5xl tracking-3pct sm:text-6xl xl:text-8xl"
                  ref={counter2Ref}
                >
                  0k
                </h1>
                <div className="flex flex-col gap-2 sm:gap-3">
                  <h3 className="font-Neue-Montreal-Bold text-xl tracking-3pct lg:text-2xl xl:text-3xl">
                    {t('about.platformLabel')}
                  </h3>
                  <p className="font-Neue-Montreal-Regular text-sm tracking-3pct text-secondery xl:text-lg">
                    {t('about.opportunity')}
                  </p>
                </div>
              </div>
            </div>
            <div
              className="relative order-2 col-span-2 col-start-2 row-span-2 h-full w-full rounded-[30px] bg-cover bg-center xl:order-1 xl:col-span-1 xl:col-start-1 xl:row-span-1"
              role="img"
              aria-label={t('about.awardImageAlt')}
              style={{ backgroundImage: `url(${projectImg2})` }}
            >
              <div className="absolute bottom-6 start-6">
                <h2 className="mb-5 max-w-xs pe-5 font-Neue-Montreal-Bold text-2xl tracking-3pct text-white xs:max-w-sm xs:text-3xl xl:text-[40px]">
                  {t('about.awardsTitle')}
                </h2>
                <LocalizedLink
                  to="/allprojects"
                  className="flex h-[35px] w-[107px] cursor-pointer items-center justify-center rounded-3xl font-Neue-Montreal-Regular text-sm text-white lg:w-[120px] xl:h-[40px] xl:text-base"
                >
                  <GlassElement
                    width={100}
                    height={100}
                    radius={50}
                    depth={10}
                    blur={3}
                    center={'flex'}
                    chromaticAberration={5}
                  >
                    {t('about.letsSee')}
                    <img
                      src={rightArrow}
                      alt=""
                      aria-hidden="true"
                      className="ms-1.5 mt-0.5 w-3.5 dir-flip"
                    />
                  </GlassElement>
                </LocalizedLink>
              </div>
            </div>
          </div>

          <div
            className="-col-start-2 row-start-1 hidden rounded-[30px] bg-cover bg-center sm:block"
            role="img"
            aria-label={t('about.portraitImageAlt')}
            style={{ backgroundImage: `url(${projectImg1})` }}
          ></div>
        </div>
      </div>
    </div>
  );
}
