import { APP_NAME, APP_TAGLINE } from "@/lib/constants";
import { cn } from "@/lib/utils";

/** An N that ends as a tick: "nirnayo" means decision. Keep it the same as public/favicon.svg. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("size-8 shrink-0", className)}>
      <rect width="32" height="32" rx="9" className="fill-saffron" />
      <path d="M9 23V10l9.5 12.5L24 8.5" fill="none" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" className="stroke-saffron-foreground" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2.5 whitespace-nowrap text-left">
      <LogoMark />
      <span className="leading-tight">
        <span className="block text-base font-extrabold tracking-tight text-foreground">{APP_NAME}</span>
        <span className="block text-[11px] text-muted-foreground">{APP_TAGLINE}</span>
      </span>
    </span>
  );
}
