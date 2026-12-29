import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Search,
  ChevronDown,
  TrendingUp,
  AlertTriangle,
  Ban,
  FileSearch,
  MessageSquare,
  BookOpen,
} from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { AiText } from "@/components/AiText";
import { SourceList } from "@/components/SourceList";
import { useApiHeaders } from "@/lib/api";
import type {
  HSAnalyzeResponse,
  HSAskResponse,
  HSChapterResponse,
  HSPredictResponse,
  HSSearchResponse,
  ScheduleType,
} from "@/types/hs";

type Mode = "predict" | "search" | "ask" | "chapter";

const FLOW_OPTIONS = [
  { value: "import", label: "Import" },
  { value: "export", label: "Export" },
];

function PolicyBadge({ policy }: { policy: string | null }) {
  // An unknown policy must never look like "Free".
  const styles: Record<string, { color: string; icon: typeof TrendingUp }> = {
    free: { color: "text-success border-success/30 bg-success/10", icon: TrendingUp },
    prohibited: { color: "text-destructive border-destructive/30 bg-destructive/10", icon: Ban },
  };
  const { color, icon: Icon } = styles[policy?.toLowerCase() ?? ""] ?? {
    color: "text-warning border-warning/30 bg-warning/10",
    icon: AlertTriangle,
  };
  return (
    <Badge variant="outline" className={`mt-2 ${color}`}>
      <Icon className="w-3 h-3 mr-1" />
      {policy ?? "Policy not recorded"}
    </Badge>
  );
}

export default function HSExplorerPage() {
  const { apiGet, apiPost } = useApiHeaders();

  const [mode, setMode] = useState<Mode>("predict");

  const [description, setDescription] = useState("");
  const [flow, setFlow] = useState<ScheduleType>("import");

  const [query, setQuery] = useState("");
  const [question, setQuestion] = useState("");
  const [chapter, setChapter] = useState(85);

  const [expanded, setExpanded] = useState<string | null>(null);
  const [analysisMap, setAnalysisMap] = useState<Record<string, HSAnalyzeResponse>>({});

  useEffect(() => {
    setExpanded(null);
    setAnalysisMap({});
  }, [mode]);

  /* ===================== PREDICT ===================== */

  const predictMutation = useMutation({
    mutationFn: () =>
      apiPost<HSPredictResponse>("/hs/predict/", { description, schedule_type: flow }),
    onSuccess: () => {
      setExpanded(null);
      setAnalysisMap({});
    },
  });

  /* ===================== SEARCH ===================== */

  const searchMutation = useMutation({
    mutationFn: () =>
      apiPost<HSSearchResponse>("/hs/search/", { query, schedule_type: flow }),
  });

  /* ===================== ASK ===================== */

  const askMutation = useMutation({
    mutationFn: () =>
      apiPost<HSAskResponse>("/hs/ask/", { question, schedule_type: flow }),
  });

  /* ===================== ANALYZE ===================== */

  const analyzeMutation = useMutation({
    mutationFn: (hs_code: string) =>
      apiPost<HSAnalyzeResponse>("/hs/analyze/", { hs_code, schedule_type: flow }),
    onSuccess: (data, hs_code) => {
      setAnalysisMap((prev) => ({
        ...prev,
        [hs_code]: data,
      }));
    },
  });

  /* ===================== CHAPTER ===================== */

  const chapterMutation = useMutation({
    mutationFn: () => apiGet<HSChapterResponse>(`/hs/chapter/${chapter}/?schedule_type=${flow}`),
  });

  /* ===================== SAFE DATA ===================== */

  const predictions = predictMutation.data?.predictions ?? [];

  // Results belong to one schedule, so clear them when the direction changes.
  const changeFlow = (value: string) => {
    setFlow(value as ScheduleType);
    [predictMutation, searchMutation, askMutation, analyzeMutation, chapterMutation].forEach((m) => m.reset());
    setAnalysisMap({});
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <h2 className="text-2xl font-bold">HS Code Explorer</h2>

      {/* MODE SWITCH */}
      <div className="flex gap-2 flex-wrap">
        <ModeButton
          icon={Search}
          active={mode === "predict"}
          onClick={() => setMode("predict")}
        >
          Predict
        </ModeButton>
        <ModeButton
          icon={FileSearch}
          active={mode === "search"}
          onClick={() => setMode("search")}
        >
          Search
        </ModeButton>
        <ModeButton
          icon={MessageSquare}
          active={mode === "ask"}
          onClick={() => setMode("ask")}
        >
          Ask
        </ModeButton>
        <ModeButton
          icon={BookOpen}
          active={mode === "chapter"}
          onClick={() => setMode("chapter")}
        >
          Chapter
        </ModeButton>
      </div>

      {/* ===================== PREDICT ===================== */}

      {mode === "predict" && (
        <div className="glass-card p-6 space-y-4">
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the product..."
            rows={4}
          />

          <SelectBox
            label="Trade direction"
            value={flow}
            onChange={changeFlow}
            options={FLOW_OPTIONS}
          />

          <Button
            onClick={() => predictMutation.mutate()}
            className="w-full"
            disabled={description.length < 3 || predictMutation.isPending}
          >
            {predictMutation.isPending ? "Predicting..." : "Predict HS Code"}
          </Button>

          {predictMutation.isPending && (
            <LoadingMessage message="Analyzing your product description..." />
          )}
          {predictMutation.error && (
            <ErrorBlock message={(predictMutation.error as Error).message} />
          )}

          {predictions.slice(0, 5).map((pred, idx) => {
            const analysis = analysisMap[pred.hs_code];
            const isOpen = expanded === pred.hs_code;

            return (
              <div key={pred.hs_code} className="glass-card mt-3">
                <button
                  onClick={() => setExpanded(isOpen ? null : pred.hs_code)}
                  className="w-full p-4 flex justify-between items-start hover:bg-muted/50 transition-colors"
                >
                  <div className="text-left">
                    <div className="font-mono font-bold text-primary">
                      #{idx + 1} {pred.hs_code}
                    </div>
                    <p className="text-sm mt-1">{pred.path}</p>
                    <PolicyBadge policy={pred.policy} />
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <div className="text-xs text-muted-foreground whitespace-nowrap">
                      Similarity {pred.score.toFixed(2)}
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </div>
                </button>

                {isOpen && (
                  <div className="p-4 border-t space-y-3">
                    {pred.policy_conditions && (
                      <div className="glass-card p-3 bg-muted/30">
                        <h5 className="text-xs font-semibold text-muted-foreground mb-2">
                          Policy conditions
                        </h5>
                        <p className="text-sm">{pred.policy_conditions}</p>
                      </div>
                    )}

                    {idx === 0 && predictMutation.data?.explanation && (
                      <div className="glass-card p-3 bg-muted/30">
                        <h5 className="text-xs font-semibold text-muted-foreground mb-2">
                          Why this code?
                        </h5>
                        <AiText>{predictMutation.data.explanation}</AiText>
                      </div>
                    )}

                    <Button variant="outline" size="sm" asChild className="mr-2">
                      <Link to={`/compliance?${new URLSearchParams({ code: pred.hs_code, flow, product: description })}`}>
                        Compliance report
                      </Link>
                    </Button>

                    {/* Deep Analysis Button */}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => analyzeMutation.mutate(pred.hs_code)}
                      disabled={analyzeMutation.isPending}
                    >
                      {analyzeMutation.isPending
                        ? "Analyzing..."
                        : analysis
                          ? "Refresh AI Analysis"
                          : "Deep AI Analysis"}
                    </Button>

                    {analyzeMutation.error && (
                      <ErrorBlock message={(analyzeMutation.error as Error).message} />
                    )}

                    {/* Loading state for analysis */}
                    {analyzeMutation.isPending &&
                      !analysis && (
                        <div className="glass-card p-4 bg-muted/30 flex items-center gap-3">
                          <div className="w-5 h-5 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
                          <span className="text-sm text-muted-foreground">
                            Generating deep analysis...
                          </span>
                        </div>
                      )}

                    {/* Analysis Result (Cached) */}
                    {analysis && (
                      <div className="glass-card p-4 bg-primary/5">
                        <h5 className="text-xs font-semibold text-primary mb-2">
                          AI Analysis
                        </h5>
                        <AiText>{analysis.ai_explanation}</AiText>
                        {analysis.sources.length > 0 && (
                          <div className="mt-4">
                            <SourceList sources={analysis.sources} />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {predictMutation.isSuccess &&
            predictions.length === 0 && (
              <div className="text-center text-muted-foreground py-8">
                No predictions found. Try a different description.
              </div>
            )}
        </div>
      )}

      {/* ===================== SEARCH ===================== */}

      {mode === "search" && (
        <SectionCard>
          <Textarea
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search HS codes..."
            rows={3}
          />

          <SelectBox
            label="Trade direction"
            value={flow}
            onChange={changeFlow}
            options={FLOW_OPTIONS}
          />

          <Button
            onClick={() => searchMutation.mutate()}
            disabled={searchMutation.isPending || query.length < 2}
          >
            {searchMutation.isPending ? "Searching..." : "Search"}
          </Button>

          {searchMutation.isPending && (
            <LoadingMessage message="Searching HS code database..." />
          )}

          {searchMutation.error && (
            <ErrorBlock message={(searchMutation.error as Error).message} />
          )}

          {searchMutation.data && (
            <div className="space-y-4">
              {/* AI Summary */}
              {searchMutation.data.ai_summary && (
                <div className="glass-card p-4 bg-primary/5">
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" />
                    AI Summary
                  </h4>
                  <AiText>{searchMutation.data.ai_summary}</AiText>
                </div>
              )}

              {/* Search Results */}
              {searchMutation.data.results &&
              searchMutation.data.results.length > 0 ? (
                <div className="space-y-3">
                  <h4 className="font-semibold text-sm text-muted-foreground">
                    Found {searchMutation.data.results.length} result(s)
                  </h4>
                  {searchMutation.data.results.map((r) => (
                    <div key={r.hs_code} className="glass-card p-4">
                      <div className="font-mono font-bold">{r.hs_code}</div>
                      <p className="text-sm">{r.description}</p>
                      {r.hs_code.length === 8 && <PolicyBadge policy={r.policy} />}
                    </div>
                  ))}
                </div>
              ) : (
                !searchMutation.data.ai_summary && (
                  <div className="text-center text-muted-foreground py-8">
                    No specific HS codes found. Try refining your search.
                  </div>
                )
              )}
            </div>
          )}
        </SectionCard>
      )}

      {/* ===================== ASK ===================== */}

      {mode === "ask" && (
        <SectionCard>
          <Textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask about policy..."
            rows={3}
          />
          <SelectBox
            label="Trade direction"
            value={flow}
            onChange={changeFlow}
            options={FLOW_OPTIONS}
          />

          <Button
            onClick={() => askMutation.mutate()}
            disabled={askMutation.isPending || question.length < 3}
          >
            {askMutation.isPending ? "Asking AI..." : "Ask AI"}
          </Button>

          {askMutation.isPending && (
            <LoadingMessage message="AI is analyzing policy documents..." />
          )}

          {askMutation.error && (
            <ErrorBlock message={(askMutation.error as Error).message} />
          )}

          {askMutation.data?.answer && (
            <div className="space-y-4">
              <div className="glass-card p-4">
                <h4 className="font-semibold mb-2">Answer</h4>
                <AiText>{askMutation.data.answer}</AiText>
              </div>

              {askMutation.data.sources &&
                askMutation.data.sources.length > 0 && (
                  <div className="glass-card p-4">
                    <h4 className="font-semibold mb-3 text-sm">Sources</h4>
                    <SourceList sources={askMutation.data.sources} />
                  </div>
                )}
            </div>
          )}
        </SectionCard>
      )}

      {/* ===================== CHAPTER ===================== */}

      {mode === "chapter" && (
        <SectionCard>
          <div className="space-y-2">
            <label className="text-sm font-medium">Chapter Number (1-99)</label>
            <input
              type="number"
              value={chapter}
              onChange={(e) => setChapter(Number(e.target.value))}
              className="w-full h-10 rounded-xl border bg-background px-3 focus:outline-none focus:ring-2 focus:ring-primary"
              min={1}
              max={99}
              placeholder="Enter chapter number..."
            />
          </div>
          <SelectBox
            label="Trade direction"
            value={flow}
            onChange={changeFlow}
            options={FLOW_OPTIONS}
          />

          <Button
            onClick={() => chapterMutation.mutate()}
            disabled={chapterMutation.isPending || chapter < 1 || chapter > 99}
          >
            {chapterMutation.isPending ? "Loading..." : "Load Chapter"}
          </Button>

          {chapterMutation.isPending && (
            <LoadingMessage message={`Loading Chapter ${chapter} details...`} />
          )}

          {chapterMutation.error && (
            <ErrorBlock message={(chapterMutation.error as Error).message} />
          )}

          {chapterMutation.data && (
            <>
              <div className="glass-card p-4">
                <h4 className="font-semibold">Overview</h4>
                <AiText>
                  {chapterMutation.data.overview ??
                    "The AI overview is not available right now."}
                </AiText>
              </div>

              {chapterMutation.data.codes &&
              chapterMutation.data.codes.length > 0 ? (
                <div className="space-y-3">
                  <h4 className="font-semibold text-sm text-muted-foreground">
                    {chapterMutation.data.codes.length} HS Code(s) in this
                    chapter
                  </h4>
                  {chapterMutation.data.codes.map((c) => (
                    <div key={c.hs_code} className="glass-card p-3">
                      <div className="font-mono font-bold">{c.hs_code}</div>
                      <p className="text-sm">{c.description}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  No codes found for this chapter.
                </div>
              )}
            </>
          )}
        </SectionCard>
      )}
    </motion.div>
  );
}

/* ================= UI HELPERS ================= */

function ModeButton({ children, active, icon: Icon, ...props }: any) {
  return (
    <Button variant={active ? "default" : "outline"} {...props}>
      <Icon className="w-4 h-4 mr-2" />
      {children}
    </Button>
  );
}

function SelectBox({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="relative">
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-10 rounded-xl border bg-background px-3 pr-10 appearance-none focus:outline-none focus:ring-2 focus:ring-primary"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none text-muted-foreground" />
    </div>
  );
}

function LoadingMessage({ message }: { message: string }) {
  const [showExtended, setShowExtended] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowExtended(true), 5000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="glass-card p-6 flex flex-col items-center justify-center space-y-4">
      <div className="relative">
        <div className="w-12 h-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
      </div>
      <div className="text-center space-y-2">
        <p className="font-medium">{message}</p>
        <p className="text-sm text-muted-foreground">
          This may take a few moments...
        </p>
        {showExtended && (
          <p className="text-xs text-muted-foreground animate-pulse">
            Still processing... AI analysis takes time for accuracy.
          </p>
        )}
      </div>
    </div>
  );
}

function ErrorBlock({ message }: { message: string }) {
  return <div className="text-sm text-destructive">{message}</div>;
}

function SectionCard({ children }: { children: React.ReactNode }) {
  return <div className="glass-card p-6 space-y-4">{children}</div>;
}
