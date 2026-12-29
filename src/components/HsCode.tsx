import { CopyButton } from "@/components/CopyButton";
import { cn } from "@/lib/utils";

/** 71069221 is shown as 7106.92.21, and copied as plain digits. */
export function HsCode({ code, copy = false, className }: { code: string; copy?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 font-mono font-semibold", className)}>
      {code.replace(/^(\d{4})(\d{2})(\d{2})?$/, (_, a, b, c) => [a, b, c].filter(Boolean).join("."))}
      {copy && <CopyButton text={code} label={`Copy HS code ${code}`} />}
    </span>
  );
}
