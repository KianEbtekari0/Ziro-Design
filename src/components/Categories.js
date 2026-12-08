import { useState } from 'react';
import { CATEGORY_KEYS } from '../i18n/config';
import { useTranslation } from '../i18n/hooks/useTranslation';

export default function Categories({ categories = [], filterProducts }) {
  const { t } = useTranslation();
  const [mainCategory, setMainCategory] = useState('Discover');

  return (
    <div className="scroll-visibale relative flex w-full gap-5 overflow-x-auto py-2">
      <div className="flex gap-2 sm:gap-5">
        {categories.length > 0 &&
          categories.map((category, index) => {
            const label = CATEGORY_KEYS[category]
              ? t(CATEGORY_KEYS[category])
              : category || t('products.categories.unknown');

            return (
              <button
                key={index}
                type="button"
                onClick={() => {
                  setMainCategory(category);
                  filterProducts(category);
                }}
                aria-pressed={category === mainCategory}
                className={
                  category === mainCategory
                    ? 'glassBtn flex h-[46px] min-w-[96px] cursor-pointer items-center justify-center rounded-3xl px-4 font-Neue-Montreal-Regular text-sm text-white xl:h-[46px] xl:text-base'
                    : 'flex h-[46px] min-w-[96px] cursor-pointer items-center justify-center rounded-3xl px-4 font-Neue-Montreal-Regular text-sm text-white'
                }
              >
                {label}
              </button>
            );
          })}
      </div>
    </div>
  );
}
