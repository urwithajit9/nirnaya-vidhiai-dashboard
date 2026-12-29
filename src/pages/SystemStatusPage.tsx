import { Activity, CheckCircle2, Cpu, Database, FileText, Layers, Search, XCircle } from "lucide-react";
import { useSystemStatus } from "@/hooks/useSystemStatus";
import { APP_VERSION } from "@/lib/constants";
import { formatDate } from "@/utils/format";

const count = (value?: number) => value?.toLocaleString("en-IN") ?? "—";
const day = (value?: string | null) => (value ? formatDate(value) : "—");

export default function SystemStatusPage() {
  const { data, isPending, isError } = useSystemStatus();

  const stats = [
    { label: "Documents", value: count(data?.documents), icon: FileText },
    { label: "Searchable passages", value: count(data?.passages), icon: Layers },
    { label: "Eight-digit HS codes", value: count(data?.hs_codes), icon: Search },
  ];

  const services = [
    { label: "Backend API", icon: Cpu, ok: !isError },
    { label: "Database", icon: Database, ok: data?.database === "ok" },
  ];

  const details = [
    { label: "Latest document issued", value: day(data?.latest_document_date) },
    { label: "HS data updated", value: day(data?.hs_data_last_updated) },
    { label: "API base URL", value: import.meta.env.VITE_API_BASE_URL || "Not configured" },
    { label: "Version", value: APP_VERSION },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">System Status</h2>
        <p className="text-muted-foreground text-sm mt-1">Backend connectivity and data coverage</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="glass-card p-5">
            <s.icon className="w-5 h-5 text-primary mb-3" />
            <p className="text-2xl font-bold text-foreground">{s.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="glass-card p-5 space-y-3">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <Activity className="w-4 h-4 text-primary" />
          Services and data
        </h3>
        {services.map((s) => (
          <div key={s.label} className="flex justify-between items-center py-2 px-3 rounded-xl bg-[hsl(var(--glass))]">
            <span className="text-sm text-muted-foreground flex items-center gap-2">
              <s.icon className="w-4 h-4" />
              {s.label}
            </span>
            {isPending ? (
              <span className="text-xs text-muted-foreground">Checking…</span>
            ) : (
              <span className={`text-xs font-medium flex items-center gap-1.5 ${s.ok ? "text-success" : "text-destructive"}`}>
                {s.ok ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                {s.ok ? "Online" : "Unavailable"}
              </span>
            )}
          </div>
        ))}
        {details.map((d) => (
          <div key={d.label} className="flex justify-between items-center py-2 px-3 rounded-xl bg-[hsl(var(--glass))]">
            <span className="text-sm text-muted-foreground">{d.label}</span>
            <span className="text-xs font-mono text-foreground">{d.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
