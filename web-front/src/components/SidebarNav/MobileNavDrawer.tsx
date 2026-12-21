import type { MouseEvent, ReactNode } from 'react';
import { Drawer } from '@base-ui/react/drawer';
import { X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { ROUTES } from '@/app/routes';
import { SidebarUserMenu } from '@/components/SidebarUserMenu';
import { Button } from '@job-tracker/ui/components/button';

// The phone's navigation, after Material 3's modal navigation drawer.
export function MobileNavDrawer({
  open,
  onOpenChange,
  secondary,
  children
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Rows pinned under the scrolling nav, above the user, as the desktop rail's foot group. */
  secondary?: ReactNode;
  children: ReactNode;
}) {
  const { t } = useTranslation('common');

  // React events cross portals, so this also sees the user menu's Profile link.
  const closeOnLink = (event: MouseEvent) => {
    if ((event.target as Element).closest('a[href]')) onOpenChange(false);
  };

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange} swipeDirection="left">
      <Drawer.Portal>
        <Drawer.Backdrop className="fixed inset-0 z-50 bg-black/32 opacity-[calc(1-var(--drawer-swipe-progress))] transition-opacity duration-300 ease-[cubic-bezier(0.2,0,0,1)] data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none" />
        <Drawer.Viewport className="fixed inset-0 z-50">
          <Drawer.Popup
            onClick={closeOnLink}
            className="fixed inset-y-0 left-0 flex w-[min(320px,calc(100vw-56px))] flex-col bg-sidebar text-sidebar-foreground shadow-lg outline-none transition-transform duration-300 ease-[cubic-bezier(0.2,0,0,1)] [transform:translateX(var(--drawer-swipe-movement-x))] data-ending-style:[transform:translateX(-100%)] data-starting-style:[transform:translateX(-100%)] motion-reduce:transition-none"
          >
            <Drawer.Title className="sr-only">
              {t('sidebar.primaryNavigation')}
            </Drawer.Title>
            <Drawer.Description className="sr-only">
              {t('sidebar.mobileDescription')}
            </Drawer.Description>

            <div className="flex h-16 shrink-0 items-center justify-between gap-2 pr-2 pl-7">
              <Link
                to={ROUTES.applications}
                className="flex h-full min-w-0 items-center gap-3 text-sidebar-foreground outline-none"
                aria-label={t('sidebar.goToApplications')}
              >
                <img
                  src="/icon.svg"
                  alt={t('brand.name')}
                  className="size-8 shrink-0 rounded-md"
                />
                <span className="min-w-0 truncate text-lg font-medium tracking-display text-foreground [text-box:cap_alphabetic]">
                  {t('brand.name')}
                </span>
              </Link>
              <Drawer.Close
                aria-label={t('layout.closeMenu')}
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-12 shrink-0 text-sidebar-foreground/70 hover:text-sidebar-foreground"
                  />
                }
              >
                <X className="size-5" aria-hidden="true" />
              </Drawer.Close>
            </div>

            <Drawer.Content className="min-h-0 flex-1 overflow-y-auto px-3 pt-2 pb-4">
              {children}
            </Drawer.Content>

            {secondary && <div className="shrink-0 px-3 pb-2">{secondary}</div>}

            {/* The avatar lines up with the nav icons above it. */}
            <div className="shrink-0 border-t border-sidebar-border px-5 py-3">
              <SidebarUserMenu size="touch" />
            </div>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
