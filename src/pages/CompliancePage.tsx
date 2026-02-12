import { useState } from "react";
import { motion } from "framer-motion";
import {
  Shield,
  Upload,
  ChevronDown,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileText,
  Lock,
  Eye,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { UnderDevelopmentBadge } from "@/components/UnderDevelopmentBadge";
import type { Verdict, PrivacyMode, ChecklistItem, Citation } from "@/types/analysis";

const mockChecklist: ChecklistItem[] = [
  { item: "Import Policy Compliance", status: "pass" },
  { item: "BIS Certification Required", status: "fail" },
  { item: "Anti-Dumping Duty Check", status: "pass" },
  { item: "Quality Control Order", status: "pending" },
  { item: "FEMA Compliance", status: "pass" },
];

const mockCitations: Citation[] = [
  {
    circular_id: "DGFT-2026-04",
    title: "Solar Equipment Import Notification",
    snippet: "All solar inverters above 5kW require BIS certification as per revised standards...",
    pdf_url: "#",
  },
  {
    circular_id: "CBIC-2026-11",
    title: "Customs Duty Revision on Solar Components",
    snippet: "Basic customs duty on solar inverters revised to 40% w.e.f. 01-04-2026...",
    pdf_url: "#",
  },
];

const countries = [
  { code: "CN", name: "China" },
  { code: "US", name: "United States" },
  { code: "DE", name: "Germany" },
  { code: "JP", name: "Japan" },
  { code: "KR", name: "South Korea" },
  { code: "TW", name: "Taiwan" },
  { code: "VN", name: "Vietnam" },
];

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.05 } },
};
const item = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0 },
};

export default function CompliancePage() {
  const [privacyMode, setPrivacyMode] = useState<PrivacyMode>("public");
  const [showResults, setShowResults] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setShowResults(true);
    }, 2000);
  };

  const verdictConfig: Record<Verdict, { color: string; icon: typeof CheckCircle2; label: string }> = {
    CLEAR: { color: "verdict-clear", icon: CheckCircle2, label: "Cleared" },
    HOLD: { color: "verdict-hold", icon: AlertTriangle, label: "On Hold" },
    REJECT: { color: "verdict-reject", icon: XCircle, label: "Rejected" },
  };

  const verdict: Verdict = "HOLD";
  const vc = verdictConfig[verdict];

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item}>
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold text-foreground">Compliance Analysis</h2>
          <UnderDevelopmentBadge />
        </div>
        <p className="text-muted-foreground text-sm mt-1">AI-powered trade compliance assessment</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left — Input Form */}
        <motion.div variants={item} className="glass-card p-6 space-y-5">
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">Product Name</label>
              <Input placeholder="e.g. Solar Inverter" className="bg-[hsl(var(--glass))] border-[hsl(var(--glass-border))] rounded-xl" />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">Product Description</label>
              <Textarea
                placeholder="Describe the product, its use case, specifications..."
                className="bg-[hsl(var(--glass))] border-[hsl(var(--glass-border))] rounded-xl min-h-[100px]"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">HS Code (Optional)</label>
                <Input placeholder="e.g. 85044030" className="bg-[hsl(var(--glass))] border-[hsl(var(--glass-border))] rounded-xl" />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">Country of Origin</label>
                <div className="relative">
                  <select className="w-full h-10 rounded-xl bg-[hsl(var(--glass))] border border-[hsl(var(--glass-border))] px-3 text-sm text-foreground appearance-none">
                    <option value="">Select country</option>
                    {countries.map((c) => (
                      <option key={c.code} value={c.code}>{c.name}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Upload Zone */}
            <div className="border-2 border-dashed border-[hsl(var(--glass-border))] rounded-2xl p-8 text-center hover:border-primary/30 transition-colors cursor-pointer">
              <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">Drop PDF or click to upload</p>
              <p className="text-xs text-muted-foreground mt-1">Supporting documents for analysis</p>
            </div>

            {/* Privacy Toggle */}
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">Privacy Mode</label>
              <div className="flex gap-2">
                {[
                  { mode: "public" as PrivacyMode, icon: Eye, label: "Public Index" },
                  { mode: "private_keep" as PrivacyMode, icon: Lock, label: "Private (Keep)" },
                  { mode: "private_discard" as PrivacyMode, icon: Trash2, label: "Private (Discard)" },
                ].map((opt) => (
                  <button
                    key={opt.mode}
                    onClick={() => setPrivacyMode(opt.mode)}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-medium transition-all border ${
                      privacyMode === opt.mode
                        ? opt.mode === "private_keep"
                          ? "border-success/40 bg-success/10 text-success glow-success"
                          : opt.mode === "private_discard"
                          ? "border-warning/40 bg-warning/10 text-warning glow-warning"
                          : "border-primary/40 bg-primary/10 text-primary glow-primary"
                        : "border-[hsl(var(--glass-border))] text-muted-foreground hover:bg-[hsl(var(--glass-hover))]"
                    }`}
                  >
                    <opt.icon className="w-3.5 h-3.5" />
                    {opt.label}
                  </button>
                ))}
              </div>
              {privacyMode === "private_discard" && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="text-xs text-warning mt-2 flex items-center gap-1.5"
                >
                  <AlertTriangle className="w-3 h-3" />
                  This document will be permanently deleted after session ends.
                </motion.p>
              )}
            </div>
          </div>

          <Button
            onClick={handleAnalyze}
            disabled={loading}
            className="w-full rounded-xl h-11 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold glow-primary"
          >
            {loading ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full"
              />
            ) : (
              <>
                <Shield className="w-4 h-4 mr-2" />
                Run Compliance Analysis
              </>
            )}
          </Button>
        </motion.div>

        {/* Right — Results */}
        <motion.div variants={item} className="space-y-4">
          {!showResults ? (
            <div className="glass-card p-12 flex flex-col items-center justify-center text-center min-h-[500px]">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                <Shield className="w-8 h-8 text-primary/40" />
              </div>
              <p className="text-muted-foreground text-sm">Submit a product for compliance analysis</p>
              <p className="text-muted-foreground/60 text-xs mt-1">Results will appear here</p>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-4"
            >
              {/* Verdict Card */}
              <div className={`glass-card p-6 ${(verdict as string) === "CLEAR" ? "glow-success" : (verdict as string) === "HOLD" ? "glow-warning" : "glow-danger"}`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <vc.icon className={`w-6 h-6 ${vc.color}`} />
                    <div>
                      <h3 className={`text-lg font-bold ${vc.color}`}>{vc.label}</h3>
                      <p className="text-xs text-muted-foreground">Analysis ID: an_98234</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">Confidence</p>
                    <p className="text-2xl font-bold text-foreground">92%</p>
                  </div>
                </div>
                <div className="flex gap-6">
                  <div className="flex-1">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-muted-foreground">Risk Score</span>
                      <span className="text-foreground font-medium">18%</span>
                    </div>
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: "18%" }}
                        transition={{ duration: 1, delay: 0.3 }}
                        className="h-full bg-warning rounded-full"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Checklist */}
              <div className="glass-card p-5">
                <h4 className="text-sm font-semibold text-foreground mb-3">Compliance Checklist</h4>
                <div className="space-y-2">
                  {mockChecklist.map((c, i) => (
                    <motion.div
                      key={c.item}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 * i }}
                      className="flex items-center justify-between py-2 px-3 rounded-lg bg-[hsl(var(--glass))]"
                    >
                      <span className="text-sm text-foreground">{c.item}</span>
                      <Badge
                        variant="outline"
                        className={`text-[10px] ${
                          c.status === "pass"
                            ? "border-success/30 text-success bg-success/10"
                            : c.status === "fail"
                            ? "border-destructive/30 text-destructive bg-destructive/10"
                            : "border-warning/30 text-warning bg-warning/10"
                        }`}
                      >
                        {c.status.toUpperCase()}
                      </Badge>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Citations */}
              <div className="glass-card p-5">
                <h4 className="text-sm font-semibold text-foreground mb-3">Regulatory Citations</h4>
                <div className="space-y-3">
                  {mockCitations.map((c) => (
                    <div key={c.circular_id} className="p-3 rounded-xl bg-[hsl(var(--glass))] border border-[hsl(var(--glass-border))]">
                      <div className="flex items-start gap-2">
                        <FileText className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-mono text-primary">{c.circular_id}</span>
                            <span className="text-xs text-foreground font-medium">{c.title}</span>
                          </div>
                          <p className="text-xs text-muted-foreground leading-relaxed">{c.snippet}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}
