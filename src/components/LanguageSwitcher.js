import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from '../i18n/hooks/useTranslation';

function Flag({ code }) {
  const clipId = useId().replace(/:/g, '');

  const commonProps = {
    viewBox: '0 0 24 16',
    className: 'h-4 w-6 shrink-0 overflow-hidden rounded-[3px] shadow-sm ring-1 ring-white/15',
    'aria-hidden': true,
    focusable: 'false',
  };

  return (
    <svg {...commonProps}>
      <defs>
        <clipPath id={clipId}>
          <rect width="24" height="16" rx="2.5" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        {code === 'gb' && (
          <>
            <rect width="24" height="16" fill="#012169" />
            <path d="M0 0 24 16M24 0 0 16" stroke="#ffffff" strokeWidth="3.2" />
            <path d="M0 0 24 16M24 0 0 16" stroke="#C8102E" strokeWidth="1.7" />
            <path d="M12 0v16M0 8h24" stroke="#ffffff" strokeWidth="5.4" />
            <path d="M12 0v16M0 8h24" stroke="#C8102E" strokeWidth="3.2" />
          </>
        )}

        {code === 'ir' && (
          <>
            <rect width="24" height="5.33" fill="#239f40" />
            <rect y="5.33" width="24" height="5.34" fill="#ffffff" />
            <rect y="10.67" width="24" height="5.33" fill="#da0000" />
            <path
              d="M12 5.9c.55.62.9 1.25.9 1.9 0 .85-.5 1.4-1.15 1.7.15-.44.2-.82.2-1.16 0-.62-.28-1.18-.75-1.62.55-.15.85-.45.8-.82Z"
              fill="#da0000"
            />
            <path d="M9.9 11.8c.25-.26.55-.4.9-.4s.65.14.9.4" stroke="#239f40" strokeWidth=".55" fill="none" />
            <path d="M13.2 11.8c.25-.26.55-.4.9-.4s.65.14.9.4" stroke="#239f40" strokeWidth=".55" fill="none" />
          </>
        )}

        {code === 'sa' && (
          <>
            <rect width="24" height="16" fill="#006c35" />
            <path
              d="M4.4 6.3h13.9M6.2 7.35h9.4"
              stroke="#ffffff"
              strokeWidth=".7"
              strokeLinecap="round"
            />
            <path
              d="M4.8 10.4c2.6.8 8.8.8 14.1-.1M16.8 9.4l2.1.9-2.1.9"
              stroke="#ffffff"
              strokeWidth=".9"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </>
        )}

        {code === 'fr' && (
          <>
            <rect width="8" height="16" fill="#0055A4" />
            <rect x="8" width="8" height="16" fill="#ffffff" />
            <rect x="16" width="8" height="16" fill="#EF4135" />
          </>
        )}
      </g>
    </svg>
  );
}

function ChevronIcon({ open }) {
  return (
    <svg
      viewBox="0 0 20 20"
      className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m5 7.5 5 5 5-5" />
    </svg>
  );
}

export default function LanguageSwitcher({
  align = 'end',
  className = '',
  buttonClassName = '',
  menuClassName = '',
}) {
  const { language, languages, setLanguage, t } = useTranslation();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const itemRefs = useRef({});
  const menuId = useId();

  const currentLanguage = languages.find((item) => item.code === language) || languages[0];
  const selectedIndex = Math.max(
    0,
    languages.findIndex((item) => item.code === language)
  );

  const focusItem = useCallback(
    (index) => {
      const target = languages[(index + languages.length) % languages.length];
      const node = itemRefs.current[target.code];
      if (node) node.focus();
    },
    [languages]
  );

  const openMenu = useCallback(
    (focusIndex = selectedIndex) => {
      setOpen(true);
      window.requestAnimationFrame(() => focusItem(focusIndex));
    },
    [focusItem, selectedIndex]
  );

  const closeMenu = useCallback(
    ({ restoreFocus = false } = {}) => {
      setOpen(false);
      if (restoreFocus) triggerRef.current?.focus();
    },
    []
  );

  const selectLanguage = useCallback(
    (code) => {
      setLanguage(code);
      closeMenu({ restoreFocus: true });
    },
    [closeMenu, setLanguage]
  );

  // Close when the route language changes through back/forward navigation.
  useEffect(() => {
    setOpen(false);
  }, [language]);

  // Click outside + Escape while focus is elsewhere in the document.
  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) {
        closeMenu();
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu({ restoreFocus: true });
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, closeMenu]);

  const handleTriggerKeyDown = (event) => {
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openMenu(selectedIndex);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      openMenu(languages.length - 1);
    }
  };

  const handleMenuKeyDown = (event) => {
    const activeCode = languages.find((item) => itemRefs.current[item.code] === document.activeElement)?.code;
    const activeIndex = Math.max(
      0,
      languages.findIndex((item) => item.code === activeCode)
    );

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      focusItem(activeIndex + 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      focusItem(activeIndex - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      focusItem(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      focusItem(languages.length - 1);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      closeMenu({ restoreFocus: true });
    } else if (event.key === 'Tab') {
      closeMenu();
    }
  };

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        className={`glassBtn flex h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-3xl px-3.5 font-Neue-Montreal-Bold text-sm tracking-wide text-white transition-colors hover:border-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-black sm:h-[46px] ${buttonClassName}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`${t('common.language')}: ${currentLanguage.nativeName}`}
        onClick={() => (open ? closeMenu() : openMenu(selectedIndex))}
        onKeyDown={handleTriggerKeyDown}
      >
        <Flag code={currentLanguage.flag} />
        <span lang={currentLanguage.htmlLang} dir={currentLanguage.dir} className="whitespace-nowrap">
          {currentLanguage.nativeName}
        </span>
        <ChevronIcon open={open} />
      </button>

      <div
        id={menuId}
        role="menu"
        aria-label={t('common.selectLanguage')}
        aria-hidden={!open}
        inert={open ? undefined : true}
        onKeyDown={handleMenuKeyDown}
        className={`absolute z-[70] mt-2 w-60 origin-top rounded-2xl border border-white/10 bg-[#0f0f0f]/95 p-1.5 shadow-[0_24px_60px_rgba(0,0,0,0.65)] backdrop-blur-xl transition-all duration-150 ease-out ${
          align === 'start' ? 'start-0' : 'end-0'
        } ${open ? 'visible translate-y-0 scale-100 opacity-100' : 'invisible -translate-y-1 scale-95 opacity-0'} ${menuClassName}`}
      >
        {languages.map((item) => {
          const isSelected = item.code === language;

          return (
            <button
              key={item.code}
              ref={(node) => {
                itemRefs.current[item.code] = node;
              }}
              type="button"
              role="menuitemradio"
              aria-checked={isSelected}
              tabIndex={-1}
              onClick={() => selectLanguage(item.code)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 ${
                isSelected
                  ? 'bg-white/10 text-white'
                  : 'text-white/75 hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              <Flag code={item.flag} />
              <span
                lang={item.htmlLang}
                dir={item.dir}
                className="min-w-0 flex-1 truncate font-Neue-Montreal-Medium"
              >
                {item.nativeName}
              </span>
              {isSelected && (
                <svg
                  viewBox="0 0 20 20"
                  className="h-4 w-4 shrink-0 text-white"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m4.5 10 3.5 3.5 7.5-7.5" />
                </svg>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
