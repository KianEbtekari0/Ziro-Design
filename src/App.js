import { Routes, Route } from 'react-router';
import { useEffect, Suspense } from 'react';
import React from 'react';
import gsap from 'gsap';
import ScrollSmoother from 'gsap/ScrollSmoother';
import Header from './components/Header';
import Footer from './components/Footer';
import Main from './pages/Main';
import NotFound from './pages/NotFound';
import LanguageLayout from './i18n/LanguageLayout';
import LegacyRedirect from './i18n/LegacyRedirect';
import { useTranslation } from './i18n/hooks/useTranslation';
import './index.css';

gsap.registerPlugin(ScrollSmoother);

const ProductDetails = React.lazy(() => import('./components/ProductDetails'));
const AllProjects = React.lazy(() => import('./pages/AllProjects'));
const Shop = React.lazy(() => import('./pages/Shop'));
const Products = React.lazy(() => import('./pages/Products'));

function PageLoading() {
  const { t } = useTranslation();

  return (
    <div className="flex min-h-[60vh] items-center justify-center font-Neue-Montreal-Medium text-sm text-white/50">
      {t('common.loading')}
    </div>
  );
}

export default function App() {
  useEffect(() => {
    const isMobile = window.innerWidth < 768;

    let smoother;

    if (!isMobile) {
      smoother = ScrollSmoother.create({
        smooth: 1.5,
        effects: true,
      });
    }

    return () => {
      if (smoother) smoother.kill();
    };
  }, []);

  return (
    <div id="smooth-wrapper">
      <div id="smooth-content">
        <Header />
        <Suspense fallback={<PageLoading />}>
          <Routes>
            <Route path="/:lang" element={<LanguageLayout />}>
              <Route index element={<Main />} />
              <Route path="product/:id" element={<ProductDetails />} />
              <Route path="allprojects" element={<AllProjects />} />
              <Route path="shop" element={<Shop />} />
              <Route path="products" element={<Products />} />
              <Route path="*" element={<NotFound />} />
            </Route>
            <Route path="*" element={<LegacyRedirect />} />
          </Routes>
        </Suspense>
        <Footer />
      </div>
    </div>
  );
}
