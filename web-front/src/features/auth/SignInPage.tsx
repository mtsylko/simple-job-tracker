import { useEffect } from 'react';

import { clearViewAs } from '@/lib/view-as';

import { SignInFooter } from './components/SignInFooter';
import { SignInGitHubButton } from './components/SignInGitHubButton';
import { SignInPanel } from './components/SignInPanel';

export function SignInPage() {
  // Logging out lands here, so the next account in this tab never inherits an admin's view.
  useEffect(() => {
    clearViewAs();
  }, []);

  return (
    <div className="flex min-h-0 flex-1 overflow-y-auto bg-warm-bg">
      <div className="relative flex min-h-svh w-full flex-col">
        {/* Dot grid that fades out towards the edges and dims under the sign-in block. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,var(--warm-line-2)_1px,transparent_1.6px)] bg-size-[20px_20px] opacity-45 [mask-composite:intersect] [mask-image:radial-gradient(ellipse_70%_70%_at_50%_45%,black_20%,transparent_100%),radial-gradient(280px_240px_at_50%_calc(50%_-_28px),rgb(0_0_0/0.35)_70%,black_100%)]"
        />
        <div className="absolute top-5 right-5 z-10 flex gap-2">
          <SignInGitHubButton />
        </div>
        <main className="relative flex flex-1 items-center justify-center px-6 py-14">
          <SignInPanel />
        </main>
        <SignInFooter />
      </div>
    </div>
  );
}
