import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Link } from 'react-router';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <main className="flex min-h-[100dvh] w-full items-center justify-center bg-[#0d1618] p-6 text-white">
          <div className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#122024] p-6 shadow-2xl">
            <p className="font-mono-tabular text-xs font-medium text-[var(--brand-accent)]">
              VIEWER ERROR
            </p>
            <h1 className="mt-2 text-lg font-semibold">
              Tur virtual tidak dapat dimuat / Virtual tour failed to start
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[#cfdadc]">
              {this.state.error.message || 'Terjadi kesalahan saat menginisialisasi viewer 360°.'}
            </p>
            <pre className="mt-3 max-h-40 overflow-auto rounded-lg bg-black/40 p-3 font-mono-tabular text-[11px] text-[#9fb3b6]">
              {this.state.error.stack?.slice(0, 800)}
            </pre>
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => this.setState({ error: null })}
                className="rounded-full bg-[var(--brand-accent)] px-4 py-2 text-xs font-semibold text-[#111517] cursor-pointer"
              >
                Coba Lagi / Retry
              </button>
              <Link
                to="/"
                className="rounded-full border border-white/20 px-4 py-2 text-xs font-medium text-white hover:bg-white/10"
              >
                Kembali ke Beranda
              </Link>
            </div>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
