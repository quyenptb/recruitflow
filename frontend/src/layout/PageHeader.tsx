import type { ReactNode } from 'react';
export function PageHeader({ title, description, breadcrumbs, actions }: { title: string; description?: string; breadcrumbs?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="rf-page-header">
      {breadcrumbs}
      <div className="rf-page-header-row">
        <div>
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>
        {actions && <div className="rf-page-actions">{actions}</div>}
      </div>
    </div>
  );
}
