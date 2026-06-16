import type { ReactNode, ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

type Variant = 'primary' | 'secondary' | 'success' | 'danger' | 'outline' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  fullWidth?: boolean;
}

const variantClasses: Record<Variant, string> = {
  primary:
    'bg-gradient-to-r from-primary-500 to-primary-600 text-white hover:from-primary-600 hover:to-primary-700 shadow-sm hover:shadow-md',
  secondary:
    'bg-secondary-500 text-white hover:bg-secondary-600 shadow-sm hover:shadow-md',
  success:
    'bg-gradient-to-r from-success-400 to-success-500 text-white hover:from-success-500 hover:to-success-600 shadow-sm hover:shadow-md',
  danger:
    'bg-gradient-to-r from-danger-400 to-danger-500 text-white hover:from-danger-500 hover:to-danger-600 shadow-sm hover:shadow-md',
  outline:
    'bg-white border-2 border-gray-200 text-secondary-500 hover:border-primary-400 hover:text-primary-600',
  ghost:
    'bg-transparent text-secondary-500 hover:bg-gray-100',
};

const sizeClasses: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-xs gap-1.5',
  md: 'px-5 py-2.5 text-sm gap-2',
  lg: 'px-6 py-3.5 text-base gap-2.5',
};

export const Button = ({
  variant = 'primary',
  size = 'md',
  icon,
  fullWidth,
  className,
  children,
  ...props
}: ButtonProps) => {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200',
        'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-400',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        variantClasses[variant],
        sizeClasses[size],
        fullWidth && 'w-full',
        className
      )}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
};
