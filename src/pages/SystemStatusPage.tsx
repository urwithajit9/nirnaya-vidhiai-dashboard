import { CircleCheck, CircleX, Database, FileText, Layers, Loader2, PackageSearch, Server } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { useSystemStatus } from "@/hooks/useSystemStatus";
import { formatDate } from "@/utils/format";

const count = (value?: number) => value?.toLocaleString("en-IN") ?? "–";
const day = (value?: string | null) => (value ? formatDate(value) : "–");

export default function SystemStatusPage() {
  const { data, isPending, isError } = useSystemStatus();

  const stats = [
    { label: "Official documents", value: count(data?.documents), icon: FileText },
    { label: "Searchable passages", value: count(data?.passages), icon: Layers },
    { label: "Eight-digit HS codes", value: count(data?.hs_codes), icon: PackageSearch },
  ];

  const services = [
    { label: "Nirnayo service", icon: Server, ok: !isError },
    { label: "Database", icon: Database, ok: data?.database === "ok" },
  ];

  const dates = [
    { label: "Newest document issued", value: day(data?.latest_document_date) },
    { label: "HS schedule updated", value: day(data?.hs_data_last_updated) },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="System status" description="Whether the service is running, and how current its data is" />

      <ul className="surface divide-y divide-border">
        {services.map((service) => (
          <li key={service.label} className="flex items-center justify-between gap-4 p-4 text-sm sm:px-5">
            <span className="flex items-center gap-3 font-semibold"><service.icon className="size-5 text-muted-foreground" />{service.label}</span>
            {isPending ? (
              <span className="flex items-center gap-1.5 text-muted-foreground"><Loader2 className="size-4 animate-spin" />Checking</span>
            ) : service.ok ? (
              <span className="flex items-center gap-1.5 font-semibold text-success"><CircleCheck className="size-4" />Working</span>
            ) : (
              <span className="flex items-center gap-1.5 font-semibold text-destructive"><CircleX className="size-4" />Unavailable</span>
            )}
          </li>
        ))}
      </ul>

      <section className="surface p-4 sm:p-5">
        <h2 className="text-sm font-semibold">Data loaded</h2>
        <dl className="mt-4 grid gap-5 sm:grid-cols-3">
          {stats.map((stat) => (
            <div key={stat.label}>
              <dt className="flex items-center gap-1.5 text-xs text-muted-foreground"><stat.icon className="size-3.5" />{stat.label}</dt>
              <dd className="mt-1 text-2xl font-bold tabular-nums">{stat.value}</dd>
            </div>
          ))}
        </dl>
        <dl className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
          {dates.map((date) => (
            <div key={date.label} className="flex justify-between gap-4">
              <dt className="text-muted-foreground">{date.label}</dt>
              <dd className="font-semibold tabular-nums">{date.value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
