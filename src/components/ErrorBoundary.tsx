import React from 'react';
import { ShieldAlert, RotateCcw } from 'lucide-react';
import type { Locale } from '../i18n/translations';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

const ERROR_COPY: Record<
  Locale,
  { fallbackError: string; title: string; retry: string }
> = {
  th: {
    fallbackError: 'เกิดข้อผิดพลาดในการแสดงผลข้อมูล',
    title: 'เกิดข้อผิดพลาดในการเชื่อมต่อฐานข้อมูลสถิติ',
    retry: 'ลองใหม่อีกครั้ง',
  },
  en: {
    fallbackError: 'An error occurred while rendering this view.',
    title: 'Unable to load analytics data',
    retry: 'Try Again',
  },
  zh: {
    fallbackError: '渲染数据时发生错误。',
    title: '连接统计数据库时发生错误',
    retry: '重试',
  },
};

function getSafeLocale(): Locale {
  if (typeof window === 'undefined') return 'th';
  try {
    const saved = window.localStorage.getItem('dg_locale');
    if (saved === 'th' || saved === 'en' || saved === 'zh') {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return 'th';
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    const copy = ERROR_COPY[getSafeLocale()];
    return {
      hasError: true,
      errorMessage: error.message || copy.fallbackError,
    };
  }

  render() {
    if (this.state.hasError) {
      const copy = ERROR_COPY[getSafeLocale()];
      return (
        <div className="mx-auto max-w-[760px] rounded-xl border border-red-900/60 bg-[#18080A] p-6 space-y-4">
          <div className="flex items-center gap-2.5 text-red-300">
            <ShieldAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-white">
              {copy.title}
            </h2>
          </div>
          <p className="text-xs leading-relaxed text-red-200/80 break-all">
            {this.state.errorMessage}
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, errorMessage: '' })}
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-semibold text-zinc-200 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.retry}</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
