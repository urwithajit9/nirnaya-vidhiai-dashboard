import { useState } from "react";
import { motion } from "framer-motion";
import { Upload, FileText, Lock, Eye, Trash2, CheckCircle2, Loader2, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { UnderDevelopmentBadge } from "@/components/UnderDevelopmentBadge";
import type { VaultDocument, UploadMode, IngestionStatus } from "@/types/vault";

const mockDocs: VaultDocument[] = [
  { document_id: "doc_001", filename: "DGFT_Notification_2026.pdf", upload_mode: "public", status: "completed", uploaded_at: "2026-02-10T08:30:00Z", page_count: 12 },
  { document_id: "doc_002", filename: "BIS_Standards_Solar.pdf", upload_mode: "private_keep", status: "completed", uploaded_at: "2026-02-09T14:20:00Z", page_count: 48 },
  { document_id: "doc_003", filename: "Customs_Circular_443.pdf", upload_mode: "public", status: "embedding", uploaded_at: "2026-02-10T10:15:00Z", page_count: 8 },
  { document_id: "doc_004", filename: "Internal_Analysis.pdf", upload_mode: "private_discard", status: "processing", uploaded_at: "2026-02-10T11:00:00Z" },
];

const statusConfig: Record<IngestionStatus, { icon: typeof CheckCircle2; color: string; progress: number }> = {
  queued: { icon: Clock, color: "text-muted-foreground", progress: 10 },
  processing: { icon: Loader2, color: "text-info", progress: 40 },
  embedding: { icon: Loader2, color: "text-primary", progress: 72 },
  completed: { icon: CheckCircle2, color: "text-success", progress: 100 },
  failed: { icon: Trash2, color: "text-destructive", progress: 0 },
};

const modeConfig: Record<UploadMode, { icon: typeof Eye; label: string; color: string }> = {
  public: { icon: Eye, label: "Public", color: "text-primary border-primary/30 bg-primary/10" },
  private_keep: { icon: Lock, label: "Private", color: "text-success border-success/30 bg-success/10" },
  private_discard: { icon: Trash2, label: "Discard", color: "text-warning border-warning/30 bg-warning/10" },
};

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } };

export default function VaultPage() {
  const [uploadMode, setUploadMode] = useState<UploadMode>("public");

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item}>
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold text-foreground">Document Vault</h2>
          <UnderDevelopmentBadge />
        </div>
        <p className="text-muted-foreground text-sm mt-1">Manage private & public document ingestion</p>
      </motion.div>

      {/* Upload Zone */}
      <motion.div variants={item} className="glass-card p-6">
        <div className="border-2 border-dashed border-[hsl(var(--glass-border))] rounded-2xl p-10 text-center hover:border-primary/30 transition-colors cursor-pointer mb-4">
          <Upload className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-sm font-medium text-foreground">Drop files here or click to upload</p>
          <p className="text-xs text-muted-foreground mt-1">PDF, DOCX • Max 50MB per file</p>
        </div>
        <div className="flex gap-2">
          {(["public", "private_keep", "private_discard"] as UploadMode[]).map((mode) => {
            const mc = modeConfig[mode];
            return (
              <button
                key={mode}
                onClick={() => setUploadMode(mode)}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-medium transition-all border ${
                  uploadMode === mode ? mc.color : "border-[hsl(var(--glass-border))] text-muted-foreground hover:bg-[hsl(var(--glass-hover))]"
                }`}
              >
                <mc.icon className="w-3.5 h-3.5" />
                {mc.label}
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* Document List */}
      <motion.div variants={item} className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">Indexed Documents</h3>
        {mockDocs.map((doc, i) => {
          const sc = statusConfig[doc.status];
          const mc = modeConfig[doc.upload_mode];
          const StatusIcon = sc.icon;
          return (
            <motion.div
              key={doc.document_id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 * i }}
              className="glass-card p-4"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-primary" />
                  <div>
                    <p className="text-sm font-medium text-foreground">{doc.filename}</p>
                    <p className="text-xs text-muted-foreground">{new Date(doc.uploaded_at).toLocaleDateString()} {doc.page_count && `• ${doc.page_count} pages`}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className={`text-[10px] ${mc.color}`}>
                    <mc.icon className="w-3 h-3 mr-1" />{mc.label}
                  </Badge>
                  <Badge variant="outline" className={`text-[10px] ${sc.color} border-current/30 bg-current/10`}>
                    <StatusIcon className={`w-3 h-3 mr-1 ${doc.status === "processing" || doc.status === "embedding" ? "animate-spin" : ""}`} />
                    {doc.status}
                  </Badge>
                </div>
              </div>
              {doc.status !== "completed" && doc.status !== "failed" && (
                <Progress value={sc.progress} className="h-1 bg-muted" />
              )}
            </motion.div>
          );
        })}
      </motion.div>
    </motion.div>
  );
}
