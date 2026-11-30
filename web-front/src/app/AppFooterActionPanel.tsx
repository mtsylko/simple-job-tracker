import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

import { useAppFooterActionNode } from './app-footer-action-hooks';

export function AppFooterActionPanel() {
  const actionNode = useAppFooterActionNode();
  const isMobile = useIsMobile();

  if (!actionNode) {
    return null;
  }

  return (
    <footer className="sticky bottom-0 z-4 border-t border-border bg-background/90 backdrop-blur-[10px] backdrop-saturate-[140%]">
      {/* Phones trim the bar so its taller full-width button keeps the bar's height */}
      <div
        className={cn(
          'flex w-full items-center px-4 sm:px-7',
          isMobile ? 'py-2' : 'py-3.5'
        )}
      >
        {actionNode}
      </div>
    </footer>
  );
}
