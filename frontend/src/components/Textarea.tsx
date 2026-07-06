import { forwardRef } from 'react';
import type { TextareaHTMLAttributes } from 'react';

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  hasError?: boolean;
};

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(({ hasError, className = '', ...props }, ref) => (
  <textarea ref={ref} className={`rf-textarea ${hasError ? 'rf-input-error' : ''} ${className}`.trim()} {...props} />
));
Textarea.displayName = 'Textarea';
