import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  kicker?: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  kicker,
  maxWidthClass = 'max-w-lg',
  children,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-obsidian/70 flex items-center justify-center p-gutter-md"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full ${maxWidthClass} bg-light-card dark:bg-bento-card border border-light-border dark:border-bento-border rounded-3xl p-gutter-lg flex flex-col gap-gutter-md`}
      >
        <div className="flex items-start justify-between gap-gutter-md">
          <div>
            {kicker && (
              <p className="font-label text-label-md text-light-on-violet-tint dark:text-on-violet-tint mb-0.5">
                {kicker}
              </p>
            )}
            <h3 className="font-headline text-headline-sm text-light-on-card dark:text-on-bento-card">
              {title}
            </h3>
            {subtitle && (
              <p className="font-body text-body-sm text-light-muted dark:text-text-muted mt-1">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-full text-light-muted dark:text-text-muted hover:bg-light-elevated dark:hover:bg-bento-elevated transition duration-state-change shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
