import { useTranslation } from 'react-i18next';

import { Button } from '@job-tracker/ui/components/button';
import { GitHubIcon, SOURCE_REPO_URL } from '@/lib/source-repo';
import { cn } from '@job-tracker/ui/lib/utils';

export function SignInGitHubButton({ className }: { className?: string }) {
  const { t } = useTranslation('common');

  return (
    <Button
      variant="outline"
      nativeButton={false}
      render={<a href={SOURCE_REPO_URL} target="_blank" rel="noreferrer" />}
      className={cn(
        'h-9 gap-2 rounded-xl border-warm-line-2 bg-warm-surface px-3.5 text-sm text-ink hover:bg-warm-surface-2',
        className
      )}
    >
      <GitHubIcon aria-hidden="true" />
      {t('sourceRepo.star')}
    </Button>
  );
}
