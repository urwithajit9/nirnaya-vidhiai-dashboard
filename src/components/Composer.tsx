import type { FormEvent, KeyboardEvent, ReactNode } from "react";
import { ArrowUp, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  pending: boolean;
  submitLabel: string;
  minLength?: number;
  maxLength?: number;
  rows?: number;
  /** Options shown beside the send button. */
  children?: ReactNode;
}

/** The question box used across the app. Enter sends, and Shift+Enter starts a new line. */
export function Composer({ label, placeholder, value, onChange, onSubmit, pending, submitLabel, minLength = 3, maxLength = 1000, rows = 2, children }: Props) {
  const ready = value.trim().length >= minLength && !pending;

  const submit = (event: FormEvent | KeyboardEvent) => {
    event.preventDefault();
    if (ready) onSubmit();
  };

  return (
    <form onSubmit={submit} className="surface p-2 shadow-lg shadow-foreground/5 transition-colors focus-within:border-primary/60 dark:shadow-black/30">
      <textarea
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          // Enter also confirms a word in Hindi and other input methods. That must not send.
          if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) submit(event);
        }}
        maxLength={maxLength}
        rows={rows}
        className="block max-h-60 w-full resize-none bg-transparent px-3 py-2.5 text-base leading-relaxed [field-sizing:content] placeholder:text-muted-foreground focus-visible:ring-0 focus-visible:ring-offset-0"
      />
      <div className="flex items-end justify-between gap-2 pl-1">
        <div className="flex min-w-0 flex-wrap items-center gap-2">{children}</div>
        <Button type="submit" size="icon" disabled={!ready} aria-label={submitLabel} title={submitLabel} className="shrink-0 rounded-xl">
          {pending ? <Loader2 className="animate-spin" /> : <ArrowUp className="!size-5" />}
        </Button>
      </div>
    </form>
  );
}
