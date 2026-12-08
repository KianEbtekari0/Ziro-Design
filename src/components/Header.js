import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { HashLink } from 'react-router-hash-link';
import gsap from 'gsap';
import LanguageSwitcher from './LanguageSwitcher';
import { GlassElement } from './GlassElement/GlassElement';
import close from '../assets/images/icons/close.svg';
import open from '../assets/images/icons/open.svg';
import { useTranslation } from '../i18n/hooks/useTranslation';

export default React.memo(function Header() {
  const { t, dir, language, localizePath } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [active, setActive] = useState(0);

  const indicatorRef = useRef(null);
  const linksRef = useRef([]);
  const indicatorX = useRef(null);
  const indicatorW = useRef(null);

  const moveIndicator = useCallback((index) => {
    const link = linksRef.current[index];
    if (link && indicatorX.current && indicatorW.current) {
      const linkRect = link.getBoundingClientRect();
      const parentRect = link.parentElement.getBoundingClientRect();
      const x = linkRect.left - parentRect.left;

      indicatorX.current(x);
      indicatorW.current(linkRect.width);
    }
  }, []);

  // Indicator quickTo utilities are created once; measurements are refreshed
  // after fonts load, on resize, and whenever translated labels change width.
  useEffect(() => {
    if (!indicatorRef.current) return undefined;

    indicatorX.current = gsap.quickTo(indicatorRef.current, 'x', {
      duration: 0.3,
      ease: 'power3.out',
    });
    indicatorW.current = gsap.quickTo(indicatorRef.current, 'width', {
      duration: 0.3,
      ease: 'power3.out',
    });

    const refresh = () => moveIndicator(active);
    const frame = window.requestAnimationFrame(refresh);

    if (document.fonts?.ready) {
      document.fonts.ready.then(refresh).catch(() => {});
    }

    window.addEventListener('resize', refresh);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', refresh);
    };
  }, [moveIndicator, active, language]);

  // Recalculate after a language switch (label widths change).
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => moveIndicator(active));
    return () => window.cancelAnimationFrame(frame);
  }, [language, active, moveIndicator]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : 'auto';
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isOpen]);

  // Escape closes the mobile navigation.
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const navLinks = useMemo(
    () => [
      { name: t('nav.home'), to: '/' },
      { name: t('nav.about'), to: '/#aboutus' },
      { name: t('nav.projects'), to: '/#projects' },
      { name: t('nav.shop'), to: '/shop' },
      { name: t('nav.contact'), to: '/#contactus' },
    ],
    [t]
  );

  const mobileLinks = useMemo(
    () => [
      { name: t('nav.home'), to: '/', number: '01' },
      { name: t('nav.about'), to: '/#aboutus', number: '02' },
      { name: t('nav.projects'), to: '/#projects', number: '03' },
      { name: t('nav.shop'), to: '/shop', number: '04' },
      { name: t('nav.contact'), to: '/#contactus', number: '05' },
    ],
    [t]
  );

  const closeMenu = () => setIsOpen(false);

  return (
    <>
      <div className="absolute z-50 block w-full md:hidden">
        <button
          type="button"
          className="me-4 flex items-center justify-center gap-1 place-self-end pt-6 font-Neue-Montreal-Bold text-base tracking-3pct text-white"
          onClick={() => setIsOpen(true)}
          aria-label={t('common.openMenu')}
          aria-expanded={isOpen}
          aria-controls="mobile-navigation"
        >
          {t('common.menu')}
          <img src={open} alt="" loading="lazy" aria-hidden="true" className="h-3 w-3" />
        </button>

        <div
          id="mobile-navigation"
          className={`fixed end-0 top-0 z-50 flex h-full w-full transform flex-col bg-black px-6 py-4 text-white transition-transform duration-300 ${
            isOpen
              ? 'translate-x-0'
              : dir === 'rtl'
                ? '-translate-x-full'
                : 'translate-x-full'
          }`}
          aria-hidden={!isOpen}
          inert={isOpen ? undefined : true}
          role="dialog"
          aria-modal="true"
          aria-label={t('nav.mobileAriaLabel')}
        >
          <div className="relative flex h-10 items-center justify-between gap-4">
            <LanguageSwitcher
              align="start"
              className="z-[60]"
              buttonClassName="h-[42px] min-w-[104px] px-3 text-xs"
            />
            <button
              type="button"
              className="flex items-center justify-center gap-1 font-Neue-Montreal-Bold tracking-3pct"
              onClick={closeMenu}
              aria-label={t('common.closeMenu')}
            >
              {t('common.close')}
              <img src={close} alt="" className="mt-1 w-5" loading="lazy" aria-hidden="true" />
            </button>
          </div>

          <nav className="mt-20 flex flex-col gap-1" aria-label={t('nav.mobileAriaLabel')}>
            {mobileLinks.map((link) => (
              <div className="flex gap-2" key={link.to}>
                <HashLink
                  smooth
                  to={localizePath(link.to)}
                  onClick={closeMenu}
                  className="font-Neue-Montreal-Bold text-5xl uppercase tracking-3pct xs:text-6xl sm:text-7xl"
                >
                  {link.name}
                </HashLink>
                <h3 className="font-Neue-Montreal-Bold text-xl tracking-3pct text-[#373737]" aria-hidden="true">
                  {link.number}
                </h3>
              </div>
            ))}
          </nav>

          <div className="mt-auto">
            <h2 className="font-Neue-Montreal-Bold text-xl tracking-3pct text-[#E31114]">
              {t('nav.socials')}
            </h2>
            <div className="flex items-center gap-3">
              <a
                href="https://www.artstation.com"
                target="_blank"
                rel="noreferrer noopener"
                className="font-Neue-Montreal-Bold tracking-3pct text-white"
              >
                Artstation
              </a>
              <a
                href="https://www.instagram.com"
                target="_blank"
                rel="noreferrer noopener"
                className="font-Neue-Montreal-Bold tracking-3pct text-white"
              >
                Instagram
              </a>
              <a
                href="https://www.linkedin.com"
                target="_blank"
                rel="noreferrer noopener"
                className="font-Neue-Montreal-Bold tracking-3pct text-white"
              >
                Linkedin
              </a>
            </div>
          </div>
        </div>
      </div>

      <header className="absolute z-30 hidden w-full items-center justify-center md:flex">
        <div className="absolute start-0 ms-4 mt-10 md:mt-5 xl:ms-6">
          <Link
            to={localizePath('/')}
            className="block w-[111px] text-white"
            aria-label="Ziro Design"
          >
            ZIRO
          </Link>
        </div>
        <nav
          className="relative mt-10 h-[50px] items-center rounded-full md:mt-5"
          aria-label={t('nav.ariaLabel')}
        >
          <GlassElement
            width={100}
            height={100}
            radius={50}
            blur={2}
            depth={10}
            chromaticAberration={2}
          >
            <div className="relative flex h-full w-full items-center">
              <div
                ref={indicatorRef}
                className="pointer-events-none absolute left-0 top-[0px] flex h-[50px] w-[100px] items-center justify-center rounded-3xl text-xs text-white sm:text-sm xl:text-base"
                style={{ transform: 'translateX(0px)' }}
                aria-hidden="true"
              >
                <GlassElement
                  width={100}
                  height={100}
                  radius={50}
                  depth={15}
                  blur={2}
                  center="flex"
                  chromaticAberration={3}
                />
              </div>

              {navLinks.map((link, i) => (
                <HashLink
                  smooth
                  key={link.to}
                  to={localizePath(link.to)}
                  ref={(el) => (linksRef.current[i] = el)}
                  onClick={() => setActive(i)}
                  onMouseEnter={() => moveIndicator(i)}
                  onMouseLeave={() => moveIndicator(active)}
                  onFocus={() => moveIndicator(i)}
                  onBlur={() => moveIndicator(active)}
                  className="flex h-[50px] cursor-pointer items-center justify-center whitespace-nowrap px-5 font-Neue-Montreal-Regular text-sm uppercase text-white"
                >
                  {link.name}
                </HashLink>
              ))}
            </div>
          </GlassElement>
        </nav>

        <div className="absolute end-0 z-[60] me-4 mt-10 md:mt-5 xl:me-6">
          <LanguageSwitcher className="w-[112px]" buttonClassName="md:h-[50px]" />
        </div>
      </header>
    </>
  );
});
