import arrowRight from '../assets/images/icons/right-arrow.svg';
import { GlassElement } from './GlassElement/GlassElement';
import { LocalizedLink } from '../i18n';
import { useTranslation } from '../i18n/hooks/useTranslation';
import gumroad from '../assets/images/icons/gumroad.svg';
import instagram from '../assets/images/icons/instagram.svg';
import artstaion from '../assets/images/icons/artstationFooter.svg';
import linkedin from '../assets/images/icons/linkedin.svg';

export default function Footer() {
  const { t } = useTranslation();

  const socialLinks = [
    { name: 'Gumroad', icon: gumroad },
    { name: 'Instagram', icon: instagram },
    { name: 'ArtStation', icon: artstaion },
    { name: 'LinkedIn', icon: linkedin },
  ];

  return (
    <div className="relative flex flex-col items-center justify-center">
      <footer className="z-10 relative flex w-full max-w-[1500px] flex-wrap items-center justify-center gap-y-10 px-10 py-16 xs:justify-between md:flex-nowrap md:gap-y-0 md:py-20">
        <div className="w-[200px] text-center">
          <h2 className="font-Neue-Montreal-Bold text-xl text-white xl:text-2xl">
            {t('footer.faq')}
          </h2>
          <div className="mt-2 flex flex-col gap-1 text-sm xl:text-base">
            <LocalizedLink to="/" className="font-Neue-Montreal-Regular text-secondery">
              {t('footer.company')}
            </LocalizedLink>
            <LocalizedLink to="/" className="font-Neue-Montreal-Regular text-secondery">
              {t('footer.employment')}
            </LocalizedLink>
            <LocalizedLink to="/" className="font-Neue-Montreal-Regular text-secondery">
              {t('footer.orderHistory')}
            </LocalizedLink>
            <LocalizedLink to="/" className="font-Neue-Montreal-Regular text-secondery">
              {t('footer.terms')}
            </LocalizedLink>
          </div>
        </div>
        <div className="-order-1 flex-1 text-center sm:px-10 md:-order-none md:flex-none">
          <form
            className="flex flex-col items-center"
            aria-label={t('footer.emailFormAria')}
            onSubmit={(event) => event.preventDefault()}
          >
            <label
              htmlFor="emailInput"
              className="mt-2 font-Neue-Montreal-Bold text-xl text-white xl:text-2xl"
            >
              {t('footer.bookTime')}
            </label>
            <div className="mt-2 flex flex-col items-center justify-between gap-5">
              <input
                type="email"
                id="emailInput"
                name="email"
                autoComplete="email"
                placeholder={t('footer.emailPlaceholder')}
                aria-label={t('footer.emailAria')}
                className="glassCard h-[40px] w-[290px] rounded-3xl p-3 font-Neue-Montreal-Bold text-white placeholder:text-white/40 sm:w-[320px]"
              />
              <button
                type="submit"
                className="flex h-[35px] w-[90px] items-center gap-1.5 font-Neue-Montreal-Medium text-sm text-white sm:h-[42px] sm:w-[101px]"
              >
                <GlassElement
                  width={100}
                  height={100}
                  radius={100}
                  depth={10}
                  blur={3}
                  center={'flex'}
                  chromaticAberration={4}
                >
                  {t('footer.send')}
                  <img
                    src={arrowRight}
                    alt=""
                    aria-hidden="true"
                    className="ms-1.5 dir-flip sm:w-3.5"
                  />
                </GlassElement>
              </button>
            </div>
          </form>
        </div>
        <div className="w-[200px]">
          <h2 className="text-center font-Neue-Montreal-Bold text-xl text-white xl:text-2xl">
            {t('footer.contactUs')}
          </h2>
          <div className="mt-2 flex flex-col items-center text-center">
            <p
              className="font-Neue-Montreal-Regular text-sm text-secondery xl:text-base"
              aria-label={t('footer.phoneAria')}
            >
              09129212525
            </p>
            <p
              className="max-w-[200px] font-Neue-Montreal-Regular text-sm text-secondery xl:text-base"
              aria-label={t('footer.addressAria')}
            >
              {t('footer.address')}
            </p>
            <div className="mt-3 flex justify-center gap-2">
              {socialLinks.map((social) => (
                <LocalizedLink
                  key={social.name}
                  to="/"
                  className="glassBtn flex h-11 w-11 items-center justify-center rounded-full"
                  aria-label={t('footer.socialLink', { name: social.name })}
                >
                  <img src={social.icon} alt="" aria-hidden="true" />
                </LocalizedLink>
              ))}
            </div>
          </div>
        </div>
      </footer>
      <h2
        className="absolute bottom-[115px] left-0 z-0 w-full text-center font-Neue-Montreal-Bold leading-3 text-white xs:bottom-36 md:bottom-28 lg:bottom-36"
        style={{ fontSize: '15vw' }}
        dir="ltr"
      >
        ZIRO DESIGN
      </h2>
      <div className="relative z-10 flex w-full flex-col justify-between bg-black px-5 py-5 tracking-3pct sm:flex-row sm:items-center sm:px-10 sm:py-5">
        <h2 className="font-Neue-Montreal-Bold text-[5vw] text-white sm:pe-2 sm:text-[4vw]">
          {t('footer.bookTimeForWork')}
        </h2>
        <p className="max-w-[240px] font-Neue-Montreal-Regular text-xs tracking-3pct text-secondery lg:max-w-[300px] lg:text-sm xl:max-w-sm xl:text-base">
          {t('footer.description')}
        </p>
      </div>
    </div>
  );
}
