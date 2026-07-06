import { forwardRef } from 'react';
import type { ButtonHTMLAttributes } from 'react';

export type ButtonAppearance = 'primary' | 'default' | 'subtle' | 'danger' | 'link';

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  appearance?: ButtonAppearance;
  isLoading?: boolean;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ appearance = 'default', isLoading = false, className = '', children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={`rf-btn rf-btn-${appearance} ${className}`.trim()}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && <span className="rf-spinner-small" aria-hidden="true" />}
        {children}
      </button>
    );
  }
);
Button.displayName = 'Button';
