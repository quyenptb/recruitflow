import type { ReactNode } from 'react';
export function EmptyState({ title = 'No data', description, action }: { title?: string; description?: string; action?: ReactNode }) {
  return <div className="rf-empty"><h3>{title}</h3>{description && <p>{description}</p>}{action}</div>;
}
