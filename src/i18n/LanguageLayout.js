import { Navigate, Outlet, useLocation, useParams } from 'react-router';
import { isSupportedLanguage } from './config';
import { useTranslation } from './hooks/useTranslation';
import { localizePath } from './utils/localizePath';

/**
 * Layout route for /:lang. Invalid first segments (for example an old
 * unprefixed /shop bookmark) are migrated to a language-prefixed URL while
 * preserving the rest of the path.
 */
export default function LanguageLayout() {
  const { lang } = useParams();
  const location = useLocation();
  const { language } = useTranslation();

  if (!isSupportedLanguage(lang)) {
    return <Navigate to={localizePath(location.pathname, language)} replace />;
  }

  return <Outlet />;
}
