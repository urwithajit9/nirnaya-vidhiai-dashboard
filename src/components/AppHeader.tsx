import { UserButton } from "@clerk/clerk-react";
import { AlertTriangle, CheckCircle2, RefreshCw, XCircle } from "lucide-react";
import { useSystemStatus } from "@/hooks/useSystemStatus";
import { formatDate } from "@/utils/format";

export function AppHeader() {
  const { data, isPending, isError } = useSystemStatus();

  const status = isPending
    ? { icon: RefreshCw, style: "text-muted-foreground bg-muted/10", label: "Checking…" }
    : isError
      ? { icon: XCircle, style: "text-destructive bg-destructive/10", label: "Backend offline" }
      : data.status === "degraded"
        ? { icon: AlertTriangle, style: "text-warning bg-warning/10", label: "Database unavailable" }
        : { icon: CheckCircle2, style: "text-success bg-success/10", label: "Online" };

  const dates = [
    { label: "Latest document:", value: data?.latest_document_date },
    { label: "HS data updated:", value: data?.hs_data_last_updated },
  ];

  return (
    <header className="h-16 border-b border-[hsl(var(--glass-border))] glass-card rounded-none flex items-center justify-end gap-5 px-6 sticky top-0 z-20">
      <div role="status" className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium ${status.style}`}>
        <status.icon className={`w-3.5 h-3.5 ${isPending ? "animate-spin" : ""}`} />
        {status.label}
      </div>

      <div className="hidden md:flex items-center gap-4 text-xs border-l border-[hsl(var(--glass-border))] pl-5">
        {dates.map(
          (d) =>
            d.value && (
              <span key={d.label} className="text-muted-foreground">
                {d.label} <span className="text-foreground font-medium">{formatDate(d.value)}</span>
              </span>
            ),
        )}
      </div>

      <UserButton
        appearance={{
          elements: {
            avatarBox: "w-8 h-8 rounded-full border border-primary/30",
            userButtonPopoverCard: "bg-[hsl(228,14%,10%)] border-[hsl(0,0%,100%,0.12)]",
            userButtonPopoverActionButton: "hover:bg-[hsl(var(--glass-hover))]",
          },
        }}
      />
    </header>
  );
}
