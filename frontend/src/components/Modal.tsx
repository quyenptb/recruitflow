import type { ReactNode } from 'react';
export function Modal({ open, title, children, footer }: { open: boolean; title: string; children: ReactNode; footer?: ReactNode }) {
  if (!open) return null;
  return <div className="rf-modal-backdrop"><div className="rf-modal"><div className="rf-modal-header"><h2>{title}</h2></div><div className="rf-modal-body">{children}</div>{footer && <div className="rf-modal-footer">{footer}</div>}</div></div>;
}
