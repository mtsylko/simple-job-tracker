import { Component, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { PageError } from '@job-tracker/ui/page';

function RouteErrorFallback() {
  const { t } = useTranslation('common');

  return (
    <PageError
      title={t('errorBoundary.title')}
      hint={t('errorBoundary.body')}
      retry={{
        label: t('errorBoundary.reload'),
        onClick: () => window.location.reload()
      }}
    />
  );
}

type RouteErrorBoundaryProps = {
  children: ReactNode;
  /** The current path: moving to another page clears the error. */
  resetKey: string;
};

type RouteErrorBoundaryState = { hasError: boolean; resetKey: string };

/** Catches a render error in the page, so the sidebar stays usable instead of the whole app going blank. */
export class RouteErrorBoundary extends Component<
  RouteErrorBoundaryProps,
  RouteErrorBoundaryState
> {
  state: RouteErrorBoundaryState = {
    hasError: false,
    resetKey: this.props.resetKey
  };

  static getDerivedStateFromError(): Partial<RouteErrorBoundaryState> {
    return { hasError: true };
  }

  static getDerivedStateFromProps(
    props: RouteErrorBoundaryProps,
    state: RouteErrorBoundaryState
  ): Partial<RouteErrorBoundaryState> | null {
    return props.resetKey === state.resetKey
      ? null
      : { hasError: false, resetKey: props.resetKey };
  }

  render(): ReactNode {
    return this.state.hasError ? <RouteErrorFallback /> : this.props.children;
  }
}
