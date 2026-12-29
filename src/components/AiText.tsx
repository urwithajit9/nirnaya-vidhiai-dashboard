import Markdown from "react-markdown";

/** Shows AI text. Links and images are dropped: a document could plant one to leak private text. */
export function AiText({ children }: { children: string }) {
  return (
    <div className="text-sm leading-relaxed space-y-2 break-words [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:mt-1">
      <Markdown
        allowedElements={["p", "br", "strong", "em", "ul", "ol", "li", "code", "h1", "h2", "h3", "h4"]}
        unwrapDisallowed
        components={{ h1: "p", h2: "p", h3: "p", h4: "p" }}
      >
        {children}
      </Markdown>
    </div>
  );
}
