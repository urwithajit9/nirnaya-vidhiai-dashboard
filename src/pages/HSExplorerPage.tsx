import { useState } from "react";
import { motion } from "framer-motion";
import { Search, ChevronDown, ArrowRight, TrendingUp, AlertTriangle, Ban } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { UnderDevelopmentBadge } from "@/components/UnderDevelopmentBadge";
import type { HSPrediction, PolicyStatus } from "@/types/hs";

const mockPredictions: HSPrediction[] = [
  { hs_code: "85076000", description: "Lithium-ion accumulators", confidence: 0.94, duties: { bcd: 10, igst: 18, sws: 10 }, policy_status: "restricted" },
  { hs_code: "85078000", description: "Other accumulators", confidence: 0.78, duties: { bcd: 15, igst: 18, sws: 10 }, policy_status: "free" },
  { hs_code: "85044090", description: "Static converters, other", confidence: 0.65, duties: { bcd: 20, igst: 18, sws: 10 }, policy_status: "free" },
  { hs_code: "85049090", description: "Parts of transformers", confidence: 0.52, duties: { bcd: 7.5, igst: 18, sws: 10 }, policy_status: "free" },
  { hs_code: "85039000", description: "Parts of electric motors", confidence: 0.41, duties: { bcd: 7.5, igst: 18, sws: 10 }, policy_status: "prohibited" },
];

const policyConfig: Record<PolicyStatus, { color: string; icon: typeof TrendingUp; label: string }> = {
  free: { color: "text-success border-success/30 bg-success/10", icon: TrendingUp, label: "Free" },
  restricted: { color: "text-warning border-warning/30 bg-warning/10", icon: AlertTriangle, label: "Restricted" },
  prohibited: { color: "text-destructive border-destructive/30 bg-destructive/10", icon: Ban, label: "Prohibited" },
};

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } };

export default function HSExplorerPage() {
  const [showResults, setShowResults] = useState(false);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  const handlePredict = () => {
    setLoading(true);
    setTimeout(() => { setLoading(false); setShowResults(true); }, 1500);
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item}>
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold text-foreground">HS Code Explorer</h2>
          <UnderDevelopmentBadge />
        </div>
        <p className="text-muted-foreground text-sm mt-1">AI-powered HS code prediction & duty analysis</p>
      </motion.div>

      {/* Search Section */}
      <motion.div variants={item} className="glass-card p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="text-sm font-medium text-foreground mb-1.5 block">Product Description</label>
            <Textarea
              placeholder="Describe the product in detail for accurate HS code prediction..."
              className="bg-[hsl(var(--glass))] border-[hsl(var(--glass-border))] rounded-xl min-h-[80px]"
            />
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">Country</label>
              <div className="relative">
                <select className="w-full h-10 rounded-xl bg-[hsl(var(--glass))] border border-[hsl(var(--glass-border))] px-3 text-sm text-foreground appearance-none">
                  <option value="CN">China</option>
                  <option value="US">United States</option>
                  <option value="DE">Germany</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              </div>
            </div>
            <Button onClick={handlePredict} disabled={loading} className="w-full rounded-xl h-10 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold glow-primary">
              {loading ? (
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full" />
              ) : (
                <><Search className="w-4 h-4 mr-2" />Predict HS Code</>
              )}
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Results */}
      {showResults && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground">Predicted HS Codes</h3>
            <span className="text-xs text-muted-foreground">Last updated: 09 Feb 2026</span>
          </div>
          {mockPredictions.map((pred, i) => {
            const pc = policyConfig[pred.policy_status];
            const isOpen = expanded === pred.hs_code;
            return (
              <motion.div
                key={pred.hs_code}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 * i }}
                className="glass-card overflow-hidden"
              >
                <button
                  onClick={() => setExpanded(isOpen ? null : pred.hs_code)}
                  className="w-full p-4 flex items-center justify-between text-left hover:bg-[hsl(var(--glass-hover))] transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="font-mono text-lg font-bold text-primary glow-primary px-3 py-1 rounded-lg bg-primary/10 border border-primary/20">
                      {pred.hs_code}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{pred.description}</p>
                      <Badge variant="outline" className={`text-[10px] mt-1 ${pc.color}`}>
                        <pc.icon className="w-3 h-3 mr-1" />{pc.label}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Confidence</p>
                      <p className="text-lg font-bold text-foreground">{Math.round(pred.confidence * 100)}%</p>
                    </div>
                    <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${isOpen ? "rotate-180" : ""}`} />
                  </div>
                </button>
                {isOpen && (
                  <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} className="border-t border-[hsl(var(--glass-border))]">
                    <div className="p-4 grid grid-cols-3 gap-4">
                      <div className="text-center p-3 rounded-xl bg-[hsl(var(--glass))]">
                        <p className="text-xs text-muted-foreground mb-1">BCD</p>
                        <p className="text-xl font-bold text-foreground">{pred.duties.bcd}%</p>
                      </div>
                      <div className="text-center p-3 rounded-xl bg-[hsl(var(--glass))]">
                        <p className="text-xs text-muted-foreground mb-1">IGST</p>
                        <p className="text-xl font-bold text-foreground">{pred.duties.igst}%</p>
                      </div>
                      <div className="text-center p-3 rounded-xl bg-[hsl(var(--glass))]">
                        <p className="text-xs text-muted-foreground mb-1">SWS</p>
                        <p className="text-xl font-bold text-foreground">{pred.duties.sws}%</p>
                      </div>
                    </div>
                    <div className="px-4 pb-4">
                      <Button variant="outline" className="w-full rounded-xl border-primary/30 text-primary hover:bg-primary/10">
                        <ArrowRight className="w-4 h-4 mr-2" />Analyze with this HS Code
                      </Button>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </motion.div>
  );
}
