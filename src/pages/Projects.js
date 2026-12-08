import { useState, useEffect, useRef, useMemo } from 'react';
import projectImg from '../assets/images/magas 2.webp';
import projectImg2 from '../assets/images/projects/8b008977f4e1e4ee0c3e8d6a34532e7d.webp';
import projectImg3 from '../assets/images/projects/l5r_cover2-1920x1200.webp';
import projectImg4 from '../assets/images/projects/wolverine-web-cover-1920x1042.webp';
import projectImg5 from '../assets/images/projects/loewe-couv-1920x1277.webp';
import gsap from 'gsap';
import '../index.css';
import { LocalizedLink } from '../i18n';
import { useTranslation } from '../i18n/hooks/useTranslation';

export default function Projects() {
  const { t } = useTranslation();

  const items = useMemo(
    () => [
      {
        name: t('projects.visualEffects'),
        src: projectImg,
        foregroundColor: '#000',
        backgroundColor: '#333',
      },
      {
        name: t('projects.cinematicFilming'),
        src: projectImg2,
        foregroundColor: '#ffffff',
        backgroundColor: '#171312',
      },
      {
        name: t('projects.designLogoMotion'),
        src: projectImg3,
        foregroundColor: '#ffffff',
        backgroundColor: '#002440',
      },
      {
        name: t('projects.animation3d'),
        src: projectImg4,
        foregroundColor: '#ffffff',
        backgroundColor: '#251804',
      },
      {
        name: t('projects.seeAllProject'),
        src: projectImg5,
        foregroundColor: '#ffffff',
        backgroundColor: '#002440',
        link: '/allprojects',
      },
    ],
    [t]
  );

  const [activeItem, setActiveItem] = useState(null);
  const previewRef = useRef(null);
  const containerRef = useRef(null);
  const mm = useRef(null);

  // ⚡ Preload images on desktop only
  useEffect(() => {
    if (window.innerWidth <= 1023) return;

    const preloadContainer = document.createElement('div');
    preloadContainer.style.cssText =
      'position:absolute; width:0; height:0; overflow:hidden; opacity:0; pointer-events:none;';
    document.body.appendChild(preloadContainer);

    items.forEach((item) => {
      const img = new Image();
      img.src = item.src;
      preloadContainer.appendChild(img);
    });

    return () => {
      document.body.removeChild(preloadContainer);
    };
  });

  const togglePreview = (item, isActive, e) => {
    if (isActive) {
      setActiveItem(item);
      gsap.to(e.target, {
        color: item.foregroundColor,
        duration: 0.3,
        ease: 'power2.out',
      });
    } else {
      setActiveItem(null);
      gsap.to(e.target, { color: '#bebebe', duration: 0.3, ease: 'power2.out' });
    }
  };

  useEffect(() => {
    const img = previewRef.current;
    const container = containerRef.current;
    if (!img || !container) return;

    if (activeItem && gsap.getProperty(container, 'display') !== 'none') {
      img.src = activeItem.src;
      gsap.killTweensOf(img);
      gsap.set(img, { display: 'block', opacity: 0, scale: 2 });
      gsap.to(img, {
        opacity: 1,
        scale: 1.9,
        duration: 0.6,
        ease: 'power2.out',
      });
    } else {
      gsap.killTweensOf(img);
      gsap.to(img, {
        scale: 1.9,
        opacity: 0,
        duration: 0.3,
        ease: 'power2.out',
        onComplete: () => gsap.set(img, { display: 'none' }),
      });
    }
  }, [activeItem]);

  useEffect(() => {
    gsap.to('.bg-container', {
      backgroundColor: activeItem ? activeItem.backgroundColor : '#121B24',
      color: activeItem ? activeItem.foregroundColor : '#bebebe',
      duration: 0.5,
      ease: 'power2.out',
    });
  }, [activeItem]);

  useEffect(() => {
    mm.current = gsap.matchMedia();

    mm.current.add(
      {
        hidePreviewOnMobile: '(max-width: 1023px)',
        showPreviewOnDesktop: '(min-width: 1024px)',
      },
      (context) => {
        const { hidePreviewOnMobile, showPreviewOnDesktop } = context.conditions;
        const container = containerRef.current;

        if (hidePreviewOnMobile) gsap.set(container, { display: 'none' });
        if (showPreviewOnDesktop) gsap.set(container, { display: 'block' });
      }
    );

    return () => mm.current.revert();
  }, []);

  return (
    <div className="container" id="projects">
      <div className="bg-container relative z-0 rounded-[32px] px-5 py-9 sm:py-16">
        <p
          className="absolute top-1/2 hidden -translate-y-1/2 rotate-180 font-Neue-Montreal-Bold text-xs uppercase text-white sm:block sm:text-base"
          style={{ writingMode: 'vertical-lr', textOrientation: 'mixed' }}
        >
          {t('projects.hoverTitle')}
        </p>

        <nav
          className="flex flex-col items-center justify-center gap-4 text-center text-secondery"
          aria-label={t('projects.ariaLabel')}
        >
          {items.map((item) => {
            const sharedProps = {
              className:
                'z-0 inline-block font-Neue-Montreal-Bold text-[6.5vw] leading-[6.5vw] tracking-3pct text-secondery',
              onPointerEnter: (event) => togglePreview(item, true, event),
              onPointerLeave: (event) => togglePreview(item, false, event),
            };

            return item.link ? (
              <LocalizedLink key={item.name} to={item.link} {...sharedProps}>
                {item.name}
              </LocalizedLink>
            ) : (
              <span key={item.name} {...sharedProps}>
                {item.name}
              </span>
            );
          })}

          <div
            ref={containerRef}
            className="preview-container pointer-events-none absolute z-10 h-[500px] w-[800px] overflow-hidden rounded-3xl"
            aria-hidden="true"
          >
            <img
              ref={previewRef}
              alt=""
              className="h-full w-full object-cover opacity-0"
            />
          </div>
        </nav>
      </div>
    </div>
  );
}
