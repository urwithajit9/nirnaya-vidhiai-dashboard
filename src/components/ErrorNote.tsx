import { CircleAlert, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ErrorNote({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
      <CircleAlert className="size-4 shrink-0" />
      <span className="min-w-0 flex-1 break-words">{(error as Error)?.message || "Something went wrong. Please try again."}</span>
      {onRetry && (
        <Button type="button" variant="outline" size="sm" onClick={onRetry} className="text-foreground">
          <RotateCcw />Try again
        </Button>
      )}
    </div>
  );
}
