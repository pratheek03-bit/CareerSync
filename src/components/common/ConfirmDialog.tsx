import { Modal } from './Modal';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'danger' | 'primary';
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'primary',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const confirmCls =
    tone === 'danger'
      ? 'bg-light-error-tint dark:bg-crimson-tint text-light-on-error-tint dark:text-on-crimson-tint'
      : 'bg-light-primary dark:bg-electric-lime text-light-on-primary dark:text-on-electric-lime';

  return (
    <Modal open={open} onClose={onCancel} title={title} maxWidthClass="max-w-md">
      <p className="font-body text-body-md text-light-muted dark:text-text-muted">{message}</p>
      <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-light-border dark:border-bento-border">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 rounded-full bg-light-elevated dark:bg-bento-elevated border border-light-border dark:border-bento-border font-label text-label-md text-light-on-elevated dark:text-on-bento-elevated hover:opacity-90 transition duration-state-change"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className={`px-5 py-2 rounded-full font-label text-label-md hover:opacity-90 transition duration-state-change ${confirmCls}`}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
