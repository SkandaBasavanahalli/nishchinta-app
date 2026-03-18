import React from 'react';
import { cn } from '../lib/utils';

export interface CardProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
}

export const Card = ({ children, className, style, onClick }: CardProps) => {
  return (
    <div 
      className={cn("bg-card border border-border rounded-xl shadow-xl", className)}
      style={style}
      onClick={onClick}
    >
      {children}
    </div>
  );
};

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'red' | 'gold' | 'amber' | 'green' | 'teal' | 'outline';
  fullWidth?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', fullWidth, ...props }, ref) => {
    const variants = {
      primary: 'bg-none border-border text-white hover:bg-white/5',
      red: 'bg-urgent hover:bg-urgent-hover text-white',
      gold: 'bg-gold hover:bg-gold-hover text-primary',
      amber: 'bg-amber hover:bg-amber-hover text-white',
      green: 'bg-success hover:bg-success-hover text-white',
      teal: 'bg-teal hover:bg-teal-hover text-white',
      outline: 'bg-transparent border border-white text-white hover:bg-white/10'
    };

    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center font-semibold rounded-lg px-6 py-3 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed",
          variants[variant],
          fullWidth && "w-full",
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          "flex h-12 w-full rounded-md border border-border bg-primary px-3 py-2 text-sm text-white focus:outline-none focus:border-gold placeholder:text-muted disabled:opacity-50 transition-colors",
          className
        )}
        {...props}
      />
    );
  }
);
Input.displayName = 'Input';
