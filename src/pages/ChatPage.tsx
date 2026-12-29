import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Send, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useApiHeaders } from "@/lib/api";
import { AiText } from "@/components/AiText";
import { SourceList } from "@/components/SourceList";
import type { AskRequest, AskResponse, Source } from "@/types/system";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
}

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } };

export default function ChatPage() {
  const [showSources, setShowSources] = useState(true);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [useMyDocuments, setUseMyDocuments] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { apiPost } = useApiHeaders();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    const query = input.trim();
    if (!query || loading) return;

    setInput("");
    setError(null);
    setMessages((prev) => [...prev, { role: "user", content: query }]);
    setLoading(true);

    try {
      const res = await apiPost<AskResponse>("/ask", { query, use_my_documents: useMyDocuments } satisfies AskRequest);

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: res.answer, sources: res.sources },
      ]);
    } catch (err) {
      setError((err as Error).message || "Failed to get response. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const latestSources = [...messages].reverse().find((m) => m.sources?.length)?.sources;

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="flex gap-6 h-[calc(100vh-8rem)]">
      {/* Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <motion.div variants={item} className="mb-4">
          <h2 className="text-2xl font-bold text-foreground">RAG Chat</h2>
          <p className="text-muted-foreground text-sm mt-1">Answers from the Foreign Trade Policy, Customs Manual and DGFT notices</p>
        </motion.div>

        {/* Messages */}
        <div className="flex-1 overflow-auto space-y-4 mb-4">
          {messages.length === 0 && !loading && (
            <div className="flex-1 flex items-center justify-center h-full">
              <div className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Send className="w-8 h-8 text-primary/30" />
                </div>
                <p className="text-muted-foreground text-sm">Ask a question about trade policies or regulations</p>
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
                {msg.role === "user" ? (
                  <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                ) : (
                  <AiText>{msg.content}</AiText>
                )}
                {msg.sources && msg.sources.length > 0 && (
                  // The side panel is hidden on smaller screens.
                  <details className="mt-3 pt-3 border-t border-[hsl(var(--glass-border))] xl:hidden">
                    <summary className="text-xs text-primary cursor-pointer mb-2">Sources ({msg.sources.length})</summary>
                    <SourceList sources={msg.sources} />
                  </details>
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

        <label className="flex items-center gap-2 mb-2 text-xs text-muted-foreground cursor-pointer w-fit">
          <Switch checked={useMyDocuments} onCheckedChange={setUseMyDocuments} />
          Use my documents
        </label>

        {/* Input */}
        <motion.div variants={item} className="glass-card p-3 flex gap-3">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
            maxLength={1000}
            placeholder="Ask about trade policies and regulations..."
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
          {latestSources ? (
            <SourceList sources={latestSources} />
          ) : (
            <p className="text-xs text-muted-foreground">Sources will appear here after you receive an answer.</p>
          )}
        </motion.div>
      )}
    </motion.div>
  );
}
