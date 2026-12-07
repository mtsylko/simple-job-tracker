import { useEffect } from 'react';
import { matchPath, useLocation } from 'react-router-dom';

import { useAnalyticsConsentStore } from '@/lib/analytics-consent-store';
import {
  disableGoogleAnalytics,
  enableGoogleAnalytics,
  trackPageView
} from '@/lib/google-analytics';

import { ROUTES } from './routes';

// Counting these would put pages nobody sees at the top of the report.
const REDIRECT_ONLY: string[] = [
  ROUTES.home,
  ROUTES.taxonomies,
  ROUTES.fallback
];

const ROUTE_PATTERNS = Object.values(ROUTES).filter(
  (pattern) => !REDIRECT_ONLY.includes(pattern)
);

// Patterns, never resolved paths, keep record ids out of analytics; unmatched paths go uncounted.
function toRoutePattern(pathname: string): string | undefined {
  return ROUTE_PATTERNS.find((pattern) => matchPath(pattern, pathname));
}

export function useGoogleAnalytics(): void {
  const { pathname } = useLocation();
  const granted = useAnalyticsConsentStore(
    (state) => state.choice === 'granted'
  );

  useEffect(() => {
    if (granted) enableGoogleAnalytics();
    else disableGoogleAnalytics();
  }, [granted]);

  // Re-runs on accept, so the page the visitor accepted on is counted too.
  useEffect(() => {
    const pattern = toRoutePattern(pathname);
    if (granted && pattern) trackPageView(pattern);
  }, [pathname, granted]);
}
