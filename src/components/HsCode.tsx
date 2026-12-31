import { CopyButton } from "@/components/CopyButton";
import { cn } from "@/lib/utils";
import { formatHsCode } from "@/utils/text";

/** 71069221 is shown as 7106.92.21, and copied as plain digits. */
export function HsCode({ code, copy = false, className }: { code: string; copy?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 font-mono font-semibold", className)}>
      {formatHsCode(code)}
      {copy && <CopyButton text={code} label={`Copy HS code ${code}`} />}
    </span>
  );
}
