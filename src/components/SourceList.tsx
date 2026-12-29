import { useEffect, useRef } from "react";
import { ExternalLink } from "lucide-react";
import { useSystemStatus } from "@/hooks/useSystemStatus";
import { cn } from "@/lib/utils";
import type { Source } from "@/types/system";
import { formatDate } from "@/utils/format";

/** Numbered so that they match the [1], [2] markers in the AI's answers. */
export function SourceList({ sources, active }: { sources: Source[]; active?: number }) {
  const latest = useSystemStatus().data?.latest_document_date;
  const activeItem = useRef<HTMLLIElement>(null);

  useEffect(() => {
    activeItem.current?.scrollIntoView({ block: "nearest" });
  }, [active]);

  return (
    <>
      <ol className="space-y-3">
        {sources.map((source, index) => {
          const { title, date, page, url } = source.metadata ?? {};
          const isActive = index === active;
          return (
            <li
              key={source.id}
              ref={isActive ? activeItem : undefined}
              aria-current={isActive || undefined}
              className={cn("rounded-xl border border-border p-4 text-sm", isActive && "border-primary/50 bg-citation")}
            >
              <div className="flex gap-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-md bg-citation font-mono text-xs font-semibold text-primary">{index + 1}</span>
                <div className="min-w-0">
                  <p className="font-semibold leading-snug">{title ?? "Untitled document"}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {[date && formatDate(date), page && `Page ${page}`].filter(Boolean).join(" · ")}
                  </p>
                </div>
              </div>
              <blockquote className="mt-3 whitespace-pre-wrap break-words border-l-2 border-primary/40 pl-3 leading-relaxed text-muted-foreground">
                {source.content}
              </blockquote>
              {url?.startsWith("https://content.dgft.gov.in/") && (
                <a href={url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-primary underline underline-offset-4">
                  Official PDF<span className="sr-only"> of {title} (opens in a new tab)</span>
                  <ExternalLink className="size-3.5" />
                </a>
              )}
            </li>
          );
        })}
      </ol>
      <p className="mt-4 text-xs text-muted-foreground">
        {latest ? `Documents are loaded up to ${formatDate(latest)}. ` : ""}
        Rules and dates may have changed since. Check the DGFT website before you act.
      </p>
    </>
  );
}
