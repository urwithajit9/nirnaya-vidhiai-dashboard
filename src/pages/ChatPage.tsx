import { useState } from "react";
import { motion } from "framer-motion";
import { Send, FileText, Globe, User, Layers, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ContextFilter } from "@/types/system";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  citations?: Array<{ circular_id: string; title: string; snippet: string }>;
}

const mockMessages: ChatMessage[] = [
  { role: "user", content: "Is lithium battery import allowed from China?" },
  {
    role: "assistant",
    content: "Import of lithium-ion batteries (HS 8507.60) from China is **allowed** but subject to specific conditions:\n\n1. **BIS Certification** is mandatory under Quality Control Order 2024\n2. **Basic Customs Duty** of 10% applies\n3. **Anti-dumping duty** investigations are ongoing for certain capacities\n4. All imports must comply with **DGFT restrictions** under ITC(HS) Chapter 85",
    citations: [
      { circular_id: "DGFT-2025-47", title: "ITC(HS) Schedule I - Chapter 85", snippet: "Lithium-ion batteries classified under 8507.60 are subject to..." },
      { circular_id: "BIS-QCO-2024", title: "Quality Control Order for Li-ion Cells", snippet: "All lithium-ion cells and battery packs shall conform to IS 16046..." },
    ],
  },
];

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } };

export default function ChatPage() {
  const [contextFilter, setContextFilter] = useState<ContextFilter>("all");
  const [showSources, setShowSources] = useState(true);
  const [input, setInput] = useState("");

  const filters: Array<{ value: ContextFilter; label: string; icon: typeof Globe }> = [
    { value: "global", label: "Global", icon: Globe },
    { value: "user", label: "My Docs", icon: User },
    { value: "all", label: "Both", icon: Layers },
  ];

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
          {mockMessages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * i }}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div className={`max-w-[80%] rounded-2xl p-4 ${
                msg.role === "user"
                  ? "bg-primary/15 border border-primary/20 text-foreground"
                  : "glass-card text-foreground"
              }`}>
                <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                {msg.citations && (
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
        </div>

        {/* Input */}
        <motion.div variants={item} className="glass-card p-3 flex gap-3">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about trade policies, duties, regulations..."
            className="bg-transparent border-0 focus-visible:ring-0 text-sm"
          />
          <Button className="rounded-xl bg-primary hover:bg-primary/90 px-4 shrink-0 glow-primary">
            <Send className="w-4 h-4" />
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
          <div className="space-y-3">
            {mockMessages[1]?.citations?.map((c) => (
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
        </motion.div>
      )}
    </motion.div>
  );
}
