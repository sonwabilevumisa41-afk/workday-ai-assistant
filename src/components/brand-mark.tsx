import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "bg-gradient-primary inline-flex size-9 shrink-0 items-center justify-center rounded-xl shadow-soft",
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" className="size-6 fill-primary-foreground">
        <path d="M30 12c1.6 10.400 6.600 15.400 17 17-10.400 1.600-15.400 6.600-17 17-1.600-10.400-6.600-15.400-17-17 10.400-1.600 15.400-6.600 17-17Z" />
        <path
          opacity=".85"
          d="M46 38c.7 4.300 2.700 6.300 7 7-4.300.7-6.300 2.700-7 7-.7-4.300-2.700-6.300-7-7 4.300-.7 6.300-2.700 7-7Z"
        />
      </svg>
    </span>
  );
}
