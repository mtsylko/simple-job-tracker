import { MessageSquareText } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import {
  NAV_ROW_CLASS,
  TOUCH_ROW_CLASS,
  type SidebarNavSize
} from '@/components/SidebarNav/SidebarNavLink';
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem
} from '@job-tracker/ui/components/sidebar';
import { getViewAs } from '@/lib/view-as';
import { cn } from '@job-tracker/ui/lib/utils';

/** The sidebar's foot row, after shadcn's NavSecondary; the layout owns the dialog it opens. */
export function FeedbackNavItem({
  size = 'default',
  onOpen
}: {
  size?: SidebarNavSize;
  onOpen: () => void;
}) {
  const { t } = useTranslation('feedback');

  // A viewed account is read-only, so it cannot send feedback.
  if (getViewAs() !== null) {
    return null;
  }

  const label = t('launcher.label');

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton
          type="button"
          tooltip={label}
          onClick={onOpen}
          className={cn(
            NAV_ROW_CLASS,
            size === 'touch' && TOUCH_ROW_CLASS,
            'gap-2.5 border border-transparent group-data-[collapsible=icon]:border-0'
          )}
        >
          {/* The user row's border, size-7 avatar slot and gap-2.5, so icon and label line up with it */}
          <span className="grid size-7 shrink-0 place-items-center group-data-[collapsible=icon]:size-4">
            <MessageSquareText />
          </span>
          <span className="flex-1 truncate">{label}</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
