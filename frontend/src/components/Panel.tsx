import type { ReactNode } from 'react';
export function Panel({ title, actions, children, className = '' }: { title?: ReactNode; actions?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rf-panel ${className}`.trim()}>
      {(title || actions) && <div className="rf-panel-header"><div>{title}</div><div>{actions}</div></div>}
      <div className="rf-panel-body">{children}</div>
    </section>
  );
}
