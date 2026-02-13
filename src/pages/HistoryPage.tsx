import { motion } from "framer-motion";
import { Clock, Shield, CheckCircle2, AlertTriangle, XCircle, ArrowRight, FileSearch } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { useAnalysisHistory } from "@/hooks/useAnalysis";
import { useNavigate } from "react-router-dom";
import type { Verdict } from "@/types/analysis";
import { formatDateTime } from "@/utils/format";
import { Loader2 } from "lucide-react";

const verdictConfig: Record<Verdict, { color: string; icon: typeof CheckCircle2; bg: string }> = {
  CLEAR: { color: "text-success", icon: CheckCircle2, bg: "bg-success/10 border-success/30" },
  HOLD: { color: "text-warning", icon: AlertTriangle, bg: "bg-warning/10 border-warning/30" },
  REJECT: { color: "text-destructive", icon: XCircle, bg: "bg-destructive/10 border-destructive/30" },
};

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } };

export default function HistoryPage() {
  const { data: history, isLoading, error } = useAnalysisHistory();
  const navigate = useNavigate();

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item}>
        <h2 className="text-2xl font-bold text-foreground">Analysis History</h2>
        <p className="text-muted-foreground text-sm mt-1">Previous compliance analysis results</p>
      </motion.div>

      {isLoading && (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 text-primary animate-spin" />
        </div>
      )}

      {error && (
        <EmptyState
          icon={XCircle}
          title="Could not load history"
          description={(error as Error).message}
        />
      )}

      {!isLoading && !error && (!history || history.length === 0) && (
        <EmptyState
          icon={FileSearch}
          title="No analysis history yet"
          description="Run your first compliance analysis to see results here."
          buttonText="Start Analysis"
          onClick={() => navigate("/compliance")}
        />
      )}

      {history && history.length > 0 && (
        <motion.div variants={item} className="space-y-3">
          {history.map((h, i) => {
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
                        {formatDateTime(h.created_at)}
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
      )}
    </motion.div>
  );
}
