import { Ban, CircleCheck, CircleHelp, TriangleAlert } from "lucide-react";
import type { OfficialPolicy } from "@/types/hs";
import { cn } from "@/lib/utils";

const STYLES = {
  free: { label: "Free", icon: CircleCheck, color: "border-success/30 bg-success/10 text-success" },
  conditions: { label: "Free, with conditions", icon: TriangleAlert, color: "border-warning/30 bg-warning/10 text-warning" },
  restricted: { label: "Restricted", icon: TriangleAlert, color: "border-warning/30 bg-warning/10 text-warning" },
  prohibited: { label: "Prohibited", icon: Ban, color: "border-destructive/30 bg-destructive/10 text-destructive" },
  unknown: { label: "Policy not listed", icon: CircleHelp, color: "border-border bg-muted text-muted-foreground" },
};

/** Every status has its own icon and words, so nobody has to rely on the colour. */
export function StatusBadge({ status, label, className }: { status: OfficialPolicy["status"]; label?: string; className?: string }) {
  const style = STYLES[status];
  return (
    <span className={cn("inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold", style.color, className)}>
      <style.icon className="size-3.5 shrink-0" />
      {label ?? style.label}
    </span>
  );
}

/** For lists that only have the wording of the schedule. An unknown policy must never look like "Free". */
export function PolicyBadge({ policy, conditions }: { policy: string | null; conditions?: string | null }) {
  const name = policy?.toLowerCase() ?? "";
  if (!name) return <StatusBadge status="unknown" />;
  if (name === "free") return <StatusBadge status={conditions ? "conditions" : "free"} />;
  return <StatusBadge status={name.includes("prohibited") ? "prohibited" : "restricted"} label={policy ?? undefined} className="whitespace-normal" />;
}
