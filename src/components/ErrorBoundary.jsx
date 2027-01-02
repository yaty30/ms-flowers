import React from 'react';
import i18n from '@/i18n';
import { Flower2, RotateCcw } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    if (import.meta.env.DEV) {
      console.error('ErrorBoundary caught:', error);
    }
  }

  handleReset = () => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <main className="flex min-h-[70dvh] items-center justify-center bg-background px-6 py-20 text-center">
          <div className="max-w-[420px]">
            <Flower2
              className="mx-auto h-8 w-8 text-muted-foreground"
              strokeWidth={1.4}
            />
            <h1 className="mt-4 font-serif text-[28px] font-normal text-foreground">
              {i18n.t('states.unexpectedErrorTitle')}
            </h1>
            <p className="mt-2 text-[14px] leading-[1.7] text-muted-foreground">
              {i18n.t('states.unexpectedErrorDesc')}
            </p>
            <button
              type="button"
              onClick={this.handleReset}
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-[6px] bg-botanical px-6 text-[13px] font-medium text-background transition-colors hover:bg-botanical/90 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span>{i18n.t('states.tryAgain')}</span>
            </button>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}
