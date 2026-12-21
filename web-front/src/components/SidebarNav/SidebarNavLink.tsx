import type { LucideIcon } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

import {
  SidebarMenuButton,
  SidebarMenuItem
} from '@job-tracker/ui/components/sidebar';
import { cn } from '@job-tracker/ui/lib/utils';

export type SidebarNavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  badge?: string | number;
  matches: (pathname: string) => boolean;
};

/** `touch` is the phone drawer: rows tall enough for a thumb. */
export type SidebarNavSize = 'default' | 'touch';

export const TOUCH_ROW_CLASS = 'h-12 gap-3 px-4 text-sm [&_svg]:size-5';

/** Every sidebar row; the hand, as links get on their own, for rows that are buttons too. */
export const NAV_ROW_CLASS =
  'cursor-pointer font-medium text-sidebar-foreground';

export function SidebarNavLink({
  item,
  size = 'default'
}: {
  item: SidebarNavItem;
  size?: SidebarNavSize;
}) {
  const { pathname } = useLocation();

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        render={<Link to={item.href} />}
        isActive={item.matches(pathname)}
        tooltip={item.title}
        className={cn(NAV_ROW_CLASS, size === 'touch' && TOUCH_ROW_CLASS)}
      >
        <item.icon />
        <span className="flex-1 truncate">{item.title}</span>
        {item.badge !== undefined ? (
          <span className="num text-2xs text-muted-foreground group-data-[collapsible=icon]:hidden">
            {item.badge}
          </span>
        ) : null}
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}
