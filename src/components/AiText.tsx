import Markdown from "react-markdown";
import { markCitations } from "@/utils/text";

interface Props {
  children: string;
  /** Together these turn [1] markers into buttons that open the source. */
  sourceCount?: number;
  onCite?: (index: number) => void;
}

/** Shows AI text. Links and images are dropped: a document could plant one to leak private text. */
export function AiText({ children, sourceCount = 0, onCite }: Props) {
  return (
    <div className="space-y-3 break-words text-[15px] leading-relaxed [&_li]:mt-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5 [&_li]:marker:text-muted-foreground">
      <Markdown
        allowedElements={["p", "br", "strong", "em", "ul", "ol", "li", "code", "h1", "h2", "h3", "h4"]}
        unwrapDisallowed
        components={{
          h1: "p",
          h2: "p",
          h3: "p",
          h4: "p",
          code: ({ children: text }) => {
            const number = Number(/^cite:(\d+)$/.exec(String(text))?.[1]);
            if (!onCite || !number || number > sourceCount) return <code className="font-mono text-[0.9em]">{text}</code>;
            return (
              <button
                type="button"
                onClick={() => onCite(number - 1)}
                aria-label={`Open source ${number}`}
                className="mx-0.5 inline-grid size-5 place-items-center rounded-md bg-citation align-text-bottom font-mono text-[11px] font-semibold text-primary hover:bg-saffron hover:text-saffron-foreground"
              >
                {number}
              </button>
            );
          },
        }}
      >
        {onCite ? markCitations(children, sourceCount) : children}
      </Markdown>
    </div>
  );
}
