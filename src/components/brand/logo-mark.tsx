import { cn } from "@/lib/utils";

/** Flat geometric mark — brand olive/lime. */
export function LogoMark({
  className,
  onDark = false,
}: {
  className?: string;
  onDark?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={cn("h-9 w-9", className)}
      aria-hidden
    >
      <rect
        width="40"
        height="40"
        rx="20"
        fill={onDark ? "rgba(255,255,255,0.18)" : "#556500"}
      />
      <path
        d="M8 22h10l4-8h10"
        fill="none"
        stroke={onDark ? "#FFFFFF" : "#FFFFFF"}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="14" cy="28" r="3" fill="#FFFFFF" />
      <circle cx="28" cy="28" r="3" fill="#FFFFFF" />
    </svg>
  );
}
