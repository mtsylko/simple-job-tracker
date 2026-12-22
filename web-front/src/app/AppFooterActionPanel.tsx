import { useCallback } from 'react';

import { useIsMobile } from '@job-tracker/ui/hooks/use-mobile';
import { cn } from '@job-tracker/ui/lib/utils';

import { useAppFooterActionNode } from './app-footer-action-hooks';

// Toasts read --app-footer-height to rise above the bar (App.tsx)
function useShareFooterHeight() {
  return useCallback((footer: HTMLElement | null) => {
    if (!footer) return;
    const root = document.documentElement;
    const observer = new ResizeObserver(() => {
      const { height } = footer.getBoundingClientRect();
      root.style.setProperty('--app-footer-height', `${height}px`);
    });
    observer.observe(footer);
    return () => {
      observer.disconnect();
      root.style.removeProperty('--app-footer-height');
    };
  }, []);
}

export function AppFooterActionPanel() {
  const actionNode = useAppFooterActionNode();
  const isMobile = useIsMobile();
  const footerRef = useShareFooterHeight();

  if (!actionNode) {
    return null;
  }

  return (
    <footer
      ref={footerRef}
      className="sticky bottom-0 z-4 border-t border-border bg-background/90 backdrop-blur-[10px] backdrop-saturate-[140%]"
    >
      {/* Phones trim the bar so its taller full-width button keeps the bar's height */}
      <div
        className={cn(
          'flex w-full items-center px-(--page-gutter)',
          isMobile ? 'py-2' : 'py-3.5'
        )}
      >
        {actionNode}
      </div>
    </footer>
  );
}
