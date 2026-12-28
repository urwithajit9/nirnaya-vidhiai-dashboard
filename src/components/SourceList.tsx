import type { Source } from "@/types/system";
import { formatDate } from "@/utils/format";

/** Numbered so that they match the [1], [2] markers in the AI's answers. */
export function SourceList({ sources }: { sources: Source[] }) {
  return (
    <ol className="space-y-3">
      {sources.map((source, index) => {
        const { title, date, page } = source.metadata ?? {};
        return (
          <li key={source.id} className="border-l-2 border-primary/30 pl-3 py-1">
            <p className="text-xs font-medium text-foreground">
              [{index + 1}] {title ?? "Untitled document"}
            </p>
            <p className="text-xs text-muted-foreground mb-1">
              {[date && formatDate(date), page && `Page ${page}`].filter(Boolean).join(" · ")}
            </p>
            <p className="text-xs text-muted-foreground whitespace-pre-wrap line-clamp-6">{source.content}</p>
          </li>
        );
      })}
    </ol>
  );
}
