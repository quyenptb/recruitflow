import type { ReactNode } from 'react';
import { Button } from './Button';

export function ConfirmDialog({ open, title, message, confirmLabel = 'Confirm', isLoading, destructive, onConfirm, onCancel }: { open: boolean; title: string; message: ReactNode; confirmLabel?: string; isLoading?: boolean; destructive?: boolean; onConfirm: () => void; onCancel: () => void }) {
  if (!open) return null;
  return (
    <div className="rf-modal-backdrop">
      <div className="rf-modal" role="dialog" aria-modal="true">
        <div className="rf-modal-header"><h2>{title}</h2></div>
        <div className="rf-modal-body">{message}</div>
        <div className="rf-modal-footer">
          <Button appearance="subtle" onClick={onCancel} disabled={isLoading}>Cancel</Button>
          <Button appearance={destructive ? 'danger' : 'primary'} onClick={onConfirm} isLoading={isLoading}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  );
}
