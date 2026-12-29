import { AlertTriangle, CheckCircle2, HelpCircle, XCircle } from "lucide-react";
import { AiText } from "@/components/AiText";
import { SourceList } from "@/components/SourceList";
import type { ComplianceReport } from "@/types/userData";

const STATUS = {
  free: { label: "No restriction listed", icon: CheckCircle2, color: "text-success" },
  conditions: { label: "Free, with conditions", icon: AlertTriangle, color: "text-warning" },
  restricted: { label: "Restricted", icon: AlertTriangle, color: "text-warning" },
  prohibited: { label: "Prohibited", icon: XCircle, color: "text-destructive" },
  unknown: { label: "Policy not listed", icon: HelpCircle, color: "text-muted-foreground" },
};

export function ComplianceReportView({ report }: { report: ComplianceReport }) {
  const status = STATUS[report.status];
  return (
    <div className="space-y-4">
      <section className="glass-card p-5">
        <div className="flex items-center gap-3">
          <status.icon className={`w-6 h-6 shrink-0 ${status.color}`} />
          <div>
            <h3 className={`text-lg font-bold ${status.color}`}>{status.label}</h3>
            <p className="text-sm text-foreground">{report.message}</p>
          </div>
        </div>
        <dl className="mt-4 space-y-2 text-sm">
          <div>
            <dt className="text-xs text-muted-foreground">HS code ({report.schedule_type})</dt>
            <dd className="font-mono font-bold text-primary">{report.hs_code}</dd>
            <dd>{report.path}</dd>
          </div>
          {report.policy_conditions && (
            <div>
              <dt className="text-xs text-muted-foreground">Official conditions</dt>
              <dd className="whitespace-pre-wrap">{report.policy_conditions}</dd>
            </div>
          )}
          {report.notification && (
            <div>
              <dt className="text-xs text-muted-foreground">Notification</dt>
              <dd>{[report.notification, report.notification_date].filter(Boolean).join(", ")}</dd>
            </div>
          )}
        </dl>
      </section>

      {report.requirements.length > 0 && (
        <section className="glass-card p-5">
          <h4 className="text-sm font-semibold mb-2">Mentioned in the conditions</h4>
          <ul className="list-disc pl-5 text-sm space-y-1">
            {report.requirements.map((name) => <li key={name}>{name}</li>)}
          </ul>
        </section>
      )}

      <section className="glass-card p-5">
        <h4 className="text-sm font-semibold mb-2">AI summary</h4>
        <AiText>{report.summary ?? "The AI service did not respond. The official policy above does not depend on it."}</AiText>
        {report.summary && (
          <p className="text-xs text-muted-foreground mt-2">The AI can make mistakes. Check it against the official conditions and sources.</p>
        )}
      </section>

      {report.alternatives.length > 0 && (
        <section className="glass-card p-5">
          <h4 className="text-sm font-semibold mb-2">Other possible codes</h4>
          <p className="text-xs text-muted-foreground mb-2">The code was chosen from your description. Confirm it before you rely on this report.</p>
          <ul className="text-sm space-y-2">
            {report.alternatives.map((code) => (
              <li key={code.hs_code}>
                <span className="font-mono text-primary">{code.hs_code}</span> {code.path}
                <span className="text-muted-foreground"> ({code.policy || "policy not listed"})</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="glass-card p-5">
        <h4 className="text-sm font-semibold mb-2">Not checked</h4>
        <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
          {report.not_checked.map((name) => <li key={name}>{name}</li>)}
        </ul>
      </section>

      {report.sources.length > 0 && (
        <details className="glass-card p-5">
          <summary className="text-sm font-semibold cursor-pointer mb-2">Sources ({report.sources.length})</summary>
          <SourceList sources={report.sources} />
        </details>
      )}
    </div>
  );
}
