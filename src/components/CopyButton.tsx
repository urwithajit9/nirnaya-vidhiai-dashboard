import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";

export function CopyButton({ text, label, children }: { text: string; label: string; children?: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = () =>
    navigator.clipboard.writeText(text).then(
      () => setCopied(true),
      () => toast({ title: "Could not copy", description: "Your browser blocked it. Select the text instead.", variant: "destructive" }),
    );

  return (
    <Button type="button" variant="ghost" size={children ? "sm" : "icon"} onClick={copy} aria-label={label} className={children ? "h-8 px-2 text-xs text-muted-foreground" : "size-7 text-muted-foreground"}>
      {copied ? <Check className="text-success" /> : <Copy />}
      {children && (copied ? "Copied" : children)}
      <span role="status" className="sr-only">{copied ? "Copied" : ""}</span>
    </Button>
  );
}
