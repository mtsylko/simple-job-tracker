import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router-dom';

import { router } from '@/app/AppRoutes';
import { CookieConsentBanner } from '@/components/CookieConsentBanner';
import { Toaster } from '@/components/ui/sonner';
import { queryClient } from '@/lib/query-client';

function App() {
  return (
    <>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
      {/* Outside the routes, so it shows on the sign-in page as well */}
      <CookieConsentBanner />
      {/* Lifted to rest just above the feedback launcher in the same corner */}
      <Toaster
        position="bottom-right"
        offset={{ bottom: 80 }}
        mobileOffset={{ bottom: 72 }}
        richColors
        closeButton
      />
    </>
  );
}

export default App;
