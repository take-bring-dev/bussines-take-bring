import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-10 w-full rounded-[8px] border border-outline bg-white px-3 py-2 text-xs text-foreground transition-colors placeholder:text-outline-strong",
          "focus-visible:border-2 focus-visible:border-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgba(20,184,133,0.35)]",
          "disabled:cursor-not-allowed disabled:opacity-50",
          "aria-[invalid=true]:border-2 aria-[invalid=true]:border-destructive aria-[invalid=true]:bg-error-container/30 aria-[invalid=true]:text-destructive",
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export { Input };
