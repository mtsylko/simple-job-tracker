import { useState } from 'react';
import { Menu } from '@base-ui/react/menu';
import { ChevronRight, type LucideIcon } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel
} from '@job-tracker/ui/components/dropdown-menu';
import {
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem
} from '@job-tracker/ui/components/sidebar';
import { cn } from '@job-tracker/ui/lib/utils';

import {
  NAV_ROW_CLASS,
  TOUCH_ROW_CLASS,
  type SidebarNavItem,
  type SidebarNavSize
} from './SidebarNavLink';

export type SidebarNavGroupItem = {
  title: string;
  icon: LucideIcon;
  items: SidebarNavItem[];
};

export function SidebarNavGroup({
  group,
  size = 'default'
}: {
  group: SidebarNavGroupItem;
  size?: SidebarNavSize;
}) {
  const { pathname } = useLocation();
  const active = group.items.some((item) => item.matches(pathname));
  const [open, setOpen] = useState(active);
  const [wasActive, setWasActive] = useState(active);
  const [flyoutOpen, setFlyoutOpen] = useState(false);

  // Landing on one of the group's pages from elsewhere opens it again.
  if (active !== wasActive) {
    setWasActive(active);
    if (active) setOpen(true);
  }

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        isActive={active && !open}
        className={cn(
          NAV_ROW_CLASS,
          'group-data-[collapsible=icon]:hidden',
          size === 'touch' && TOUCH_ROW_CLASS
        )}
      >
        <group.icon />
        <span className="flex-1 truncate">{group.title}</span>
        <ChevronRight
          className={cn(
            'text-muted-foreground transition-transform',
            open && 'rotate-90'
          )}
          aria-hidden="true"
        />
      </SidebarMenuButton>
      {open ? (
        // On touch the rule sits under the group's icon and sub-row icons line up with its label.
        <SidebarMenuSub className={cn(size === 'touch' && 'mx-6.5 gap-px')}>
          {group.items.map((item) => (
            <SidebarMenuSubItem key={item.href}>
              <SidebarMenuSubButton
                render={<Link to={item.href} />}
                isActive={item.matches(pathname)}
                className={cn(
                  'font-medium data-[size=md]:text-sm [&>svg]:text-current',
                  size === 'touch' && 'h-12 gap-3 px-3'
                )}
              >
                <item.icon aria-hidden="true" />
                <span>{item.title}</span>
              </SidebarMenuSubButton>
            </SidebarMenuSubItem>
          ))}
        </SidebarMenuSub>
      ) : null}

      {/* The icon rail hides sub-lists, so there the group opens as a flyout. */}
      {size === 'default' ? (
        <DropdownMenu open={flyoutOpen} onOpenChange={setFlyoutOpen}>
          <Menu.Trigger
            render={
              <SidebarMenuButton
                isActive={active}
                // The tooltip would cover the flyout's own heading.
                tooltip={{ children: group.title, hidden: flyoutOpen }}
                className={cn(
                  NAV_ROW_CLASS,
                  'hidden group-data-[collapsible=icon]:flex'
                )}
              />
            }
          >
            <group.icon />
            <span className="flex-1 truncate">{group.title}</span>
          </Menu.Trigger>
          <DropdownMenuContent
            side="right"
            align="start"
            sideOffset={8}
            className="w-44"
          >
            <DropdownMenuLabel className="text-muted-foreground">
              {group.title}
            </DropdownMenuLabel>
            {group.items.map((item) => (
              <DropdownMenuItem
                key={item.href}
                render={<Link to={item.href} />}
                className="gap-2 text-popover-foreground"
              >
                <item.icon className="size-4" aria-hidden="true" />
                {item.title}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
    </SidebarMenuItem>
  );
}
