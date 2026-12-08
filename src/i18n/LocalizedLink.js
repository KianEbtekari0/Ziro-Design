import { Link } from 'react-router-dom';
import { useTranslation } from './hooks/useTranslation';

/**
 * React Router Link that automatically keeps the active language prefix.
 * External links are left untouched by localizePath(), but should normally use
 * a plain <a> element instead.
 */
export default function LocalizedLink({ to, ...props }) {
  const { localizePath } = useTranslation();

  const localizedTo =
    to && typeof to === 'object'
      ? { ...to, pathname: localizePath(to.pathname || '/') }
      : localizePath(to);

  return <Link to={localizedTo} {...props} />;
}
