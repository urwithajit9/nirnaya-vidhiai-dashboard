import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { AlertCircle, Loader2, Shield } from "lucide-react";
import { ComplianceReportView } from "@/components/ComplianceReportView";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useApiHeaders } from "@/lib/api";
import type { ScheduleType } from "@/types/hs";
import type { ComplianceReport } from "@/types/userData";

export default function CompliancePage() {
  const [params] = useSearchParams();
  const [description, setDescription] = useState(params.get("product") ?? "");
  const [hsCode, setHsCode] = useState(params.get("code") ?? "");
  const [flow, setFlow] = useState<ScheduleType>(params.get("flow") === "export" ? "export" : "import");
  const { apiPost } = useApiHeaders();

  const report = useMutation({
    mutationFn: () =>
      apiPost<ComplianceReport>("/hs/compliance/", { description, hs_code: hsCode, schedule_type: flow }),
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    report.mutate();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Compliance Report</h2>
        <p className="text-muted-foreground text-sm mt-1">The official import or export policy for a product, with its conditions and sources</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <form onSubmit={submit} className="glass-card p-6 space-y-4">
          <label className="block text-sm font-medium space-y-1.5">
            <span>Product description</span>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} required minLength={3} maxLength={1000} rows={4} placeholder="e.g. Lithium-ion battery for a mobile phone" />
          </label>
          <label className="block text-sm font-medium space-y-1.5">
            <span>HS code (optional, 8 digits)</span>
            <Input value={hsCode} onChange={(e) => setHsCode(e.target.value)} maxLength={10} pattern="\d{4}[. ]?\d{2}[. ]?\d{2}" title="Eight digits, such as 85076000" placeholder="Leave empty to choose from the description" />
          </label>
          <label className="block text-sm font-medium space-y-1.5">
            <span>Trade direction</span>
            <select value={flow} onChange={(e) => setFlow(e.target.value as ScheduleType)} className="w-full h-10 rounded-md bg-background border border-input px-3 text-sm">
              <option value="import">Import into India</option>
              <option value="export">Export from India</option>
            </select>
          </label>
          <Button type="submit" className="w-full" disabled={report.isPending}>
            {report.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Shield className="w-4 h-4 mr-2" />}
            {report.isPending ? "Preparing the report..." : "Create report"}
          </Button>
          {report.isPending && <p className="text-xs text-muted-foreground">This can take over a minute when the AI has been idle.</p>}
        </form>
        <div aria-live="polite">
          {report.isError ? (
            <EmptyState icon={AlertCircle} title="Could not create the report" description={(report.error as Error).message} />
          ) : report.data && !report.isPending ? (
            <ComplianceReportView report={report.data} />
          ) : (
            <EmptyState icon={Shield} title="No report yet" description="Describe a product to see its policy here." />
          )}
        </div>
      </div>
    </div>
  );
}
