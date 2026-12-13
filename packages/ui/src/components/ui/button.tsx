import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '../../lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium ring-offset-background transition-[transform,background-color,border-color,box-shadow,opacity] duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 cursor-pointer active:scale-[0.97]',
  {
    variants: {
      variant: {
        default:
          'bg-primary text-primary-foreground hover:bg-primary/90 shadow-soft active:scale-[0.97]',
        destructive:
          'bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-soft active:scale-[0.97]',
        outline:
          'border border-input bg-background hover:bg-accent hover:text-accent-foreground shadow-xs active:scale-[0.97]',
        secondary:
          'bg-secondary text-secondary-foreground hover:bg-secondary/80 shadow-xs active:scale-[0.97]',
        ghost: 'hover:bg-accent hover:text-accent-foreground active:scale-[0.97]',
        link: 'text-primary underline-offset-4 hover:underline cursor-pointer',
        hero: 'bg-primary text-primary-foreground hover:bg-primary/90 shadow-soft-lg hover:shadow-xl active:scale-[0.97]',
        cta: 'bg-primary text-primary-foreground hover:bg-primary/90 shadow-soft-lg font-semibold active:scale-[0.97]',
      },
      size: {
        default: 'h-10 px-5 text-sm rounded-xl',
        sm: 'h-9 px-3.5 text-xs rounded-lg',
        lg: 'h-12 px-7 text-base rounded-2xl',
        xl: 'h-14 px-8 text-lg rounded-2xl',
        icon: 'h-9 w-9 rounded-lg',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  // 1. Add children and className explicitly for React 19/Next 16 strictness
  children?: React.ReactNode;
  className?: string;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  // 2. Destructure children here
  ({ className, variant, size, asChild = false, children, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props}>
        {/* 3. Explicitly pass children here */}
        {children}
      </Comp>
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
