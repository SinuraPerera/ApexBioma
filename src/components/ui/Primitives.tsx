import React from 'react';
import { AlertCircle, Inbox, Info, Loader2, X } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'navy' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', className = '', children, type = 'button', ...props }, ref) => {
    const base =
      'inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-all duration-200 whitespace-nowrap shrink-0 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer';

    const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
      primary: 'btn-primary',
      navy: 'btn-primary',
      secondary: 'btn-secondary',
      ghost: 'hover:bg-[var(--bg-subtle)]',
      danger: 'bg-rose-700 text-white hover:bg-rose-800 dark:bg-rose-600 dark:hover:bg-rose-500',
    };

    const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
      sm: 'px-3 py-1.5 text-sm min-h-[36px]',
      md: 'px-4 py-2 text-sm min-h-[44px]',
      lg: 'px-6 py-3 text-base min-h-[48px]',
    };

    return (
      <button
        ref={ref}
        type={type}
        className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
        style={variant === 'ghost' ? { color: 'var(--text-primary)' } : undefined}
        {...props}
      >
        {children}
      </button>
    );
  }
);
Button.displayName = 'Button';

export const SurfaceCard: React.FC<
  React.HTMLAttributes<HTMLDivElement> & {
    children: React.ReactNode;
    className?: string;
  }
> = ({ children, className = '', ...props }) => (
  <div
    {...props}
    className={`rounded-xl p-6 card-gradient ${className}`}
    style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}
  >
    {children}
  </div>
);

export const MetadataRow: React.FC<{
  items: Array<string | number>;
  className?: string;
}> = ({ items, className = '' }) => (
  <div
    className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-xs tabular-nums ${className}`}
    style={{ color: 'var(--text-secondary)' }}
  >
    {items.map((item, idx) => (
      <React.Fragment key={`${item}-${idx}`}>
        {idx > 0 && <span aria-hidden="true">·</span>}
        <span>{item}</span>
      </React.Fragment>
    ))}
  </div>
);

export const TextInput: React.FC<
  React.InputHTMLAttributes<HTMLInputElement> & { label?: string; id: string }
> = ({ label, id, className = '', ...props }) => (
  <div className="flex flex-col gap-1.5">
    {label && (
      <label
        htmlFor={id}
        className="text-sm font-medium"
        style={{ color: 'var(--text-primary)' }}
      >
        {label}
      </label>
    )}
    <input
      id={id}
      className={`w-full rounded-lg px-3.5 py-2.5 text-sm min-h-[44px] transition-all duration-200 focus:ring-2 focus:ring-[var(--accent-primary)] focus:border-transparent ${className}`}
      style={{
        borderColor: 'var(--border-default)',
        backgroundColor: 'var(--bg-surface)',
        color: 'var(--text-primary)'
      }}
      {...props}
    />
  </div>
);

export const InfoPanel: React.FC<{
  title: string;
  children: React.ReactNode;
  tone?: 'info' | 'warning' | 'neutral';
  className?: string;
}> = ({ title, children, tone = 'info', className = '' }) => {
  const toneStyles = {
    info: {
      backgroundColor: 'var(--bg-subtle)',
      borderColor: 'var(--accent-primary)',
      color: 'var(--text-primary)'
    },
    warning: {
      backgroundColor: 'rgba(251, 191, 36, 0.1)',
      borderColor: '#f59e0b',
      color: '#92400e'
    },
    neutral: {
      backgroundColor: 'var(--bg-subtle)',
      borderColor: 'var(--border-default)',
      color: 'var(--text-primary)'
    },
  };

  return (
    <div
      className={`rounded-xl border p-4 ${className}`}
      style={toneStyles[tone]}
    >
      <div className="flex items-start gap-3">
        <Info className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
        <div className="min-w-0">
          <h3 className="text-sm font-semibold">{title}</h3>
          <div className="mt-1 text-sm leading-relaxed opacity-90">{children}</div>
        </div>
      </div>
    </div>
  );
};

export const ModalDialog: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, children }) => {
  const titleId = React.useId();
  const dialogRef = React.useRef<HTMLDivElement | null>(null);
  const previousFocusRef = React.useRef<HTMLElement | null>(null);

  React.useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;

    const timer = window.setTimeout(() => {
      const container = dialogRef.current;
      if (!container) return;
      const autoTarget = container.querySelector<HTMLElement>(
        'input:not([disabled]), textarea:not([disabled]), select:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      autoTarget?.focus();
    }, 0);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      style={{ backgroundColor: 'rgba(0, 48, 73, 0.65)' }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="w-full max-w-lg rounded-xl border p-6 shadow-xl"
        style={{
          borderColor: 'var(--border-default)',
          backgroundColor: 'var(--bg-surface)'
        }}
      >
        <div className="flex items-center justify-between gap-4 pb-4" style={{ borderBottomColor: 'var(--border-subtle)', borderBottomWidth: '1px', borderBottomStyle: 'solid' }}>
          <h2 id={titleId} className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg cursor-pointer transition-colors hover:bg-[var(--bg-subtle)]"
            style={{ color: 'var(--text-secondary)' }}
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
        <div className="pt-4">{children}</div>
      </div>
    </div>
  );
};

export const SegmentedTabs: React.FC<{
  tabs: Array<{ id: string; label: string }>;
  activeId: string;
  onChange: (id: string) => void;
  ariaLabel: string;
  className?: string;
}> = ({ tabs, activeId, onChange, ariaLabel, className = '' }) => {
  const tabRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = tabs.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      onChange(tabs[nextIdx].id);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex flex-wrap items-center gap-1 p-1 rounded-lg border ${className}`}
      style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-default)' }}
    >
      {tabs.map((tab, idx) => {
        const active = tab.id === activeId;
        return (
          <button
            key={tab.id}
            ref={(el) => {
              tabRefs.current[idx] = el;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`px-3 py-1.5 min-h-[36px] text-sm font-medium rounded-md transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
              active ? 'shadow-sm font-semibold' : ''
            }`}
            style={{
              backgroundColor: active ? 'var(--bg-surface)' : 'transparent',
              color: active ? 'var(--text-primary)' : 'var(--text-secondary)'
            }}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
};

export const LoadingState: React.FC<{ message?: string }> = ({ message = 'Loading...' }) => (
  <div className="flex items-center justify-center gap-3 py-12 text-sm" style={{ color: 'var(--text-secondary)' }} role="status">
    <Loader2 className="w-5 h-5 animate-spin" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
    <span>{message}</span>
  </div>
);

export const EmptyState: React.FC<{
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ title, description, action }) => (
  <div className="flex flex-col items-center justify-center text-center py-12 px-6 rounded-xl border border-dashed" style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--bg-surface)', opacity: 0.6 }}>
    <Inbox className="w-8 h-8 mb-3" style={{ color: 'var(--text-secondary)' }} aria-hidden="true" />
    <h3 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>{title}</h3>
    <p className="mt-1 text-sm max-w-md" style={{ color: 'var(--text-secondary)' }}>{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const ErrorState: React.FC<{
  title: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
}> = ({ title, message, onRetry, retryLabel = 'Try Again' }) => (
  <div
    role="alert"
    className="rounded-xl border p-5"
    style={{ borderColor: '#fecaca', backgroundColor: 'rgba(254, 202, 202, 0.3)', color: '#991b1b' }}
  >
    <div className="flex items-start gap-3">
      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" style={{ color: '#dc2626' }} aria-hidden="true" />
      <div>
        <h3 className="text-sm font-semibold">{title}</h3>
        <p className="mt-1 text-sm opacity-90">{message}</p>
        {onRetry && (
          <div className="mt-3">
            <Button variant="secondary" size="sm" onClick={onRetry}>
              {retryLabel}
            </Button>
          </div>
        )}
      </div>
    </div>
  </div>
);

export const ResponsiveImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
  fallbackTitle: string;
}> = ({ src, alt, className = '', fallbackTitle }) => {
  const [failed, setFailed] = React.useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center text-white p-6 ${className}`}
        style={{ background: 'var(--gradient-hero)' }}
        role="img"
        aria-label={alt}
      >
        <span className="text-sm font-medium" style={{ color: 'var(--accent-secondary)' }}>{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
