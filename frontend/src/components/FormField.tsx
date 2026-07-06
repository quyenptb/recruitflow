import type { ReactNode } from 'react';
export function FormField({ label, error, helpText, required, children }: { label: string; error?: string; helpText?: string; required?: boolean; children: ReactNode }) {
  return (
    <label className="rf-form-field">
      <span className="rf-label">{label}{required && <span className="rf-required">*</span>}</span>
      {children}
      {error ? <span className="rf-error-message">{error}</span> : helpText ? <span className="rf-help-text">{helpText}</span> : null}
    </label>
  );
}
