import type { ChangeEvent } from "react";
import { AlertCircle, FileText, Loader2, Lock, Trash2, Upload } from "lucide-react";
import { ConfirmButton } from "@/components/ConfirmButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { useDelete, useDocuments, useUploadDocument } from "@/hooks/useUserData";
import { formatDate } from "@/utils/format";

export default function DocumentsPage() {
  const { data: documents, isPending, error } = useDocuments();
  const upload = useUploadDocument();
  const remove = useDelete("documents");
  const problem = upload.error ?? remove.error;

  const choose = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = ""; // lets the same file be chosen again after an error
    if (file) upload.mutate(file);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">My Documents</h2>
        <p className="text-muted-foreground text-sm mt-1">Private PDFs that the chat can use when you turn on "Use my documents"</p>
      </div>

      <div className="glass-card p-6">
        <label className="block cursor-pointer border-2 border-dashed border-[hsl(var(--glass-border))] rounded-2xl p-10 text-center hover:border-primary/30 focus-within:border-primary transition-colors">
          {upload.isPending ? (
            <Loader2 className="w-10 h-10 text-primary mx-auto mb-3 animate-spin" />
          ) : (
            <Upload className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          )}
          <span className="block text-sm font-medium">{upload.isPending ? "Reading the document..." : "Choose a PDF"}</span>
          <span className="block text-xs text-muted-foreground mt-1">Up to 10 MB and 100 pages. Scanned PDFs are not supported yet.</span>
          <input type="file" accept="application/pdf,.pdf" className="sr-only" onChange={choose} disabled={upload.isPending} />
        </label>
        <p className="text-xs text-muted-foreground mt-3 flex items-start gap-1.5">
          <Lock className="w-3.5 h-3.5 shrink-0 mt-px" />
          Only your account can use these documents. We keep the text, not the file. When the chat uses a document, the relevant passages are sent to our AI service.
        </p>
        {problem && <p role="alert" className="text-sm text-destructive mt-3">{(problem as Error).message}</p>}
      </div>

      {isPending && <Loader2 className="w-6 h-6 text-primary animate-spin mx-auto" aria-label="Loading" />}
      {error && <EmptyState icon={AlertCircle} title="Could not load documents" description={(error as Error).message} />}
      {documents?.length === 0 && <EmptyState icon={FileText} title="No documents yet" description="Upload a contract, invoice or licence to ask questions about it." />}
      <ul className="space-y-3">
        {documents?.map((doc) => (
          <li key={doc.id} className="glass-card p-4 flex items-center gap-3">
            <FileText className="w-5 h-5 text-primary shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium truncate">{doc.filename}</p>
              <p className="text-xs text-muted-foreground">{formatDate(doc.created_at)} · {doc.page_count} {doc.page_count === 1 ? "page" : "pages"}</p>
            </div>
            <ConfirmButton label={`Delete ${doc.filename}`} title="Delete this document?" description="The chat will stop using it. Saved answers in your history may still quote it." onConfirm={() => remove.mutate(doc.id)} disabled={remove.isPending}>
              <Trash2 className="w-4 h-4" />
            </ConfirmButton>
          </li>
        ))}
      </ul>
    </div>
  );
}
