import { AlertCircle } from 'lucide-react';
import { Button } from './Button';

export function ErrorState({ message = 'Something went wrong.', onRetry }: { message?: string; onRetry?: () => void }) {
  return <div className="rf-state rf-state-error"><AlertCircle size={26} /><span>{message}</span>{onRetry && <Button appearance="default" onClick={onRetry}>Retry</Button>}</div>;
}
