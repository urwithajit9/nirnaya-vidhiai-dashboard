import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { BookOpenText, ChevronDown, ListTree, MessageCircleQuestion, PackageSearch, SearchX, Sparkles, Stamp, TextSearch } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { AiAnswer } from "@/components/AiAnswer";
import { AiText } from "@/components/AiText";
import { Composer } from "@/components/Composer";
import { ErrorNote } from "@/components/ErrorNote";
import { FlowSwitch } from "@/components/FlowSwitch";
import { HsCode } from "@/components/HsCode";
import { NextSteps } from "@/components/NextSteps";
import { PageHeader } from "@/components/PageHeader";
import { PolicyBadge } from "@/components/PolicyBadge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Waiting } from "@/components/Waiting";
import { useApiHeaders } from "@/lib/api";
import { cn } from "@/lib/utils";
import type {
  HSAnalyzeResponse, HSAskResponse, HSChapterResponse, HSPrediction, HSPredictResponse, HSSearchResponse, ScheduleType,
} from "@/types/hs";

const MODES = [
  { value: "predict", label: "Find a code", icon: PackageSearch },
  { value: "search", label: "Search", icon: TextSearch },
  { value: "ask", label: "Ask", icon: MessageCircleQuestion },
  { value: "chapter", label: "Browse", icon: BookOpenText },
];

function Prediction({ prediction, rank, reason, product, flow }: {
  prediction: HSPrediction;
  rank: number;
  reason?: string | null;
  product: string;
  flow: ScheduleType;
}) {
  const [open, setOpen] = useState(rank === 1);
  const { apiPost } = useApiHeaders();
  const analysis = useMutation({
    mutationFn: () => apiPost<HSAnalyzeResponse>("/hs/analyze/", { hs_code: prediction.hs_code, schedule_type: flow }),
  });

  return (
    <li className={cn("surface overflow-hidden", rank === 1 && "border-primary/50")}>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-start gap-3 p-4 text-left transition-colors hover:bg-muted/50 focus-visible:ring-inset focus-visible:ring-offset-0 sm:p-5">
        <span className="min-w-0 flex-1 space-y-1.5">
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <HsCode code={prediction.hs_code} className="text-lg" />
            <PolicyBadge policy={prediction.policy} conditions={prediction.policy_conditions} />
            {rank === 1 && <span className="text-xs font-semibold text-primary">Closest match</span>}
          </span>
          <span className="block text-sm text-muted-foreground">{prediction.path}</span>
        </span>
        <ChevronDown className={cn("mt-1 size-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div className="space-y-5 border-t border-border p-4 sm:p-5">
          {reason && (
            <div>
              <h2 className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground"><Sparkles className="size-3.5 text-primary" />Why this code</h2>
              <AiText>{reason}</AiText>
            </div>
          )}
          {prediction.policy_conditions && (
            <div>
              <h2 className="mb-1.5 text-xs font-semibold text-muted-foreground">Official conditions</h2>
              <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{prediction.policy_conditions}</p>
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" asChild>
              <Link to={`/compliance?${new URLSearchParams({ code: prediction.hs_code, flow, product })}`}><Stamp />Compliance report</Link>
            </Button>
            <Button variant="outline" size="sm" onClick={() => analysis.mutate()} disabled={analysis.isPending}>
              <Sparkles />{analysis.data ? "Explain again" : "Explain the policy"}
            </Button>
            <span className="text-xs text-muted-foreground">Similarity {prediction.score.toFixed(2)}</span>
          </div>
          {analysis.isPending && <Waiting message="Reading the policy for this code" />}
          {analysis.isError && <ErrorNote error={analysis.error} />}
          {analysis.data && !analysis.isPending && (
            <div className="border-t border-border pt-5">
              <AiAnswer answer={analysis.data.ai_explanation} sources={analysis.data.sources} />
              <NextSteps questions={analysis.data.next_questions} flow={flow} links={false} />
            </div>
          )}
        </div>
      )}
    </li>
  );
}

function AiOverview({ title, children }: { title: string; children: string }) {
  return (
    <section className="surface p-4 sm:p-5">
      <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold"><Sparkles className="size-4 text-primary" />{title}</h2>
      <AiText>{children}</AiText>
    </section>
  );
}

export default function HSExplorerPage() {
  const { apiGet, apiPost } = useApiHeaders();
  const [params, setParams] = useSearchParams();
  const mode = MODES.find((m) => m.value === params.get("mode"))?.value ?? "predict";

  const [flow, setFlow] = useState<ScheduleType>("import");
  const [description, setDescription] = useState("");
  const [query, setQuery] = useState("");
  const [question, setQuestion] = useState("");
  const [chapter, setChapter] = useState("85");

  const predict = useMutation({
    mutationFn: (product: string) => apiPost<HSPredictResponse>("/hs/predict/", { description: product, schedule_type: flow }),
  });
  const search = useMutation({
    mutationFn: () => apiPost<HSSearchResponse>("/hs/search/", { query, schedule_type: flow }),
  });
  const ask = useMutation({
    mutationFn: () => apiPost<HSAskResponse>("/hs/ask/", { question, schedule_type: flow }),
  });
  const browse = useMutation({
    mutationFn: () => apiGet<HSChapterResponse>(`/hs/chapter/${Number(chapter)}/?schedule_type=${flow}`),
  });

  // Results belong to one schedule, so clear them when the direction changes.
  const changeFlow = (value: ScheduleType) => {
    setFlow(value);
    [predict, search, ask, browse].forEach((mutation) => mutation.reset());
  };
  const flowSwitch = <FlowSwitch value={flow} onChange={changeFlow} />;

  const openChapter = (event: FormEvent) => {
    event.preventDefault();
    browse.mutate();
  };

  return (
    <div className="space-y-6">
      <PageHeader title="HS codes" description="Find the right code for a product, then see its official import or export policy" />

      <Tabs value={mode} onValueChange={(value) => setParams({ mode: value }, { replace: true })}>
        <TabsList className="grid h-auto w-full grid-cols-4 rounded-xl sm:inline-grid sm:w-auto">
          {MODES.map((m) => (
            <TabsTrigger key={m.value} value={m.value} className="flex-col gap-1 rounded-lg px-2 py-2 text-xs font-semibold data-[state=active]:bg-card dark:data-[state=active]:bg-input sm:flex-row sm:gap-2 sm:px-4 sm:text-sm">
              <m.icon className="size-4" />
              {m.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="predict" className="mt-5 space-y-5">
          <Composer label="Product description" placeholder="Describe the product: what it is, what it is made of and what it is used for" value={description} onChange={setDescription} onSubmit={() => predict.mutate(description)} pending={predict.isPending} submitLabel="Find HS codes">
            {flowSwitch}
          </Composer>
          {predict.isPending && <Waiting message="Comparing your product with the official schedule" />}
          {predict.isError && <ErrorNote error={predict.error} onRetry={() => predict.mutate(predict.variables)} />}
          {predict.data && !predict.isPending && (
            predict.data.predictions.length > 0 ? (
              <ol className="space-y-3">
                {predict.data.predictions.slice(0, 5).map((prediction, index) => (
                  <Prediction
                    key={`${predict.submittedAt}-${prediction.hs_code}`}
                    prediction={prediction}
                    rank={index + 1}
                    reason={index === 0 ? predict.data.explanation : null}
                    product={predict.variables}
                    flow={flow}
                  />
                ))}
              </ol>
            ) : (
              <EmptyState icon={SearchX} title="No close match" description="Add the material, the use or the type of product, then try again." />
            )
          )}
        </TabsContent>

        <TabsContent value="search" className="mt-5 space-y-5">
          <Composer label="Search the schedule" placeholder="Search by product word or code, e.g. lithium battery or 8507" value={query} onChange={setQuery} onSubmit={() => search.mutate()} pending={search.isPending} submitLabel="Search" minLength={2}>
            {flowSwitch}
          </Composer>
          {search.isPending && <Waiting message="Searching the schedule" />}
          {search.isError && <ErrorNote error={search.error} onRetry={() => search.mutate()} />}
          {search.data && !search.isPending && (
            <>
              {search.data.ai_summary && <AiOverview title="AI summary">{search.data.ai_summary}</AiOverview>}
              {search.data.results.length > 0 ? (
                <section>
                  <h2 className="mb-3 text-sm font-semibold">{search.data.results.length} {search.data.results.length === 1 ? "code" : "codes"} found</h2>
                  <ul className="surface divide-y divide-border">
                    {search.data.results.map((result) => (
                      <li key={result.hs_code} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                          <HsCode code={result.hs_code} copy />
                          <p className="text-sm text-muted-foreground">{result.description}</p>
                        </div>
                        {result.hs_code.length === 8 && <PolicyBadge policy={result.policy} conditions={result.policy_conditions} />}
                      </li>
                    ))}
                  </ul>
                </section>
              ) : (
                !search.data.ai_summary && <EmptyState icon={SearchX} title="No codes found" description="Try a more general word, or the first four digits of a code." />
              )}
            </>
          )}
        </TabsContent>

        <TabsContent value="ask" className="mt-5 space-y-5">
          <Composer label="Question about an HS code" placeholder="e.g. What is the import policy for 71069221?" value={question} onChange={setQuestion} onSubmit={() => ask.mutate()} pending={ask.isPending} submitLabel="Ask">
            {flowSwitch}
          </Composer>
          {ask.isPending && <Waiting message="Checking the official schedule and notices" />}
          {ask.isError && <ErrorNote error={ask.error} onRetry={() => ask.mutate()} />}
          {ask.data && !ask.isPending && (
            <div>
              <AiAnswer {...ask.data} />
              <NextSteps questions={ask.data.next_questions} policies={ask.data.policies} flow={flow} />
            </div>
          )}
        </TabsContent>

        <TabsContent value="chapter" className="mt-5 space-y-5">
          <form onSubmit={openChapter} className="surface flex flex-wrap items-end gap-3 p-4">
            <label className="space-y-1.5 text-sm font-semibold">
              <span className="block">Chapter (1 to 98)</span>
              <Input type="number" inputMode="numeric" required min={1} max={98} value={chapter} onChange={(event) => setChapter(event.target.value)} className="w-28 font-mono" />
            </label>
            <div className="flex h-10 items-center">{flowSwitch}</div>
            <Button type="submit" disabled={browse.isPending}>Open chapter</Button>
          </form>
          {browse.isPending && <Waiting message="Opening the chapter" />}
          {browse.isError && <ErrorNote error={browse.error} onRetry={() => browse.mutate()} />}
          {browse.data && !browse.isPending && (
            browse.data.codes.length > 0 ? (
              <>
                <AiOverview title={`Chapter ${browse.data.chapter} in short`}>{browse.data.overview ?? "The AI overview is not available right now."}</AiOverview>
                <section>
                  <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold"><ListTree className="size-4 text-primary" />Headings in this chapter</h2>
                  <ul className="surface divide-y divide-border">
                    {browse.data.codes.map((code) => (
                      <li key={code.hs_code} className={cn("flex gap-4 px-4 py-3 text-sm", code.hs_code.length === 2 ? "font-semibold" : "pl-7")}>
                        <HsCode code={code.hs_code} className="w-12 shrink-0 items-start" />
                        <span className={cn("min-w-0", code.hs_code.length > 2 && "text-muted-foreground")}>{code.description}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              </>
            ) : (
              <EmptyState icon={SearchX} title="No codes in this chapter" description="Chapter 77 is reserved and has no goods. Try another number." />
            )
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
