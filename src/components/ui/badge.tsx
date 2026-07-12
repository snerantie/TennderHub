import * as React from "react";
import { cn } from "@/lib/utils";

type Variant =
  | "default"
  | "secondary"
  | "outline"
  | "success"
  | "warning"
  | "destructive"
  | "brand";

const variants: Record<Variant, string> = {
  default: "bg-accent text-accent-foreground",
  secondary: "bg-secondary/15 text-secondary ring-1 ring-inset ring-secondary/25",
  outline: "border border-border text-foreground",
  success: "bg-success/10 text-success ring-1 ring-inset ring-success/25",
  warning: "bg-warning/10 text-warning ring-1 ring-inset ring-warning/25",
  destructive:
    "bg-destructive/10 text-destructive ring-1 ring-inset ring-destructive/25",
  brand: "bg-primary/10 text-primary ring-1 ring-inset ring-primary/25",
};

export function Badge({
  className,
  variant = "default",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { variant?: Variant }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
