import React from 'react';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { cn } from '@/lib/utils';

export const Tabs = TabsPrimitive.Root;

export const TabsList = React.forwardRef(({ className, ...props }, ref) => (
  <TabsPrimitive.List
    ref={ref}
    className={cn(
      'angle-list relative isolate inline-flex items-center gap-0.5 rounded-full border border-border/80 bg-background/85 p-[3px] backdrop-blur-md',
      className,
    )}
    {...props}
  />
));
TabsList.displayName = 'TabsList';

export const TabsTrigger = React.forwardRef(({ className, ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    className={cn(
      "relative inline-flex h-[26px] w-[52px] items-center justify-center whitespace-nowrap rounded-full text-[11px] font-medium tracking-[0.03em] text-muted-foreground transition-colors duration-150 cursor-pointer after:absolute after:-inset-y-2 after:inset-x-0 after:content-[''] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=active]:text-primary-foreground hover:text-foreground",
      className,
    )}
    {...props}
  />
));
TabsTrigger.displayName = 'TabsTrigger';
