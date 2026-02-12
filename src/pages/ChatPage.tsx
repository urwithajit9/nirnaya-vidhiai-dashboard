import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Send, FileText, Globe, User, Layers, ExternalLink, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useApiHeaders } from "@/lib/api";
import type { ContextFilter } from "@/types/system";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  citations?: Array<{ circular_id: string; title: string; snippet: string }>;
}

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } };

export default function ChatPage() {
  const [contextFilter, setContextFilter] = useState<ContextFilter>("all");
  const [showSources, setShowSources] = useState(true);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { apiPost } = useApiHeaders();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const filters: Array<{ value: ContextFilter; label: string; icon: typeof Globe }> = [
    { value: "global", label: "Global", icon: Globe },
    { value: "user", label: "My Docs", icon: User },
    { value: "all", label: "Both", icon: Layers },
  ];

  const handleSend = async () => {
    const query = input.trim();
    if (!query || loading) return;

    setInput("");
    setError(null);
    setMessages((prev) => [...prev, { role: "user", content: query }]);
    setLoading(true);

    try {
      const res = await apiPost<{
        answer: string;
        citations?: Array<{ circular_id: string; title: string; snippet: string }>;
      }>("/ask", {
        question: query,
        context_filter: contextFilter,
      });

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: res.answer, citations: res.citations },
      ]);
    } catch (err: any) {
      setError(err.message || "Failed to get response. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const lastAssistantWithCitations = [...messages].reverse().find((m) => m.role === "assistant" && m.citations?.length);

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="flex gap-6 h-[calc(100vh-8rem)]">
      {/* Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <motion.div variants={item} className="mb-4">
          <h2 className="text-2xl font-bold text-foreground">RAG Chat</h2>
          <p className="text-muted-foreground text-sm mt-1">Multi-context trade intelligence search</p>
        </motion.div>

        {/* Context Filter */}
        <motion.div variants={item} className="flex gap-2 mb-4">
          {filters.map((f) => (
            <button
              key={f.value}
              onClick={() => setContextFilter(f.value)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition-all border ${
                contextFilter === f.value
                  ? "border-primary/40 bg-primary/10 text-primary"
                  : "border-[hsl(var(--glass-border))] text-muted-foreground hover:bg-[hsl(var(--glass-hover))]"
              }`}
            >
              <f.icon className="w-3.5 h-3.5" />
              {f.label}
            </button>
          ))}
        </motion.div>

        {/* Messages */}
        <div className="flex-1 overflow-auto space-y-4 mb-4">
          {messages.length === 0 && !loading && (
            <div className="flex-1 flex items-center justify-center h-full">
              <div className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Send className="w-8 h-8 text-primary/30" />
                </div>
                <p className="text-muted-foreground text-sm">Ask a question about trade policies, duties, or regulations</p>
              </div>
            </div>
          )}
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div className={`max-w-[80%] rounded-2xl p-4 ${
                msg.role === "user"
                  ? "bg-primary/15 border border-primary/20 text-foreground"
                  : "glass-card text-foreground"
              }`}>
                <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                {msg.citations && msg.citations.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-[hsl(var(--glass-border))] space-y-2">
                    {msg.citations.map((c) => (
                      <div key={c.circular_id} className="flex items-start gap-2 text-xs">
                        <FileText className="w-3 h-3 text-primary mt-0.5 shrink-0" />
                        <span className="text-muted-foreground">
                          <span className="font-mono text-primary">{c.circular_id}</span> — {c.title}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="glass-card rounded-2xl p-4 flex items-center gap-2">
                <Loader2 className="w-4 h-4 text-primary animate-spin" />
                <span className="text-sm text-muted-foreground">Thinking…</span>
              </div>
            </div>
          )}
          {error && (
            <div className="flex justify-start">
              <div className="rounded-2xl p-4 bg-destructive/10 border border-destructive/20 flex items-center gap-2 max-w-[80%]">
                <AlertCircle className="w-4 h-4 text-destructive shrink-0" />
                <span className="text-sm text-destructive">{error}</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <motion.div variants={item} className="glass-card p-3 flex gap-3">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
            placeholder="Ask about trade policies, duties, regulations..."
            className="bg-transparent border-0 focus-visible:ring-0 text-sm"
            disabled={loading}
          />
          <Button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="rounded-xl bg-primary hover:bg-primary/90 px-4 shrink-0 glow-primary"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </Button>
        </motion.div>
      </div>

      {/* Source Drawer */}
      {showSources && (
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-80 glass-card p-4 overflow-auto shrink-0 hidden xl:block"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-foreground">Sources</h3>
            <button onClick={() => setShowSources(false)} className="text-xs text-muted-foreground hover:text-foreground">Hide</button>
          </div>
          {lastAssistantWithCitations ? (
            <div className="space-y-3">
              {lastAssistantWithCitations.citations!.map((c) => (
                <div key={c.circular_id} className="p-3 rounded-xl bg-[hsl(var(--glass))] border border-[hsl(var(--glass-border))]">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono text-primary">{c.circular_id}</span>
                    <ExternalLink className="w-3 h-3 text-muted-foreground" />
                  </div>
                  <p className="text-xs font-medium text-foreground mb-1">{c.title}</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">{c.snippet}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">Sources will appear here after you receive a response with citations.</p>
          )}
        </motion.div>
      )}
    </motion.div>
  );
}
