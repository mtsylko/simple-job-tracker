import { Menu } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button } from '@job-tracker/ui/components/button';

import { useAppHeaderActionNode } from './app-header-action-hooks';

// Phones only: the sidebar folds into this bar and the drawer it opens; a form page puts its own close bar here instead.
export function MobileTopBar({
  menuOpen,
  onOpenMenu
}: {
  menuOpen: boolean;
  onOpenMenu: () => void;
}) {
  const { t } = useTranslation('common');
  const pageBar = useAppHeaderActionNode();

  return (
    <header className="sticky top-0 z-20 flex h-12 shrink-0 items-center gap-1 border-b border-border bg-background px-0.5 md:hidden">
      {pageBar ?? (
        <>
          <Button
            variant="ghost"
            size="icon"
            aria-label={t('layout.openMenu')}
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            onClick={onOpenMenu}
            className="size-12 text-foreground"
          >
            <Menu className="size-5" aria-hidden="true" />
          </Button>
          <img src="/icon.svg" alt="" className="size-7 shrink-0 rounded-md" />
          <span className="ml-1.5 truncate text-lg font-medium tracking-display text-foreground [text-box:cap_alphabetic]">
            {t('brand.name')}
          </span>
        </>
      )}
    </header>
  );
}
