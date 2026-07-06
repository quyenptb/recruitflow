import { forwardRef } from 'react';
import type { SelectHTMLAttributes } from 'react';

export type SelectOption = { label: string; value: string | number };

export type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  hasError?: boolean;
  options: SelectOption[];
  placeholder?: string;
};

export const Select = forwardRef<HTMLSelectElement, SelectProps>(({ hasError, options, placeholder, className = '', ...props }, ref) => (
  <select ref={ref} className={`rf-select ${hasError ? 'rf-input-error' : ''} ${className}`.trim()} {...props}>
    {placeholder && <option value="">{placeholder}</option>}
    {options.map((option) => <option key={String(option.value)} value={option.value}>{option.label}</option>)}
  </select>
));
Select.displayName = 'Select';
