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
      {/* 1rem above the feedback launcher (m-4 sm:m-7, h-10) on its gutter; rem, so it follows the 15px root below lg */}
      <Toaster
        position="bottom-right"
        offset={{ bottom: '5.25rem', right: '1.75rem' }}
        mobileOffset={{ bottom: '4.5rem', right: '1rem' }}
        richColors
        closeButton
      />
    </>
  );
}

export default App;
