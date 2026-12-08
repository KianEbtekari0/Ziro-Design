import SEO from '../components/SEO';
import { LocalizedLink } from '../i18n';
import { useTranslation } from '../i18n/hooks/useTranslation';

export default function NotFound() {
  const { t } = useTranslation();

  return (
    <section className="container flex min-h-[70vh] flex-col items-center justify-center px-5 py-32 text-center">
      <SEO
        path="/404"
        title={t('meta.notFound.title')}
        description={t('meta.notFound.description')}
        robots="noindex, follow"
      />
      <p className="font-Neue-Montreal-Bold text-7xl tracking-3pct text-primary sm:text-9xl">404</p>
      <h1 className="mt-5 font-Neue-Montreal-Bold text-3xl tracking-3pct text-white sm:text-5xl">
        {t('common.pageNotFound')}
      </h1>
      <p className="mt-4 max-w-md font-Neue-Montreal-Medium text-sm leading-7 text-secondery sm:text-base">
        {t('common.pageNotFoundDescription')}
      </p>
      <LocalizedLink
        to="/"
        className="glassBtn mt-8 flex h-[46px] min-w-[180px] items-center justify-center rounded-3xl px-6 font-Neue-Montreal-Bold text-sm text-white transition-colors hover:border-white/30"
      >
        {t('common.backHome')}
      </LocalizedLink>
    </section>
  );
}
