import { useContext } from 'react';
import { I18nContext } from '../I18nContext';

/**
 * Main translation hook.
 *
 * const { t, language, dir, localizePath, setLanguage } = useTranslation();
 * t('products.found', { count: 12 })
 */
export function useTranslation() {
  const context = useContext(I18nContext);

  if (!context) {
    throw new Error('useTranslation must be used inside <I18nProvider>.');
  }

  return context;
}

export default useTranslation;
