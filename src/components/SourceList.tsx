import { useSystemStatus } from "@/hooks/useSystemStatus";
import type { Source } from "@/types/system";
import { formatDate } from "@/utils/format";

/** Numbered so that they match the [1], [2] markers in the AI's answers. */
export function SourceList({ sources }: { sources: Source[] }) {
  const latest = useSystemStatus().data?.latest_document_date;
  return (
    <>
      <p className="text-xs text-foreground mb-3">
        {latest ? `Documents are loaded up to ${formatDate(latest)}. ` : ""}
        Rules and dates may have changed since. Check the DGFT website before you act.
      </p>
      <ol className="space-y-3">
        {sources.map((source, index) => {
          const { title, date, page, url } = source.metadata ?? {};
          return (
            <li key={source.id} className="border-l-2 border-primary/30 pl-3 py-1">
              <p className="text-xs font-medium text-foreground">
                [{index + 1}] {title ?? "Untitled document"}
              </p>
              <p className="text-xs text-muted-foreground mb-1">
                {[date && formatDate(date), page && `Page ${page}`].filter(Boolean).join(" · ")}
                {url?.startsWith("https://content.dgft.gov.in/") && (
                  <>
                    {(date || page) && " · "}
                    <a href={url} target="_blank" rel="noopener noreferrer" className="text-primary underline">
                      Official PDF<span className="sr-only"> of {title} (opens in a new tab)</span>
                    </a>
                  </>
                )}
              </p>
              <p className="text-xs text-muted-foreground whitespace-pre-wrap line-clamp-6">{source.content}</p>
            </li>
          );
        })}
      </ol>
    </>
  );
}
