import { motion } from "framer-motion";
import { Clock, Shield, CheckCircle2, AlertTriangle, XCircle, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { UnderDevelopmentBadge } from "@/components/UnderDevelopmentBadge";
import type { HistoryItem, Verdict } from "@/types/analysis";

const mockHistory: HistoryItem[] = [
  { analysis_id: "an_111", product_name: "Solar Panel 450W Mono", verdict: "HOLD", created_at: "2026-02-10T10:23:11Z" },
  { analysis_id: "an_110", product_name: "Lithium-ion Battery Pack 48V", verdict: "CLEAR", created_at: "2026-02-09T15:45:00Z" },
  { analysis_id: "an_109", product_name: "Steel Coils HR Grade", verdict: "CLEAR", created_at: "2026-02-09T09:12:00Z" },
  { analysis_id: "an_108", product_name: "LED Driver Module", verdict: "CLEAR", created_at: "2026-02-08T17:30:00Z" },
  { analysis_id: "an_107", product_name: "Polysilicon Wafers", verdict: "REJECT", created_at: "2026-02-08T11:05:00Z" },
  { analysis_id: "an_106", product_name: "Copper Wire 2.5mm", verdict: "CLEAR", created_at: "2026-02-07T14:22:00Z" },
];

const verdictConfig: Record<Verdict, { color: string; icon: typeof CheckCircle2; bg: string }> = {
  CLEAR: { color: "text-success", icon: CheckCircle2, bg: "bg-success/10 border-success/30" },
  HOLD: { color: "text-warning", icon: AlertTriangle, bg: "bg-warning/10 border-warning/30" },
  REJECT: { color: "text-destructive", icon: XCircle, bg: "bg-destructive/10 border-destructive/30" },
};

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } };

export default function HistoryPage() {
  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item}>
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold text-foreground">Analysis History</h2>
          <UnderDevelopmentBadge />
        </div>
        <p className="text-muted-foreground text-sm mt-1">Previous compliance analysis results</p>
      </motion.div>

      <motion.div variants={item} className="space-y-3">
        {mockHistory.map((h, i) => {
          const vc = verdictConfig[h.verdict];
          const VerdictIcon = vc.icon;
          return (
            <motion.div
              key={h.analysis_id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.06 * i }}
              className="glass-card-hover p-4 flex items-center justify-between cursor-pointer group"
            >
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${vc.bg}`}>
                  <VerdictIcon className={`w-5 h-5 ${vc.color}`} />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{h.product_name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs font-mono text-muted-foreground">{h.analysis_id}</span>
                    <span className="text-xs text-muted-foreground">•</span>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(h.created_at).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="outline" className={`text-[10px] ${vc.color} ${vc.bg}`}>{h.verdict}</Badge>
                <ArrowRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </motion.div>
  );
}
