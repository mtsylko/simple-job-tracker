import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router-dom';

import { router } from '@/app/AppRoutes';
import { AppUiLabelsProvider } from '@/app/app-ui-labels-provider';
import { CookieConsentBanner } from '@/components/CookieConsentBanner';
import { Toaster } from '@job-tracker/ui/components/sonner';
import { queryClient } from '@/lib/query-client';

function App() {
  return (
    <AppUiLabelsProvider>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
      {/* Outside the routes, so it shows on the sign-in page as well */}
      <CookieConsentBanner />
      {/* On the page gutter, above a form's save bar while one is up; rem, so it follows the root size */}
      <Toaster
        position="bottom-right"
        offset={{
          bottom: 'calc(var(--app-footer-height, 0px) + 1.75rem)',
          right: '1.75rem'
        }}
        mobileOffset={{
          bottom: 'calc(var(--app-footer-height, 0px) + 1rem)',
          right: '1rem'
        }}
        expand
        richColors
        closeButton
      />
    </AppUiLabelsProvider>
  );
}

export default App;
