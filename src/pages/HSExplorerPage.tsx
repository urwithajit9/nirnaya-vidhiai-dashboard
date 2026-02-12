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
import { useAuth } from "@clerk/clerk-react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import type { HSPrediction, PolicyStatus, HSPredictRequest } from "@/types/hs";

const API_BASE = import.meta.env.VITE_API_BASE_URL;

type Mode = "predict" | "search" | "ask" | "chapter";
type TradeFlow = "import" | "export";

const policyConfig: Record<
  PolicyStatus,
  { color: string; icon: typeof TrendingUp; label: string }
> = {
  free: {
    color: "text-success border-success/30 bg-success/10",
    icon: TrendingUp,
    label: "Free",
  },
  restricted: {
    color: "text-warning border-warning/30 bg-warning/10",
    icon: AlertTriangle,
    label: "Restricted",
  },
  prohibited: {
    color: "text-destructive border-destructive/30 bg-destructive/10",
    icon: Ban,
    label: "Prohibited",
  },
};

export default function HSExplorerPage() {
  const { getToken } = useAuth();

  const [mode, setMode] = useState<Mode>("predict");

  const [description, setDescription] = useState("");
  const [flow, setFlow] = useState<TradeFlow>("import");
  const [country, setCountry] = useState("CN");

  const [query, setQuery] = useState("");
  const [chapter, setChapter] = useState(85);

  const [expanded, setExpanded] = useState<string | null>(null);
  const [analysisMap, setAnalysisMap] = useState<Record<string, string>>({});

  useEffect(() => {
    setExpanded(null);
    setAnalysisMap({});
  }, [mode]);

  async function authedFetch(path: string, options: RequestInit = {}) {
    const token = await getToken();
    if (!token) throw new Error("Authentication required");

    const res = await fetch(`${API_BASE}/api/v1/hs/${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      const err = await res.json().catch(() => null);
      throw new Error(err?.detail || "Request failed");
    }

    return res.json();
  }

  /* ===================== PREDICT ===================== */

  const predictMutation = useMutation({
    mutationFn: async () => {
      const payload: HSPredictRequest = {
        description,
        schedule_type: flow,
        country,
      };

      return authedFetch("predict/", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
  });

  /* ===================== SEARCH ===================== */

  const searchMutation = useMutation({
    mutationFn: () =>
      authedFetch("search/", {
        method: "POST",
        body: JSON.stringify({
          query,
          schedule_type: flow,
          country,
        }),
      }),
  });

  /* ===================== ASK ===================== */

  const askMutation = useMutation({
    mutationFn: () =>
      authedFetch("ask/", {
        method: "POST",
        body: JSON.stringify({ question: query }),
      }),
  });

  /* ===================== ANALYZE ===================== */

  const analyzeMutation = useMutation({
    mutationFn: (hs_code: string) =>
      authedFetch("analyze/", {
        method: "POST",
        body: JSON.stringify({ hs_code }),
      }),
    onSuccess: (data, hs_code) => {
      setAnalysisMap((prev) => ({
        ...prev,
        [hs_code]: data.ai_analysis,
      }));
    },
  });

  /* ===================== CHAPTER ===================== */

  const chapterMutation = useMutation({
    mutationFn: () => authedFetch(`chapter/${chapter}/`),
  });

  /* ===================== SAFE DATA ===================== */

  const predictions: HSPrediction[] = Array.isArray(predictMutation.data)
    ? predictMutation.data
    : (predictMutation.data?.predictions ?? []);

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

          <div className="flex gap-4">
            <SelectBox
              value={flow}
              onChange={(v) => setFlow(v as TradeFlow)}
              options={[
                { value: "import", label: "Import" },
                { value: "export", label: "Export" },
              ]}
            />

            <SelectBox
              value={country}
              onChange={(v) => setCountry(v)}
              options={[
                { value: "CN", label: "China" },
                { value: "US", label: "United States" },
                { value: "DE", label: "Germany" },
              ]}
            />
          </div>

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
            const status = pred.policy_status?.toLowerCase() as PolicyStatus;
            const pc = policyConfig[status] ?? policyConfig.free;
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
                    <p className="text-sm mt-1">{pred.description}</p>
                    <Badge variant="outline" className={`mt-2 ${pc.color}`}>
                      <pc.icon className="w-3 h-3 mr-1" />
                      {pc.label}
                    </Badge>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <div className="font-semibold">
                      {Math.round(pred.confidence * 100)}%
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
                    {/* Duties */}
                    <div className="grid grid-cols-3 gap-4">
                      <DutyBox label="BCD" value={pred.duties.bcd} />
                      <DutyBox label="IGST" value={pred.duties.igst} />
                      <DutyBox label="SWS" value={pred.duties.sws} />
                    </div>

                    {/* Explainability */}
                    {pred.explainability && pred.explainability.length > 0 && (
                      <div className="glass-card p-3 bg-muted/30">
                        <h5 className="text-xs font-semibold text-muted-foreground mb-2">
                          Why this code?
                        </h5>
                        <ul className="list-disc list-inside text-sm space-y-1">
                          {pred.explainability.map((item, i) => (
                            <li key={i}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Deep Analysis Button */}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => analyzeMutation.mutate(pred.hs_code)}
                      disabled={analyzeMutation.isPending}
                    >
                      {analyzeMutation.isPending
                        ? "Analyzing..."
                        : analysisMap[pred.hs_code]
                          ? "Refresh AI Analysis"
                          : "Deep AI Analysis"}
                    </Button>

                    {/* Loading state for analysis */}
                    {analyzeMutation.isPending &&
                      !analysisMap[pred.hs_code] && (
                        <div className="glass-card p-4 bg-muted/30 flex items-center gap-3">
                          <div className="w-5 h-5 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
                          <span className="text-sm text-muted-foreground">
                            Generating deep analysis...
                          </span>
                        </div>
                      )}

                    {/* Analysis Result (Cached) */}
                    {analysisMap[pred.hs_code] && (
                      <div className="glass-card p-4 bg-primary/5">
                        <h5 className="text-xs font-semibold text-primary mb-2">
                          AI Analysis
                        </h5>
                        <div className="text-sm whitespace-pre-wrap">
                          {analysisMap[pred.hs_code]}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {predictions.length === 0 &&
            !predictMutation.isPending &&
            description.length >= 5 && (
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

          <div className="flex gap-4">
            <SelectBox
              value={flow}
              onChange={(v) => setFlow(v as TradeFlow)}
              options={[
                { value: "import", label: "Import" },
                { value: "export", label: "Export" },
              ]}
            />

            <SelectBox
              value={country}
              onChange={(v) => setCountry(v)}
              options={[
                { value: "CN", label: "China" },
                { value: "US", label: "United States" },
                { value: "DE", label: "Germany" },
              ]}
            />
          </div>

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
                  <p className="text-sm whitespace-pre-wrap">
                    {searchMutation.data.ai_summary}
                  </p>
                </div>
              )}

              {/* Search Results */}
              {searchMutation.data.results &&
              searchMutation.data.results.length > 0 ? (
                <div className="space-y-3">
                  <h4 className="font-semibold text-sm text-muted-foreground">
                    Found {searchMutation.data.results.length} result(s)
                  </h4>
                  {searchMutation.data.results.map((r: any) => (
                    <div key={r.hs_code} className="glass-card p-4">
                      <div className="font-mono font-bold">{r.hs_code}</div>
                      <p className="text-sm">{r.description}</p>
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
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask about policy..."
            rows={3}
          />
          <Button
            onClick={() => askMutation.mutate()}
            disabled={askMutation.isPending || query.length < 3}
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
              <div className="glass-card p-4 whitespace-pre-wrap text-sm">
                <h4 className="font-semibold mb-2">Answer</h4>
                {askMutation.data.answer}
              </div>

              {askMutation.data.sources &&
                askMutation.data.sources.length > 0 && (
                  <div className="glass-card p-4">
                    <h4 className="font-semibold mb-3 text-sm">Sources</h4>
                    <div className="space-y-3">
                      {askMutation.data.sources.map(
                        (source: any, idx: number) => (
                          <div
                            key={source.id}
                            className="border-l-2 border-primary/30 pl-3 py-1"
                          >
                            <div className="flex items-center gap-2 mb-1">
                              <Badge variant="outline" className="text-xs">
                                Source {idx + 1}
                              </Badge>
                              {source.distance && (
                                <span className="text-xs text-muted-foreground">
                                  Relevance: {(1 - source.distance).toFixed(2)}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground whitespace-pre-wrap">
                              {source.content}
                            </p>
                          </div>
                        ),
                      )}
                    </div>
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
                <p className="text-sm whitespace-pre-wrap">
                  {chapterMutation.data.overview}
                </p>
              </div>

              {chapterMutation.data.codes &&
              chapterMutation.data.codes.length > 0 ? (
                <div className="space-y-3">
                  <h4 className="font-semibold text-sm text-muted-foreground">
                    {chapterMutation.data.codes.length} HS Code(s) in this
                    chapter
                  </h4>
                  {chapterMutation.data.codes.map((c: any) => (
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

function DutyBox({ label, value }: { label: string; value: number }) {
  return (
    <div className="text-center p-3 rounded-xl border">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-lg font-bold">{value}%</p>
    </div>
  );
}

function SelectBox({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (val: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="relative flex-1">
      <select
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

function SkeletonBlock({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="h-20 rounded-xl bg-muted animate-pulse" />
      ))}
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
