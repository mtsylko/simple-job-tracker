import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router-dom';

import { router } from '@/app/AppRoutes';
import { AppUiLabelsProvider } from '@/app/app-ui-labels-provider';
import { CookieConsentBanner } from '@/components/CookieConsentBanner';
import { Toaster } from '@job-tracker/ui/components/sonner';
import { queryClient } from '@/lib/query-client';

// On the page's margins, above a form's save bar while one is up
const TOAST_OFFSET = {
  bottom: 'calc(var(--app-footer-height, 0px) + var(--page-gutter))',
  right: 'var(--page-gutter)',
  // Sonner places a toast by its left edge on phones
  left: 'var(--page-gutter)'
};

function App() {
  return (
    <AppUiLabelsProvider>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
      {/* Outside the routes, so it shows on the sign-in page as well */}
      <CookieConsentBanner />
      <Toaster
        position="bottom-right"
        offset={TOAST_OFFSET}
        mobileOffset={TOAST_OFFSET}
        expand
        richColors
        closeButton
      />
    </AppUiLabelsProvider>
  );
}

export default App;
