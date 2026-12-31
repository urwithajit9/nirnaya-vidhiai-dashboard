import { useState } from "react";
import { ChevronDown, History, Loader2, MessagesSquare, PackageSearch, Stamp, Trash2 } from "lucide-react";
import { AiAnswer } from "@/components/AiAnswer";
import { AiText } from "@/components/AiText";
import { ComplianceReportView } from "@/components/ComplianceReportView";
import { ConfirmButton } from "@/components/ConfirmButton";
import { ErrorNote } from "@/components/ErrorNote";
import { HsCode } from "@/components/HsCode";
import { NextSteps } from "@/components/NextSteps";
import { PageHeader } from "@/components/PageHeader";
import { PolicyBadge } from "@/components/PolicyBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { useDelete, useHistoryDetail, useHistoryList } from "@/hooks/useUserData";
import { cn } from "@/lib/utils";
import type { HistoryDetail, HistoryEntry } from "@/types/userData";
import { formatDateTime } from "@/utils/format";

const KIND: Record<HistoryEntry["kind"], { label: string; icon: typeof History }> = {
  chat: { label: "Policy chat", icon: MessagesSquare },
  hs_ask: { label: "HS question", icon: MessagesSquare },
  hs_predict: { label: "HS code", icon: PackageSearch },
  compliance: { label: "Compliance report", icon: Stamp },
};

function Result({ entry }: { entry: HistoryDetail }) {
  if (entry.kind === "compliance") return <ComplianceReportView report={entry.result} />;
  if (entry.kind === "hs_predict") {
    return (
      <div className="space-y-4">
        <ol className="divide-y divide-border text-sm">
          {entry.result.predictions.map((code) => (
            <li key={code.hs_code} className="space-y-1.5 py-3 first:pt-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <HsCode code={code.hs_code} copy />
                <PolicyBadge policy={code.policy} conditions={code.policy_conditions} />
              </div>
              <p className="text-muted-foreground">{code.path}</p>
            </li>
          ))}
        </ol>
        {entry.result.explanation && <AiText>{entry.result.explanation}</AiText>}
      </div>
    );
  }
  return (
    <div>
      <AiAnswer {...entry.result} />
      <NextSteps
        questions={entry.result.next_questions}
        policies={entry.kind === "hs_ask" ? entry.result.policies : undefined}
        useMyDocuments={entry.result.sources.some((source) => source.doc_level === "private")}
      />
    </div>
  );
}

function Detail({ id }: { id: string }) {
  const { data, isPending, error } = useHistoryDetail(id);
  if (isPending) return <Loader2 className="size-5 animate-spin text-primary" aria-label="Loading" />;
  if (error) return <ErrorNote error={error} />;
  return <Result entry={data} />;
}

export default function HistoryPage() {
  const { data: history, isPending, error } = useHistoryList();
  const remove = useDelete("history");
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <PageHeader title="History" description="Your last 100 questions, codes and reports" />
      {isPending && <Loader2 className="mx-auto size-6 animate-spin text-primary" aria-label="Loading" />}
      {error && <ErrorNote error={error} />}
      {remove.isError && <ErrorNote error={remove.error} />}
      {history?.length === 0 && (
        <EmptyState icon={History} title="Nothing here yet" description="Questions, HS codes and reports are saved here as you use them." />
      )}
      {history && history.length > 0 && (
        <ul className="surface divide-y divide-border">
          {history.map((entry) => {
            const { label, icon: Icon } = KIND[entry.kind];
            const isOpen = open === entry.id;
            return (
              <li key={entry.id}>
                <div className="flex items-center gap-1 pr-2">
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : entry.id)}
                    aria-expanded={isOpen}
                    className="flex min-w-0 flex-1 items-center gap-3 p-4 text-left focus-visible:ring-inset focus-visible:ring-offset-0"
                  >
                    <Icon className="size-5 shrink-0 text-primary" />
                    <span className="min-w-0 flex-1">
                      <span className={cn("block text-sm font-semibold", isOpen ? "break-words" : "truncate")}>{entry.title}</span>
                      <span className="block text-xs text-muted-foreground">{label} · {formatDateTime(entry.created_at)}</span>
                    </span>
                    <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform", isOpen && "rotate-180")} />
                  </button>
                  <ConfirmButton label={`Delete ${entry.title}`} title="Delete this entry?" description="This cannot be undone." onConfirm={() => remove.mutate(entry.id)} disabled={remove.isPending}>
                    <Trash2 />
                  </ConfirmButton>
                </div>
                {isOpen && <div className="border-t border-border p-4 sm:p-5"><Detail id={entry.id} /></div>}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
