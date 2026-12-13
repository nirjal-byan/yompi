import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export function Tag({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "inline-block rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent",
        className,
      )}
      {...props}
    />
  );
}
