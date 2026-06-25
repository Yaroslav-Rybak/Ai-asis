import type { SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "h-8 w-full rounded-md border border-[#dedee7] bg-white px-2.5 text-[13px] font-medium text-foreground outline-none transition-colors focus:border-primary/40 focus:ring-2 focus:ring-ring/15",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}
