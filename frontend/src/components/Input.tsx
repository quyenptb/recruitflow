import { forwardRef } from 'react';
import type { InputHTMLAttributes } from 'react';

export type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  hasError?: boolean;
};

export const Input = forwardRef<HTMLInputElement, InputProps>(({ hasError, className = '', ...props }, ref) => (
  <input ref={ref} className={`rf-input ${hasError ? 'rf-input-error' : ''} ${className}`.trim()} {...props} />
));
Input.displayName = 'Input';
export const TextInput = Input;
