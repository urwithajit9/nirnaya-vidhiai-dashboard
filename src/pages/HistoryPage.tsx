import { useState } from "react";
import { AlertCircle, ChevronDown, FileSearch, Loader2, Trash2 } from "lucide-react";
import { AiText } from "@/components/AiText";
import { ComplianceReportView } from "@/components/ComplianceReportView";
import { ConfirmButton } from "@/components/ConfirmButton";
import { SourceList } from "@/components/SourceList";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { useDelete, useHistoryDetail, useHistoryList } from "@/hooks/useUserData";
import type { HistoryDetail, HistoryEntry } from "@/types/userData";
import { formatDateTime } from "@/utils/format";

const KIND: Record<HistoryEntry["kind"], string> = {
  chat: "Chat",
  hs_ask: "HS question",
  hs_predict: "HS code",
  compliance: "Report",
};

function Result({ entry }: { entry: HistoryDetail }) {
  if (entry.kind === "compliance") return <ComplianceReportView report={entry.result} />;
  if (entry.kind === "hs_predict") {
    return (
      <div className="space-y-3 text-sm">
        <ol className="space-y-2">
          {entry.result.predictions.map((code) => (
            <li key={code.hs_code}>
              <span className="font-mono text-primary">{code.hs_code}</span> {code.path}
              <span className="text-muted-foreground"> ({code.policy || "policy not listed"})</span>
            </li>
          ))}
        </ol>
        {entry.result.explanation && <AiText>{entry.result.explanation}</AiText>}
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <AiText>{entry.result.answer}</AiText>
      <SourceList sources={entry.result.sources} />
    </div>
  );
}

function Detail({ id }: { id: string }) {
  const { data, isPending, error } = useHistoryDetail(id);
  if (isPending) return <Loader2 className="w-5 h-5 text-primary animate-spin" aria-label="Loading" />;
  if (error) return <p className="text-sm text-destructive">{(error as Error).message}</p>;
  return <Result entry={data} />;
}

export default function HistoryPage() {
  const { data: history, isPending, error } = useHistoryList();
  const remove = useDelete("history");
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">History</h2>
        <p className="text-muted-foreground text-sm mt-1">Your last 100 questions, codes and reports</p>
      </div>
      {isPending && <Loader2 className="w-6 h-6 text-primary animate-spin mx-auto" aria-label="Loading" />}
      {error && <EmptyState icon={AlertCircle} title="Could not load history" description={(error as Error).message} />}
      {remove.isError && <p className="text-sm text-destructive">{(remove.error as Error).message}</p>}
      {history?.length === 0 && (
        <EmptyState icon={FileSearch} title="Nothing here yet" description="Questions, HS codes and reports are saved here as you use them." />
      )}
      <ul className="space-y-3">
        {history?.map((entry) => (
          <li key={entry.id} className="glass-card">
            <div className="flex items-center gap-2 p-4">
              <button
                onClick={() => setOpen(open === entry.id ? null : entry.id)}
                aria-expanded={open === entry.id}
                className="flex-1 min-w-0 flex items-center gap-3 text-left"
              >
                <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${open === entry.id ? "rotate-180" : ""}`} />
                <Badge variant="outline" className="shrink-0">{KIND[entry.kind]}</Badge>
                <span className="text-sm truncate">{entry.title}</span>
                <span className="text-xs text-muted-foreground ml-auto shrink-0 hidden sm:inline">{formatDateTime(entry.created_at)}</span>
              </button>
              <ConfirmButton label={`Delete ${entry.title}`} title="Delete this entry?" description="This cannot be undone." onConfirm={() => remove.mutate(entry.id)} disabled={remove.isPending}>
                <Trash2 className="w-4 h-4" />
              </ConfirmButton>
            </div>
            {open === entry.id && (
              <div className="p-4 border-t border-[hsl(var(--glass-border))]"><Detail id={entry.id} /></div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
