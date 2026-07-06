import { Loader2 } from 'lucide-react';

export function LoadingState({ message = 'Loading...' }: { message?: string }) {
  return <div className="rf-state"><Loader2 className="rf-spin" size={26} /><span>{message}</span></div>;
}
