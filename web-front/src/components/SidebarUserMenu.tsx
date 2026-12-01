import { ChevronsUpDown, Cookie, LogOut, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { useCurrentUser } from '@/features/auth/use-current-user';
import { clearTaxonomyCache } from '@/features/taxonomies/taxonomy-store';
import { useAnalyticsConsentStore } from '@/lib/analytics-consent-store';
import { isAnalyticsEnabled } from '@/lib/google-analytics';
import { GitHubIcon, SOURCE_REPO_URL } from '@/lib/source-repo';
import { cn } from '@/lib/utils';

import { ROUTES } from '@/app/routes';
import { LanguageSubmenu } from '@/app/LanguageSubmenu';
import { ThemeMenuItems } from '@/app/ThemeMenuItems';

function userInitials(displayName: string | null, email: string): string {
  if (displayName) {
    const parts = displayName.trim().split(/\s+/);
    if (parts.length >= 2)
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    return parts[0][0].toUpperCase();
  }
  return email[0].toUpperCase();
}

// Phone rows, after Material 3's menu items.
const TOUCH_ITEM_CLASS =
  'min-h-12 px-3 text-base [&_svg]:size-5 [&>span]:gap-3';

/**
 * The whole footer row is the menu trigger, rather than a text block with icon
 * buttons beside it: two competing buttons truncated the email, and anything
 * placed outside the trigger disappears when the sidebar collapses to icons.
 */
export function SidebarUserMenu({
  size = 'default'
}: {
  /** `touch` is the phone drawer: a short menu as wide as the row, with thumb-sized items. */
  size?: 'default' | 'touch';
}) {
  const touch = size === 'touch';
  const itemClassName = touch ? TOUCH_ITEM_CLASS : undefined;
  const { user } = useCurrentUser();
  const { t } = useTranslation('common');
  const reviewCookieConsent = useAnalyticsConsentStore((state) => state.review);

  const label = user?.displayName ?? user?.email ?? '';
  const avatarUrl = user?.avatarUrl ?? null;
  const showAvatar = avatarUrl !== null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t('sidebar.userMenu')}
        className="h-auto w-full cursor-pointer justify-start gap-2.5 rounded-md border-transparent bg-transparent px-2 py-2 text-left hover:bg-sidebar-accent hover:text-sidebar-accent-foreground group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!"
      >
        {showAvatar ? (
          <img
            src={avatarUrl}
            alt=""
            referrerPolicy="no-referrer"
            className="size-7 shrink-0 rounded-full object-cover"
          />
        ) : (
          <div className="grid size-7 shrink-0 place-items-center rounded-full bg-accent text-sm font-medium text-accent-foreground">
            {user ? userInitials(user.displayName, user.email) : '…'}
          </div>
        )}
        <div className="min-w-0 flex-1 leading-tight group-data-[collapsible=icon]:hidden">
          <div className="truncate text-sm font-medium text-foreground">
            {label}
          </div>
          <div className="truncate text-xs text-muted-foreground">
            {user?.email ?? ''}
          </div>
        </div>
        <ChevronsUpDown
          className="size-4 shrink-0 text-muted-foreground group-data-[collapsible=icon]:hidden"
          aria-hidden="true"
        />
      </DropdownMenuTrigger>

      {/* On phones, as shadcn's NavUser block does on mobile: as wide as the row it opens from. */}
      <DropdownMenuContent
        side="top"
        align="start"
        alignOffset={touch ? 0 : 32}
        sideOffset={8}
        className={cn('w-56', touch && 'w-(--anchor-width)')}
      >
        {/* `text-popover-foreground` overrides the base-layer anchor colour, so
            the link row reads the same as the plain menu rows beside it. */}
        <DropdownMenuItem
          render={<Link to={ROUTES.profile} />}
          className={cn('text-popover-foreground', itemClassName)}
        >
          <span className="flex items-center gap-2">
            <UserRound className="size-4" aria-hidden="true" />
            {t('sidebar.profile')}
          </span>
        </DropdownMenuItem>
        {!touch && <LanguageSubmenu />}
        {/* Phones answer under Profile: the banner would open behind the drawer. */}
        {isAnalyticsEnabled && !touch && (
          <DropdownMenuItem
            onClick={reviewCookieConsent}
            className={itemClassName}
          >
            <span className="flex items-center gap-2">
              <Cookie className="size-4" aria-hidden="true" />
              {t('cookieConsent.settings')}
            </span>
          </DropdownMenuItem>
        )}
        {!touch && (
          <>
            <DropdownMenuSeparator />
            <ThemeMenuItems />
          </>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          render={<a href={SOURCE_REPO_URL} target="_blank" rel="noreferrer" />}
          className={cn('text-popover-foreground', itemClassName)}
        >
          <span className="flex items-center gap-2">
            <GitHubIcon className="size-4" aria-hidden="true" />
            {t('sourceRepo.menuItem')}
          </span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className={itemClassName}
          onClick={() => {
            clearTaxonomyCache();
            window.location.href = '/auth/logout';
          }}
        >
          <span className="flex items-center gap-2">
            <LogOut className="size-4" aria-hidden="true" />
            {t('sidebar.logOut')}
          </span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
