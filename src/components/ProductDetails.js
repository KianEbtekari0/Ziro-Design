import { useEffect, useState } from 'react';
import { useParams, useLocation } from 'react-router';

import { LocalizedLink } from '../i18n';
import { useTranslation } from '../i18n/hooks/useTranslation';
import { localizePath } from '../i18n/utils/localizePath';
import rightArrow from '../assets/images/icons/right-arrow.svg';
import calendar from '../assets/images/icons/calendar.svg';
import cube from '../assets/images/icons/cube.svg';
import delivery from '../assets/images/icons/delivery.svg';
import folder from '../assets/images/icons/folder.svg';

import { Skeleton } from './skeleton';
import SEO from '../components/SEO';

export default function ProductDetails() {
  const { t, language, dir } = useTranslation();
  const { id } = useParams();
  const location = useLocation();

  const routeProduct = location.state?.product ?? null;
  const variants = location.state?.variants ?? [];

  const [product, setProduct] = useState(routeProduct);
  const [isLoading, setIsLoading] = useState(!routeProduct);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  const imageProxy = (url) => {
    if (!url) return '';
    return `/api/image?url=${encodeURIComponent(url)}`;
  };

  useEffect(() => {
    if (routeProduct) {
      setProduct(routeProduct);
      setIsLoading(false);
      setError('');
      return;
    }

    const controller = new AbortController();

    const fetchProduct = async () => {
      setIsLoading(true);
      setError('');

      try {
        const response = await fetch(`/api/products/${id}`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(response.status === 404 ? 'notFound' : 'loadError');
        }

        const data = await response.json();

        if (!data.success || !data.product) {
          throw new Error('loadError');
        }

        setProduct(data.product);
      } catch (err) {
        if (err.name === 'AbortError') return;

        console.error('Failed to fetch product:', err);
        setError(err.message === 'notFound' ? 'notFound' : 'loadError');
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchProduct();

    return () => controller.abort();
  }, [id, routeProduct, retryCount]);

  if (isLoading && !product) {
    return (
      <section className="container mx-auto flex flex-col gap-8 px-4 pb-16 pt-28 sm:pt-36">
        <Skeleton className="h-5 w-40 rounded-md" />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
          <Skeleton className="aspect-[4/3] w-full rounded-3xl" />

          <div className="space-y-5">
            <Skeleton className="h-12 w-3/4 rounded-lg" />
            <Skeleton className="h-10 w-1/3 rounded-lg" />
            <Skeleton className="h-24 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-2xl" />
            <Skeleton className="h-52 w-full rounded-2xl" />
          </div>
        </div>
      </section>
    );
  }

  if (error && !product) {
    return (
      <section className="container mx-auto flex min-h-[60vh] flex-col items-center justify-center px-4 pt-24 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-red-400/20 bg-red-400/10 text-3xl text-red-400">
          !
        </div>

        <h2 className="mt-6 font-Neue-Montreal-Bold text-2xl text-white">
          {t('common.somethingWentWrong')}
        </h2>

        <p className="mt-3 max-w-md font-Neue-Montreal-Medium text-sm text-white/50">
          {error === 'notFound' ? t('productDetails.notFound') : t('productDetails.loadError')}
        </p>

        <button
          type="button"
          onClick={() => setRetryCount((prev) => prev + 1)}
          className="mt-8 rounded-full bg-white px-8 py-3 font-Neue-Montreal-Bold text-sm text-[#171717] transition-all duration-300 hover:bg-white/80 hover:shadow-lg"
        >
          {t('common.tryAgain')}
        </button>
      </section>
    );
  }

  if (!product) return null;

  const displayVariants = Array.isArray(variants) ? variants : [];
  const productImage = imageProxy(product.preview_url);

  const pageTitle = product
    ? t('meta.product.title', { name: product.name })
    : t('meta.product.fallbackTitle');
  const pageDescription = product
    ? product.description || t('meta.product.description', { name: product.name })
    : t('meta.product.fallbackDescription');

  const shoppingItems = [
    {
      icon: calendar,
      title: t('productDetails.time'),
      description: t('productDetails.instantAccess'),
    },
    {
      icon: delivery,
      title: t('productDetails.delivery'),
      description: t('productDetails.digitalDelivery'),
    },
    {
      icon: cube,
      title: t('productDetails.productType'),
      description: t('productDetails.premiumQuality'),
    },
    {
      icon: folder,
      title: t('productDetails.format'),
      description: t('productDetails.digitalFiles'),
    },
  ];

  const breadcrumbUrl = localizePath('/products', language);
  const productUrl = localizePath(`/product/${id}`, language);

  return (
    <section className="container mx-auto flex flex-col px-4 pb-20 pt-24 sm:pt-32 lg:pt-36">
      <SEO path={`/product/${id}`} title={pageTitle} description={pageDescription} />
      {product && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'BreadcrumbList',
              itemListElement: [
                {
                  '@type': 'ListItem',
                  position: 1,
                  name: t('productDetails.productsBreadcrumb'),
                  item: `https://ziro-design.vercel.app${breadcrumbUrl}`,
                },
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: product.name,
                  item: `https://ziro-design.vercel.app${productUrl}`,
                },
              ],
            }),
          }}
        />
      )}
      {/* Breadcrumb */}
      <nav
        className="mb-8 flex items-center gap-3 text-sm sm:mb-10"
        aria-label={t('productDetails.breadcrumbAria')}
      >
        <LocalizedLink
          to="/products"
          className="flex items-center gap-2 text-white/45 transition-colors hover:text-white"
        >
          <img
            src={rightArrow}
            alt=""
            aria-hidden="true"
            className={`h-3 w-3 rotate-180 opacity-60 ${dir === 'rtl' ? 'dir-flip' : ''}`}
          />
          {t('productDetails.productsBreadcrumb')}
        </LocalizedLink>

        <span className="text-white/20">/</span>

        <span className="max-w-[180px] truncate text-white">{product.name}</span>
      </nav>

      {/* Main Product Layout */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12 xl:gap-16">
        {/* Product Gallery */}
        <div className="w-full">
          <div className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#151515] sm:rounded-3xl">
            {/* Image */}
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#1b1b1b] sm:aspect-[5/4] lg:aspect-[4/3]">
              {productImage ? (
                <img
                  src={productImage}
                  alt={t('productDetails.productImageAlt', { name: product.name })}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-white/30">
                  {t('productDetails.imageUnavailable')}
                </div>
              )}

              {/* Image Overlay */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/10" />

              {/* Variants */}
              {displayVariants.length > 0 && (
                <div className="absolute start-4 top-4 flex max-w-[85%] flex-wrap gap-2 sm:start-6 sm:top-6">
                  {displayVariants.map((tag, index) => (
                    <span
                      key={`${tag}-${index}`}
                      className="rounded-full border border-white/20 bg-black/40 px-3 py-1.5 font-Neue-Montreal-Medium text-xs text-white shadow-lg backdrop-blur-xl sm:text-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Image Label */}
              <div className="absolute bottom-4 start-4 sm:bottom-6 sm:start-6">
                <span className="rounded-full border border-white/15 bg-black/35 px-4 py-2 text-xs text-white/80 backdrop-blur-xl">
                  {t('productDetails.productPreview')}
                </span>
              </div>
            </div>
          </div>

          {/* Gallery Caption */}
          <div className="mt-4 flex items-center justify-between px-1">
            <p className="font-Neue-Montreal-Medium text-xs text-white/40 sm:text-sm">
              {t('productDetails.explorePreview')}
            </p>

            <span className="font-Neue-Montreal-Medium text-xs text-white/30">
              {t('productDetails.galleryCount')}
            </span>
          </div>
        </div>

        {/* Product Information */}
        <div className="flex min-w-0 flex-col">
          {/* Product Heading */}
          <div className="border-b border-white/[0.08] pb-6 sm:pb-8">
            <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 font-Neue-Montreal-Medium text-[10px] uppercase tracking-[0.16em] text-white/50 sm:text-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {t('productDetails.digitalProduct')}
            </span>

            <h1 className="max-w-2xl break-words font-Neue-Montreal-Bold text-3xl leading-[1.15] tracking-[-0.04em] text-white sm:text-4xl lg:text-5xl xl:text-[56px]">
              {product.name}
            </h1>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="mb-1 font-Neue-Montreal-Medium text-xs text-white/40">
                  {t('productDetails.price')}
                </p>

                <p
                  dir="ltr"
                  className="font-Neue-Montreal-Bold text-3xl tracking-tight text-white sm:text-4xl"
                >
                  ${product.price}
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.04] px-3 py-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span className="font-Neue-Montreal-Medium text-xs text-white/65">
                  {t('productDetails.availableNow')}
                </span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="py-6 sm:py-7">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-Neue-Montreal-Bold text-lg text-white sm:text-xl">
                {t('productDetails.descriptionTitle')}
              </h2>

              <span className="text-[10px] uppercase tracking-[0.15em] text-white/30">
                {t('productDetails.overview')}
              </span>
            </div>

            <p className="max-w-2xl font-Neue-Montreal-Medium text-sm leading-7 text-white/50 sm:text-base">
              {product.description || t('productDetails.noDescription')}
            </p>
          </div>

          {/* Purchase Button */}
          <div className="mt-1">
            {product.short_url ? (
              <a
                href={product.short_url}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative flex min-h-[60px] w-full items-center justify-center gap-3 overflow-hidden rounded-2xl border border-white/20 bg-white px-6 py-4 font-Neue-Montreal-Bold text-base text-[#171717] shadow-[0_8px_30px_rgba(255,255,255,0.06)] transition-all duration-300 hover:-translate-y-1 hover:bg-white/90 hover:shadow-[0_12px_40px_rgba(255,255,255,0.12)] active:translate-y-0 sm:min-h-[68px] sm:text-lg"
              >
                <span className="relative z-10">{t('productDetails.addToCart')}</span>

                <svg
                  className={`relative z-10 h-5 w-5 transition-transform duration-300 ${
                    dir === 'rtl'
                      ? 'group-hover:-translate-x-1 scale-x-[-1]'
                      : 'group-hover:translate-x-1'
                  }`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="flex min-h-[60px] w-full cursor-not-allowed items-center justify-center rounded-2xl bg-white/20 px-6 py-4 font-Neue-Montreal-Bold text-base text-white/40"
              >
                {t('productDetails.purchaseUnavailable')}
              </button>
            )}

            <p className="mt-3 text-center font-Neue-Montreal-Medium text-[11px] text-white/30">
              {t('productDetails.secureCheckout')}
            </p>
          </div>

          {/* Shopping Information */}
          <div className="glassBtn mt-7 rounded-2xl p-4 sm:mt-8 sm:rounded-3xl sm:p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="font-Neue-Montreal-Bold text-lg text-white sm:text-xl">
                  {t('productDetails.shoppingInfo')}
                </h2>

                <p className="mt-1 text-xs text-white/40">
                  {t('productDetails.shoppingInfoSubtitle')}
                </p>
              </div>

              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05]">
                <svg
                  className="h-4 w-4 text-white/70"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 3v18M3 12h18" />
                </svg>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
              {shoppingItems.map((item, index) => (
                <div
                  key={item.title}
                  className="group flex min-w-0 items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.025] p-3 transition-all duration-300 hover:border-white/15 hover:bg-white/[0.06] sm:gap-4 sm:p-4"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] transition-colors duration-300 group-hover:bg-white/10 sm:h-12 sm:w-12">
                    <img
                      src={item.icon}
                      alt=""
                      className="h-5 w-5 object-contain opacity-70 transition-opacity group-hover:opacity-100"
                    />
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate font-Neue-Montreal-Bold text-sm text-white sm:text-base">
                      {item.title}
                    </h3>

                    <p className="mt-1 truncate font-Neue-Montreal-Medium text-[11px] text-white/40 sm:text-xs">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
