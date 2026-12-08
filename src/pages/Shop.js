import { useRef, useState, useEffect, useMemo } from 'react';
import gsap from 'gsap';
import { GlassElement } from '../components/GlassElement/GlassElement';
import SEO from '../components/SEO';
import { LocalizedLink } from '../i18n';
import { useTranslation } from '../i18n/hooks/useTranslation';
import house from '../assets/images/icons/collectionHouse.svg';
import car from '../assets/images/icons/collectionCar.svg';
import character from '../assets/images/icons/collectionCharacter.svg';
import bgImage from '../assets/images/projects/library-4k.webp';
import trendUp from '../assets/images/icons/trend-up.svg';
import rightArrow from '../assets/images/icons/right-arrow.svg';
import dotIcon from '../assets/images/icons/redDot.svg';
import star from '../assets/images/icons/star.svg';
import { Skeleton } from '../components/skeleton';

const CACHE_KEY = 'shopProducts';
const CACHE_DURATION = 5 * 60 * 1000;

const imageProxy = (url) => {
  if (!url) return url;
  return `/api/image?url=${encodeURIComponent(url)}`;
};

const getCachedShopProducts = () => {
  try {
    const cached = sessionStorage.getItem(CACHE_KEY);
    if (!cached) return null;
    const parsed = JSON.parse(cached);
    if (!parsed || !Array.isArray(parsed.products) || !parsed.cachedAt) return null;
    if (Date.now() - parsed.cachedAt > CACHE_DURATION) {
      sessionStorage.removeItem(CACHE_KEY);
      return null;
    }
    return parsed;
  } catch {
    sessionStorage.removeItem(CACHE_KEY);
    return null;
  }
};

export default function AllProducts() {
  const { t } = useTranslation();

  const faqs = useMemo(
    () => [
      { id: 1, q: t('shop.faq.q1'), a: t('shop.faq.a1') },
      { id: 2, q: t('shop.faq.q2'), a: t('shop.faq.a2') },
      { id: 3, q: t('shop.faq.q3'), a: t('shop.faq.a3') },
      { id: 4, q: t('shop.faq.q4'), a: t('shop.faq.a4') },
    ],
    [t]
  );

  const [activeId, setActiveId] = useState(null);
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const refs = useRef({});

  const toggleFaq = (id) => {
    const el = refs.current[id];
    if (!el) return;

    if (activeId === id) {
      gsap.to(el, { height: 0, opacity: 0, duration: 0.3, ease: 'power2.in' });
      setActiveId(null);
    } else {
      if (activeId && refs.current[activeId]) {
        gsap.to(refs.current[activeId], { height: 0, opacity: 0, duration: 0.3 });
      }
      gsap.fromTo(
        el,
        { height: 0, opacity: 0 },
        { height: el.scrollHeight, opacity: 1, duration: 0.4, ease: 'power2.out' }
      );
      setActiveId(id);
    }
  };

  const productRefs = useRef([]);
  productRefs.current = [];

  const [variantsMap, setVariantsMap] = useState({});

  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoading(true);

      try {
        const cached = getCachedShopProducts();
        if (cached) {
          setProducts(cached.products);
          setVariantsMap(cached.variantsMap);
          setIsLoading(false);
          return;
        }

        const response = await fetch('/api/products?page_size=100');
        const data = await response.json();

        if (data.success && data.products) {
          const sorted = [...data.products].sort(
            (a, b) => Number(b.raw_product?.sales_count || 0) - Number(a.raw_product?.sales_count || 0)
          );
          const top3 = sorted.slice(0, 3);

          const map = {};
          for (const product of top3) {
            map[product.id] = product.variants || [];
          }

          setProducts(top3);
          setVariantsMap(map);

          try {
            sessionStorage.setItem(
              CACHE_KEY,
              JSON.stringify({
                products: top3,
                variantsMap: map,
                cachedAt: Date.now(),
              })
            );
          } catch (cacheError) {
            console.warn('Shop product cache could not be saved:', cacheError);
          }
        }
      } catch (err) {
        console.error('Shop products loading error:', err);

        const cached = getCachedShopProducts();
        if (cached) {
          setProducts(cached.products);
          setVariantsMap(cached.variantsMap);
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, []);

  return (
    <div id="shop">
      <SEO
        path="/shop"
        title={t('meta.shop.title')}
        description={t('meta.shop.description')}
      />
      <div className="h-screen">
        <img
          className="absolute start-0 top-0 h-screen w-full object-cover"
          alt={t('shop.backgroundAlt')}
          src={bgImage}
        />

        <div className="relative z-10 flex h-[95vh] flex-col items-center justify-center gap-4 text-center sm:gap-10">
          <h1 className="font-Neue-Montreal-Bold text-3xl tracking-3pct text-white sm:px-5 sm:text-5xl lg:text-6xl xl:text-8xl">
            {t('shop.heroTitle')}
          </h1>
          <p className="max-w-xs font-Neue-Montreal-Bold text-xs tracking-3pct text-white sm:max-w-xl sm:text-xl xl:max-w-3xl xl:text-3xl">
            {t('shop.heroDescriptionLeading')}{' '}
            <span className="text-secondery">{t('shop.heroDescriptionAccent')}</span>
          </p>

          <LocalizedLink
            to="/products"
            className="flex h-[35px] w-[115px] cursor-pointer items-center justify-center rounded-3xl font-Neue-Montreal-Regular text-xs text-white sm:h-[43px] sm:w-[135px] sm:text-sm xl:h-[45px] xl:w-[157px] xl:text-base"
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
              {t('shop.shopNow')}
              <img
                src={trendUp}
                className="ms-2 mt-0.5 w-2 dir-flip xl:w-3"
                alt=""
                aria-hidden="true"
              />
            </GlassElement>
          </LocalizedLink>
        </div>
      </div>
      <div className="container">
        <div className="mt-10 w-full xl:mt-0">
          <div className="grid grid-cols-1 gap-10 xl:grid-cols-2">
            <div className="xl:row-start-0 row-start-2 flex h-full flex-col gap-4 sm:flex-row sm:flex-wrap">
              <div className="flex w-full flex-col items-center gap-5 sm:flex-row">
                <div className="flex h-[260px] w-full items-center justify-center rounded-xl bg-[#0F0F0F] sm:w-full">
                  <img src={house} alt={t('shop.houseAlt')} className="px-3" />
                </div>
                <div className="flex h-[260px] w-full items-center justify-center rounded-xl bg-[#0F0F0F] sm:w-full">
                  <img src={character} alt={t('shop.characterAlt')} className="px-3" />
                </div>
                <div className="flex h-[260px] w-full items-center justify-center rounded-xl bg-[#0F0F0F] sm:w-full">
                  <img src={car} alt={t('shop.carAlt')} className="px-3" />
                </div>
              </div>
              <div className="flex w-full flex-col justify-between xs:flex-row">
                <p className="max-w-xs flex-1 pe-5 font-Neue-Montreal-Medium text-xs tracking-3pct text-secondery sm:max-w-md sm:text-base xl:text-lg">
                  {t('shop.newArrivalDescription')}
                </p>
                <LocalizedLink
                  to="/products"
                  className="glassBtn mt-3 flex h-[35px] w-[115px] cursor-pointer items-center justify-center gap-2 rounded-3xl font-Neue-Montreal-Regular text-xs text-white xs:mt-0 sm:h-[43px] sm:w-[135px] sm:text-sm xl:h-[45px] xl:w-[157px] xl:text-base"
                >
                  {t('shop.moreProducts')}
                  <img
                    src={trendUp}
                    alt=""
                    aria-hidden="true"
                    className="mt-0.5 w-2 dir-flip sm:w-3"
                  />
                </LocalizedLink>
              </div>
            </div>

            <div className="row-start-0 xl:row-start-2">
              <h2 className="font-Neue-Montreal-Bold text-3xl tracking-3pct text-white sm:text-5xl lg:text-6xl xl:text-7xl 2xl:text-8xl">
                {t('shop.collectionsTitle')}
              </h2>
              <p className="mt-5 font-Neue-Montreal-Bold text-xs leading-relaxed tracking-3pct text-white sm:mt-10 sm:text-xl xl:text-2xl">
                {t('shop.collectionsDescriptionLeading')}{' '}
                <span className="text-secondery">{t('shop.collectionsDescriptionAccent')}</span>
              </p>
            </div>
          </div>
        </div>
        <div className="mt-16">
          <div className="flex flex-wrap items-center justify-between">
            <div className="flex max-w-max gap-1">
              <img src={star} alt="" aria-hidden="true" className="w-7 sm:w-10 lg:w-14 xl:w-20" />
              <h2 className="pe-5 font-Neue-Montreal-Bold text-3xl tracking-3pct text-white sm:text-5xl lg:pe-0 lg:text-6xl xl:text-8xl">
                {t('shop.newArrival')}
              </h2>
            </div>
            <div className="hidden flex-1 items-center px-10 lg:flex">
              <div className="h-4 w-4 rounded-full bg-white"></div>
              <div className="h-1 w-full bg-white text-white"></div>
              <div className="h-4 w-4 rounded-full bg-white"></div>
            </div>
            <p className="mt-2 max-w-md font-Neue-Montreal-Medium text-xs tracking-3pct text-secondery sm:text-base lg:mt-0 xl:text-lg">
              {t('shop.newArrivalDescription')}
            </p>
          </div>
          <div className="mt-10 grid w-full grid-cols-1 gap-8 overflow-hidden lg:grid-cols-2 xl:grid-cols-3">
            {isLoading
              ? Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex h-[350px] w-full rounded-[48px] bg-neutral-800 p-2">
                    <div className="flex w-full flex-col self-end">
                      <div className="h-[100px] w-full rounded-[38px] bg-white/10 p-4 backdrop-blur-md sm:p-[14px]">
                        <Skeleton className="h-6 w-2/3 rounded-3xl" />
                        <div className="mt-3 flex items-center justify-between">
                          <Skeleton className="h-5 w-20 rounded-3xl" />
                          <Skeleton className="h-10 w-[95px] rounded-3xl" />
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              : products.map((product) => (
                  <LocalizedLink
                    ref={(el) => {
                      if (el && !productRefs.current.includes(el)) {
                        productRefs.current.push(el);
                      }
                    }}
                    state={{ product, variants: variantsMap[product.id] }}
                    to={`/product/${product.id}`}
                    key={product.id}
                    aria-label={t('products.viewProduct', { name: product.name })}
                  >
                    <div
                      className="model flex h-[350px] w-full rounded-[48px] bg-cover bg-center p-2 [text-shadow:_0_1px_10px_#000]"
                      style={{ backgroundImage: `url(${imageProxy(product.preview_url)})` }}
                    >
                      <div className="flex w-full flex-col self-end">
                        <GlassElement
                          width={'100%'}
                          height={'100px'}
                          radius={38}
                          depth={10}
                          blur={4}
                          chromaticAberration={3}
                        >
                          <div className="px-4 py-3 sm:px-[21px] sm:py-[14px]">
                            <h2 className="font-Neue-Montreal-Bold text-xl text-white sm:text-2xl">
                              {product.name}
                            </h2>
                            <div className="flex items-center justify-between sm:mt-1">
                              <p className="font-Neue-Montreal-Bold text-base text-white sm:text-lg">
                                {product.price}
                                <span className="ms-2 font-Neue-Montreal-Regular text-sm text-white/50 sm:text-base">
                                  {t('common.currencyDollar')}
                                </span>
                              </p>
                              <span className="flex h-[40px] w-[95px] items-center justify-center gap-1.5 rounded-3xl bg-white font-Neue-Montreal-Bold text-sm text-[#262626]">
                                <img src={dotIcon} alt="" aria-hidden="true" loading="lazy" />
                                {t('common.price')}
                              </span>
                            </div>
                          </div>
                        </GlassElement>
                      </div>
                    </div>
                  </LocalizedLink>
                ))}
          </div>
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-2 rounded-[50px] bg-[#0F0F0F] px-8 py-8 font-Neue-Montreal-Bold text-white sm:gap-10 sm:px-10 sm:py-10 lg:h-[300px] xl:h-[350px]">
          <div className="space-y-3 sm:space-y-6 xl:space-y-10">
            <h2 className="text-3xl tracking-3pct sm:text-5xl lg:text-5xl xl:text-6xl 2xl:text-7xl">
              {t('shop.faqTitle')}
            </h2>
            <p className="max-w-sm font-Neue-Montreal-Bold text-xs tracking-3pct text-white sm:max-w-md sm:text-sm xl:max-w-2xl xl:text-xl">
              {t('shop.faqDescriptionLeading')}{' '}
              <span className="text-secondery">{t('shop.faqDescriptionAccent')}</span>
            </p>
          </div>
          <div className="flex h-full w-full max-w-2xl flex-col items-center justify-center lg:flex-1 xl:ps-10">
            {faqs.map((item, index) => (
              <div key={item.id} className="w-full">
                <button
                  type="button"
                  className="flex w-full cursor-pointer items-center justify-between gap-4 py-2 text-start xl:py-3"
                  onClick={() => toggleFaq(item.id)}
                  aria-expanded={activeId === item.id}
                  aria-controls={`shop-faq-answer-${item.id}`}
                >
                  <h3 className="text-lg sm:text-xl xl:text-2xl">{item.q}</h3>
                  <span className="glassBtn flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full sm:h-9 sm:w-9">
                    <img
                      src={rightArrow}
                      alt=""
                      aria-hidden="true"
                      className={`w-3 duration-300 sm:w-4 ${
                        activeId === item.id ? 'rotate-90' : ''
                      }`}
                    />
                  </span>
                </button>
                <div
                  id={`shop-faq-answer-${item.id}`}
                  ref={(el) => (refs.current[item.id] = el)}
                  className="h-0 overflow-hidden ps-5 text-xs tracking-3pct text-secondery opacity-0 sm:text-base xl:text-lg"
                >
                  <div className="pb-4">{item.a}</div>
                </div>
                {index !== faqs.length - 1 && <hr className="border-1 border-white" />}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
