import { FeedbackLauncher } from '@/features/feedback/components/FeedbackLauncher';
import { useIsMobile } from '@/hooks/use-mobile';

import { useAppFooterActionNode } from './app-footer-action-hooks';

// Phones drop the launcher while a form's save bar shows: it would sit over the fields
export function AppFeedbackLauncher({
  email,
  className
}: {
  email: string;
  className?: string;
}) {
  const isMobile = useIsMobile();
  const hasSaveBar = Boolean(useAppFooterActionNode());

  if (isMobile && hasSaveBar) {
    return null;
  }

  return <FeedbackLauncher email={email} className={className} />;
}
