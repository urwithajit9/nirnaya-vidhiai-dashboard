import { useEffect, useRef, useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { Loader2, Stamp } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { ComplianceReportView } from "@/components/ComplianceReportView";
import { ErrorNote } from "@/components/ErrorNote";
import { FlowSwitch } from "@/components/FlowSwitch";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Waiting } from "@/components/Waiting";
import { cn } from "@/lib/utils";
import { useApiHeaders } from "@/lib/api";
import type { ScheduleType } from "@/types/hs";
import type { ComplianceReport } from "@/types/userData";

export default function CompliancePage() {
  const [params] = useSearchParams();
  const [description, setDescription] = useState(params.get("product") ?? "");
  const [hsCode, setHsCode] = useState(params.get("code") ?? "");
  const [flow, setFlow] = useState<ScheduleType>(params.get("flow") === "export" ? "export" : "import");
  const { apiPost } = useApiHeaders();
  const results = useRef<HTMLDivElement>(null);

  const report = useMutation({
    mutationFn: () =>
      apiPost<ComplianceReport>("/hs/compliance/", { description, hs_code: hsCode, schedule_type: flow }),
  });

  // Below the lg breakpoint, the report is under the form and would stay out of sight.
  useEffect(() => {
    if (report.submittedAt && window.innerWidth < 1024) results.current?.scrollIntoView({ block: "start" });
  }, [report.submittedAt]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    report.mutate();
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Compliance report" description="The official import or export policy for a product, with its conditions and sources" />
      <div className="grid items-start gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <form onSubmit={submit} className="surface space-y-5 p-4 sm:p-5 lg:sticky lg:top-24">
          <label className="block space-y-1.5 text-sm font-semibold">
            <span>Product description</span>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} required minLength={3} maxLength={1000} rows={4} placeholder="e.g. Lithium-ion battery for a mobile phone" className="font-normal" />
          </label>
          <label className="block space-y-1.5 text-sm font-semibold">
            <span>HS code <span className="font-normal text-muted-foreground">(optional, 8 digits)</span></span>
            <Input value={hsCode} onChange={(e) => setHsCode(e.target.value)} inputMode="decimal" maxLength={10} pattern="\d{4}[. ]?\d{2}[. ]?\d{2}" title="Eight digits, such as 85076000" placeholder="85076000" className="font-mono" />
            <span className="block text-xs font-normal text-muted-foreground">Leave it empty to choose a code from the description.</span>
          </label>
          <div className="space-y-1.5">
            <span className="block text-sm font-semibold">Trade direction</span>
            <FlowSwitch value={flow} onChange={setFlow} />
          </div>
          <Button type="submit" className="w-full" disabled={report.isPending}>
            {report.isPending ? <Loader2 className="animate-spin" /> : <Stamp />}
            {report.isPending ? "Preparing the report" : "Create report"}
          </Button>
        </form>
        <div ref={results} aria-live="polite" className={cn("min-w-0 scroll-mt-20", !report.isIdle && "min-h-[calc(100dvh-6rem)] lg:min-h-0")}>
          {report.isPending ? (
            <div className="surface p-5"><Waiting message="Reading the schedule and notices" /></div>
          ) : report.isError ? (
            <ErrorNote error={report.error} onRetry={() => report.mutate()} />
          ) : report.data ? (
            <ComplianceReportView report={report.data} />
          ) : (
            <EmptyState icon={Stamp} title="No report yet" description="Describe a product to see its policy here." />
          )}
        </div>
      </div>
    </div>
  );
}
