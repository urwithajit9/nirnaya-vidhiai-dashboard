import { useEffect, useRef, useState } from "react";
import { useUser } from "@clerk/react";
import { ArrowRight, FolderLock, Landmark, PackageSearch, SquarePen, Stamp } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AiAnswer } from "@/components/AiAnswer";
import { Composer } from "@/components/Composer";
import { ErrorNote } from "@/components/ErrorNote";
import { FlowSwitch } from "@/components/FlowSwitch";
import { LogoMark } from "@/components/Logo";
import { NextSteps } from "@/components/NextSteps";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Waiting } from "@/components/Waiting";
import { useApiHeaders } from "@/lib/api";
import type { ChatQuestion, HSAskResponse, ScheduleType } from "@/types/hs";
import type { AskRequest, AskResponse } from "@/types/system";
import { findHsCode } from "@/utils/text";

interface Turn {
  question: ChatQuestion;
  result?: AskResponse | HSAskResponse;
  error?: unknown;
}

const EXAMPLES = [
  "What is an Advance Authorisation?",
  "What is the import policy for silver under 71069221?",
  "Who needs an Importer-Exporter Code (IEC)?",
];

const SHORTCUTS = [
  { to: "/hs-explorer?mode=predict", icon: PackageSearch, title: "Find an HS code", description: "Describe a product and compare the closest codes" },
  { to: "/compliance", icon: Stamp, title: "Create a compliance report", description: "Policy, conditions and sources for one product" },
  { to: "/documents", icon: FolderLock, title: "Use your own PDFs", description: "Ask about a contract, invoice or licence" },
];

export default function ChatPage() {
  const { user } = useUser();
  const { apiPost } = useApiHeaders();
  const [input, setInput] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [useMyDocuments, setUseMyDocuments] = useState(false);
  const [flow, setFlow] = useState<ScheduleType>("import");
  const [loading, setLoading] = useState(false);
  const latest = useRef<HTMLLIElement>(null);

  const hsCode = useMyDocuments ? null : findHsCode(input);
  const isEmpty = turns.length === 0;

  useEffect(() => {
    // Show the new question at the top, so that a long answer is read from its start.
    latest.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [turns.length]);

  const request = async (question: ChatQuestion) => {
    const finish = (outcome: Partial<Turn>) => setTurns((all) => [...all.slice(0, -1), { question, ...outcome }]);
    setLoading(true);
    finish({});
    try {
      const result = question.schedule
        ? await apiPost<HSAskResponse>("/hs/ask/", { question: question.text, schedule_type: question.schedule })
        : await apiPost<AskResponse>("/ask", { query: question.text, use_my_documents: question.useMyDocuments } satisfies AskRequest);
      finish({ result });
    } catch (error) {
      finish({ error });
    } finally {
      setLoading(false);
    }
  };

  const ask = (question: ChatQuestion) => {
    if (loading) return;
    setTurns((all) => [...all, { question }]);
    request(question);
  };

  const send = (text: string) => {
    if (loading) return;
    setInput("");
    ask({ text: text.trim(), schedule: !useMyDocuments && findHsCode(text) ? flow : null, useMyDocuments });
  };

  // A question suggested on another page arrives in the router state. Clear it, so that a reload does not ask again.
  const navigate = useNavigate();
  const incoming = (useLocation().state as { ask?: ChatQuestion } | null)?.ask;
  const handled = useRef<ChatQuestion>();
  useEffect(() => {
    if (!incoming || handled.current === incoming) return;
    handled.current = incoming;
    navigate("/chat", { replace: true });
    ask(incoming);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only a new question may start a request
  }, [incoming]);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col">
      {isEmpty ? (
        <div className="pb-6 pt-6 text-center sm:pt-[12vh]">
          <LogoMark className="mx-auto mb-5 size-11" />
          <h1 className="text-2xl font-bold sm:text-4xl">What do you need to check{user?.firstName ? `, ${user.firstName}` : ""}?</h1>
          <p className="mx-auto mt-3 max-w-lg text-sm text-muted-foreground sm:text-base">
            Ask about Indian trade policy or an HS code. Every answer shows the official documents behind it.
          </p>
        </div>
      ) : (
        <>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h1 className="text-lg font-bold">Policy chat</h1>
            <Button variant="outline" size="sm" onClick={() => setTurns([])} disabled={loading}>
              <SquarePen />New chat
            </Button>
          </div>
          <ol className="flex-1 space-y-10 pb-8">
            {turns.map((turn, index) => (
              <li key={index} ref={index === turns.length - 1 ? latest : undefined} className="scroll-mt-20 space-y-5">
                <p className="ml-auto w-fit max-w-[88%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-muted px-4 py-2.5 text-[15px]">
                  {turn.question.text}
                </p>
                <div className="flex gap-3">
                  <LogoMark className="hidden size-7 sm:block" />
                  <div className="min-w-0 flex-1">
                    {turn.result ? (
                      <>
                        <AiAnswer {...turn.result} />
                        {index === turns.length - 1 && (
                          <NextSteps
                            questions={turn.result.next_questions}
                            policies={"policies" in turn.result ? turn.result.policies : undefined}
                            flow={turn.question.schedule ?? undefined}
                            useMyDocuments={turn.question.useMyDocuments}
                            onAsk={ask}
                          />
                        )}
                      </>
                    ) : turn.error ? (
                      <ErrorNote error={turn.error} onRetry={!loading && index === turns.length - 1 ? () => request(turn.question) : undefined} />
                    ) : (
                      <Waiting message={turn.question.schedule ? "Checking the official schedule and notices" : "Searching the official documents"} />
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </>
      )}

      <div className={isEmpty ? "" : "sticky bottom-0 z-10 -mx-1 bg-gradient-to-t from-background via-background to-transparent px-1 pb-4 pt-6"}>
        <Composer
          label="Your question"
          placeholder={isEmpty ? "e.g. Can I import used machinery?" : "Ask another question"}
          value={input}
          onChange={setInput}
          onSubmit={() => send(input)}
          pending={loading}
          submitLabel="Send question"
          rows={isEmpty ? 2 : 1}
        >
          <label className="flex h-9 cursor-pointer items-center gap-2 px-2 text-xs font-semibold text-muted-foreground">
            <Switch checked={useMyDocuments} onCheckedChange={setUseMyDocuments} />
            Use my documents
          </label>
          {hsCode && <FlowSwitch value={flow} onChange={setFlow} />}
        </Composer>
        {hsCode ? (
          <p className="mt-2 flex items-start gap-1.5 px-2 text-xs text-muted-foreground">
            <Landmark className="mt-px size-3.5 shrink-0 text-primary" />
            HS code found. The official {flow} schedule will be shown with the answer.
          </p>
        ) : (
          !isEmpty && <p className="mt-2 px-2 text-center text-xs text-muted-foreground">Each question is answered on its own, so name the product or code again.</p>
        )}
      </div>

      {isEmpty && (
        <>
          <ul aria-label="Example questions" className="mt-4 flex flex-wrap justify-center gap-2">
            {EXAMPLES.map((example) => (
              <li key={example}>
                <button type="button" onClick={() => send(example)} className="rounded-full border border-border bg-card px-3.5 py-2 text-left text-xs font-medium transition-colors hover:border-primary/50 sm:text-[13px]">
                  {example}
                </button>
              </li>
            ))}
          </ul>
          <ul className="mt-10 grid gap-3 sm:grid-cols-3">
            {SHORTCUTS.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="surface group flex h-full items-start gap-3 p-4 transition-colors hover:border-primary/50 sm:flex-col">
                  <item.icon className="size-5 shrink-0 text-primary" />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1 text-sm font-semibold">
                      {item.title}
                      <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                    <span className="mt-1 block text-xs text-muted-foreground">{item.description}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
