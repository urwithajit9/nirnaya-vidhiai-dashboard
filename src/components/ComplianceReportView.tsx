import type { ReactNode } from "react";
import { CircleSlash, ListTree, Sparkles } from "lucide-react";
import { AiAnswer } from "@/components/AiAnswer";
import { HsCode } from "@/components/HsCode";
import { NextSteps } from "@/components/NextSteps";
import { PolicyBadge } from "@/components/PolicyBadge";
import { PolicyCard } from "@/components/PolicyCard";
import type { ComplianceReport } from "@/types/userData";

function Section({ icon: Icon, title, children }: { icon: typeof Sparkles; title: string; children: ReactNode }) {
  return (
    <section className="surface p-4 sm:p-5">
      <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><Icon className="size-4 text-primary" />{title}</h2>
      {children}
    </section>
  );
}

export function ComplianceReportView({ report }: { report: ComplianceReport }) {
  return (
    <div className="space-y-4">
      <PolicyCard policy={report} />

      <Section icon={Sparkles} title="AI summary">
        {report.summary ? (
          <>
            <AiAnswer answer={report.summary} sources={report.sources} />
            <p className="mt-3 text-xs text-muted-foreground">The AI can make mistakes. Check it against the official conditions and sources.</p>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">The AI service did not respond. The official policy above does not depend on it.</p>
        )}
      </Section>

      {report.alternatives.length > 0 && (
        <Section icon={ListTree} title="Other possible codes">
          <p className="mb-3 text-xs text-muted-foreground">The code was chosen from your description. Confirm it before you rely on this report.</p>
          <ul className="divide-y divide-border text-sm">
            {report.alternatives.map((code) => (
              <li key={code.hs_code} className="space-y-1.5 py-3 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <HsCode code={code.hs_code} copy />
                  <PolicyBadge policy={code.policy} conditions={code.policy_conditions} />
                </div>
                <p className="text-muted-foreground">{code.path}</p>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section icon={CircleSlash} title="Not checked">
        <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
          {report.not_checked.map((name) => <li key={name}>{name}</li>)}
        </ul>
      </Section>

      <NextSteps policies={[report]} links={false} />
    </div>
  );
}
