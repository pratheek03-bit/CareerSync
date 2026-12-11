import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

interface ToastState {
  visible: boolean;
  message: string;
  tone: 'success' | 'error';
}

interface ToastContextValue {
  showToast: (message: string, tone?: 'success' | 'error') => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<ToastState>({
    visible: false,
    message: '',
    tone: 'success',
  });
  const timerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string, tone: 'success' | 'error' = 'success') => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
    }
    setToast({ visible: true, message, tone });
    timerRef.current = window.setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 2600);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast.visible && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 px-gutter-md py-3 rounded-2xl bg-light-card dark:bg-bento-elevated border border-light-border dark:border-bento-border shadow-lg flex items-center gap-gutter-sm"
        >
          {toast.tone === 'error' ? (
            <AlertCircle
              className="w-5 h-5 text-light-on-error-tint dark:text-on-crimson-tint shrink-0"
              aria-hidden="true"
            />
          ) : (
            <CheckCircle2
              className="w-5 h-5 text-light-on-success-tint dark:text-on-emerald-tint shrink-0"
              aria-hidden="true"
            />
          )}
          <span className="font-body text-body-md text-light-on-card dark:text-on-bento-card">
            {toast.message}
          </span>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}
