import { Landmark } from "lucide-react";
import { HsCode } from "@/components/HsCode";
import { StatusBadge } from "@/components/PolicyBadge";
import type { OfficialPolicy } from "@/types/hs";

/** The official schedule entry for one code. It never contains AI text. */
export function PolicyCard({ policy }: { policy: OfficialPolicy }) {
  return (
    <section aria-label={`Official policy for ${policy.hs_code}`} className="surface overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/50 px-4 py-2.5 sm:px-5">
        <h2 className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
          <Landmark className="size-4" />
          Official {policy.schedule_type} schedule
        </h2>
        <StatusBadge status={policy.status} />
      </header>
      <div className="space-y-4 p-4 text-sm sm:p-5">
        <div>
          <HsCode code={policy.hs_code} copy className="text-lg" />
          <p className="text-muted-foreground">{policy.path}</p>
        </div>
        <p className="text-[15px] font-semibold">{policy.message}</p>
        {policy.policy_conditions && (
          <details className="group" open={policy.policy_conditions.length < 400}>
            <summary className="font-semibold text-primary">Official conditions</summary>
            <p className="mt-2 whitespace-pre-wrap break-words leading-relaxed">{policy.policy_conditions}</p>
          </details>
        )}
        {policy.requirements.length > 0 && (
          <div>
            <h3 className="mb-2 text-xs font-semibold text-muted-foreground">Mentioned in the conditions</h3>
            <ul className="flex flex-wrap gap-1.5">
              {policy.requirements.map((name) => (
                <li key={name} className="rounded-full border border-border px-2.5 py-1 text-xs font-medium">{name}</li>
              ))}
            </ul>
          </div>
        )}
        {policy.notification && (
          <p className="text-xs text-muted-foreground">
            Notification {[policy.notification, policy.notification_date].filter(Boolean).join(", ")}
          </p>
        )}
      </div>
    </section>
  );
}
