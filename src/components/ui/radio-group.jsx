import React from 'react';
import * as RadioGroupPrimitive from '@radix-ui/react-radio-group';
import { cn } from '@/lib/utils';

export const RadioGroup = React.forwardRef(({ className, ...props }, ref) => (
  <RadioGroupPrimitive.Root
    ref={ref}
    className={cn('grid gap-2.5', className)}
    {...props}
  />
));
RadioGroup.displayName = 'RadioGroup';

export const RadioGroupCard = React.forwardRef(
  ({ className, children, ...props }, ref) => (
    <RadioGroupPrimitive.Item
      ref={ref}
      className={cn(
        'rounded-xl border border-border bg-card px-3.5 py-3 text-left transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=checked]:border-primary data-[state=checked]:bg-background data-[state=checked]:ring-1 data-[state=checked]:ring-primary disabled:cursor-not-allowed disabled:bg-secondary/45 disabled:opacity-55',
        className
      )}
      {...props}
    >
      {children}
    </RadioGroupPrimitive.Item>
  )
);
RadioGroupCard.displayName = 'RadioGroupCard';
