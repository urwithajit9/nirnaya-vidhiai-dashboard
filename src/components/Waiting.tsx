import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

/** The wait can be long after a quiet period, so say so instead of only showing an animation. */
export function Waiting({ message }: { message: string }) {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 6000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div role="status" className="space-y-4 py-1">
      <p className="text-sm font-semibold">{message}</p>
      <div aria-hidden="true" className="space-y-2.5">
        <Skeleton className="h-3.5 w-11/12" />
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-3/5" />
      </div>
      {slow && <p className="text-xs text-muted-foreground">Still working. After a quiet period, the AI can take over a minute to start.</p>}
    </div>
  );
}
