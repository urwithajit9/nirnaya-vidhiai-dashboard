import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Upload, FileText, Lock, Eye, Trash2, CheckCircle2, Loader2, Clock, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { EmptyState } from "@/components/ui/EmptyState";
import { UnderDevelopmentBadge } from "@/components/UnderDevelopmentBadge";
import { useVaultDocuments, useUploadDocument } from "@/hooks/useVault";
import type { VaultDocument, UploadMode, IngestionStatus } from "@/types/vault";
import { formatDate } from "@/utils/format";

const statusConfig: Record<IngestionStatus, { icon: typeof CheckCircle2; color: string; progress: number }> = {
  queued: { icon: Clock, color: "text-muted-foreground", progress: 10 },
  processing: { icon: Loader2, color: "text-info", progress: 40 },
  embedding: { icon: Loader2, color: "text-primary", progress: 72 },
  completed: { icon: CheckCircle2, color: "text-success", progress: 100 },
  failed: { icon: AlertCircle, color: "text-destructive", progress: 0 },
};

const modeConfig: Record<UploadMode, { icon: typeof Eye; label: string; color: string }> = {
  public: { icon: Eye, label: "Public", color: "text-primary border-primary/30 bg-primary/10" },
  private_keep: { icon: Lock, label: "Private", color: "text-success border-success/30 bg-success/10" },
  private_discard: { icon: Trash2, label: "Discard", color: "text-warning border-warning/30 bg-warning/10" },
};

const tabToVisibility: Record<string, UploadMode> = {
  public: "public",
  private: "private_keep",
  discard: "private_discard",
};

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } };

function DocumentCard({ doc, index }: { doc: VaultDocument; index: number }) {
  const sc = statusConfig[doc.status];
  const mc = modeConfig[doc.upload_mode];
  const StatusIcon = sc.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.06 * index }}
      className="glass-card p-4"
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
          <FileText className="w-5 h-5 text-primary" />
          <div>
            <p className="text-sm font-medium text-foreground">{doc.filename}</p>
            <p className="text-xs text-muted-foreground">
              {formatDate(doc.uploaded_at)} {doc.page_count && `• ${doc.page_count} pages`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className={`text-[10px] ${mc.color}`}>
            <mc.icon className="w-3 h-3 mr-1" />{mc.label}
          </Badge>
          <Badge variant="outline" className={`text-[10px] ${sc.color} border-current/30`}>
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
}

function DocumentList({ visibility }: { visibility: UploadMode }) {
  const { data: documents, isLoading, error } = useVaultDocuments(visibility);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 text-primary animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        icon={AlertCircle}
        title="Could not load documents"
        description={(error as Error).message || "Failed to fetch documents from server."}
      />
    );
  }

  if (!documents || documents.length === 0) {
    return (
      <EmptyState
        icon={FileText}
        title="No documents yet"
        description={`Upload your first ${visibility === "public" ? "public" : "private"} document to get started.`}
      />
    );
  }

  return (
    <div className="space-y-3">
      {documents.map((doc, i) => (
        <DocumentCard key={doc.document_id} doc={doc} index={i} />
      ))}
    </div>
  );
}

export default function VaultPage() {
  const [uploadMode, setUploadMode] = useState<UploadMode>("public");
  const [activeTab, setActiveTab] = useState("public");
  const uploadMutation = useUploadDocument();

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_mode", uploadMode);
    uploadMutation.mutate(formData);
  }, [uploadMode, uploadMutation]);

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
        <label className="block cursor-pointer">
          <div className="border-2 border-dashed border-[hsl(var(--glass-border))] rounded-2xl p-10 text-center hover:border-primary/30 transition-colors mb-4">
            {uploadMutation.isPending ? (
              <Loader2 className="w-10 h-10 text-primary mx-auto mb-3 animate-spin" />
            ) : (
              <Upload className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            )}
            <p className="text-sm font-medium text-foreground">
              {uploadMutation.isPending ? "Uploading..." : "Drop files here or click to upload"}
            </p>
            <p className="text-xs text-muted-foreground mt-1">PDF, DOCX • Max 50MB per file</p>
          </div>
          <input
            type="file"
            accept=".pdf,.docx"
            className="hidden"
            onChange={handleFileUpload}
            disabled={uploadMutation.isPending}
          />
        </label>
        {uploadMutation.isError && (
          <p className="text-xs text-destructive flex items-center gap-1 mb-3">
            <AlertCircle className="w-3 h-3" />
            {(uploadMutation.error as Error).message}
          </p>
        )}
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

      {/* Document Tabs */}
      <motion.div variants={item}>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="w-full grid grid-cols-3 bg-[hsl(var(--glass))] border border-[hsl(var(--glass-border))]">
            <TabsTrigger value="public" className="data-[state=active]:bg-primary/15 data-[state=active]:text-primary rounded-xl">
              <Eye className="w-3.5 h-3.5 mr-1.5" /> Public
            </TabsTrigger>
            <TabsTrigger value="private" className="data-[state=active]:bg-success/15 data-[state=active]:text-success rounded-xl">
              <Lock className="w-3.5 h-3.5 mr-1.5" /> Private
            </TabsTrigger>
            <TabsTrigger value="discard" className="data-[state=active]:bg-warning/15 data-[state=active]:text-warning rounded-xl">
              <Trash2 className="w-3.5 h-3.5 mr-1.5" /> Discard
            </TabsTrigger>
          </TabsList>
          <TabsContent value="public">
            <DocumentList visibility="public" />
          </TabsContent>
          <TabsContent value="private">
            <DocumentList visibility="private_keep" />
          </TabsContent>
          <TabsContent value="discard">
            <DocumentList visibility="private_discard" />
          </TabsContent>
        </Tabs>
      </motion.div>
    </motion.div>
  );
}
