import { useState } from "react";
import { FileText, FileWarning } from "lucide-react";
import { AiText } from "@/components/AiText";
import { CopyButton } from "@/components/CopyButton";
import { PolicyCard } from "@/components/PolicyCard";
import { SourceList } from "@/components/SourceList";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import type { OfficialPolicy } from "@/types/hs";
import type { Source } from "@/types/system";
import { formatDate } from "@/utils/format";
import { shortTitle } from "@/utils/text";

const place = ({ metadata }: Source) =>
  [metadata?.page && `p. ${metadata.page}`, metadata?.date && formatDate(metadata.date)].filter(Boolean).join(" · ");

interface Props {
  answer: string;
  sources: Source[];
  policies?: OfficialPolicy[];
}

/** An AI answer with its evidence: official policy first, then the text, then a chip for each source. */
export function AiAnswer({ answer, sources, policies = [] }: Props) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const isMobile = useIsMobile();

  const show = (index: number) => {
    setActive(index);
    setOpen(true);
  };

  const copyText = [
    ...policies.map((p) => `HS ${p.hs_code} (${p.schedule_type}): ${p.policy ?? "policy not listed"}. ${p.message}`),
    answer,
    ...sources.map((s, i) => `[${i + 1}] ${[s.metadata?.title ?? "Untitled document", place(s), s.metadata?.url].filter(Boolean).join(", ")}`),
  ].join("\n\n");

  return (
    <div className="space-y-4">
      {policies.map((policy) => <PolicyCard key={policy.hs_code} policy={policy} />)}

      {policies.length > 0 && (
        <p className="text-xs font-semibold text-muted-foreground">AI explanation. If it differs from the schedule above, trust the schedule.</p>
      )}
      <AiText sourceCount={sources.length} onCite={show}>{answer}</AiText>

      {sources.length > 0 ? (
        <ul aria-label="Sources" className="flex flex-wrap gap-2">
          {sources.map((source, index) => (
            <li key={source.id} className="max-w-full">
              <button
                type="button"
                onClick={() => show(index)}
                className="flex max-w-full items-center gap-2 rounded-lg border border-transparent bg-citation px-2.5 py-1.5 text-left text-xs transition-colors hover:border-primary/50"
              >
                <span className="font-mono font-semibold text-primary">{index + 1}</span>
                <span className="truncate font-semibold">{shortTitle(source)}</span>
                <span className="shrink-0 text-muted-foreground">{place(source)}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        policies.length === 0 && (
          <p className="flex items-start gap-2 rounded-lg border border-warning/30 bg-warning/10 px-3 py-2 text-xs text-warning">
            <FileWarning className="size-4 shrink-0" />
            No official document was found for this, so do not rely on the answer. Try the product name or an HS code.
          </p>
        )
      )}

      <CopyButton text={copyText} label="Copy the answer with its sources">{sources.length > 0 ? "Copy with sources" : "Copy"}</CopyButton>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side={isMobile ? "bottom" : "right"} className={isMobile ? "flex max-h-[85dvh] flex-col rounded-t-2xl p-0" : "flex w-full flex-col p-0 sm:max-w-lg"}>
          <div className="border-b border-border px-5 py-4 pr-12">
            <SheetTitle className="flex items-center gap-2 text-base"><FileText className="size-4 text-primary" />Sources</SheetTitle>
            <SheetDescription className="text-xs">The passages this answer was written from</SheetDescription>
          </div>
          <div className="overflow-y-auto p-5"><SourceList sources={sources} active={active} /></div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
