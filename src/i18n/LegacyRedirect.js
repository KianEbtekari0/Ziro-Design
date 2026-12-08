import { Navigate, useLocation } from 'react-router';
import { useTranslation } from './hooks/useTranslation';
import { localizeLocation } from './utils/localizePath';

/**
 * Fallback for the bare "/" URL. The inline bootstrap normally rewrites this
 * before React mounts; this keeps client-side navigation correct if the app is
 * opened without that bootstrap.
 */
export default function LegacyRedirect() {
  const location = useLocation();
  const { language } = useTranslation();

  return <Navigate to={localizeLocation(location, language)} replace />;
}
