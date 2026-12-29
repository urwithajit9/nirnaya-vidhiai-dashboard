import { useState, type ChangeEvent, type DragEvent } from "react";
import { FileText, FileUp, Loader2, Lock, Trash2 } from "lucide-react";
import { ConfirmButton } from "@/components/ConfirmButton";
import { ErrorNote } from "@/components/ErrorNote";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { useDelete, useDocuments, useUploadDocument } from "@/hooks/useUserData";
import { cn } from "@/lib/utils";
import { formatDate } from "@/utils/format";

export default function DocumentsPage() {
  const { data: documents, isPending, error } = useDocuments();
  const upload = useUploadDocument();
  const remove = useDelete("documents");
  const [dragging, setDragging] = useState(false);
  const problem = upload.error ?? remove.error;

  const choose = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = ""; // lets the same file be chosen again after an error
    if (file) upload.mutate(file);
  };

  const drop = (event: DragEvent) => {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files[0];
    if (file && !upload.isPending) upload.mutate(file);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="My documents" description="Private PDFs that the chat can use when you turn on “Use my documents”" />

      <div className="space-y-3">
        <label
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={drop}
          className={cn(
            "flex cursor-pointer flex-col items-center rounded-2xl border border-dashed border-input bg-card px-6 py-10 text-center transition-colors focus-within:border-primary hover:border-primary",
            dragging && "border-primary bg-citation",
          )}
        >
          {upload.isPending ? <Loader2 className="mb-3 size-7 animate-spin text-primary" /> : <FileUp className="mb-3 size-7 text-primary" />}
          <span className="font-semibold">{upload.isPending ? "Reading the document" : "Choose a PDF, or drop it here"}</span>
          <span className="mt-1 text-xs text-muted-foreground">Up to 10 MB and 100 pages. Scanned PDFs are not supported yet.</span>
          <input type="file" accept="application/pdf,.pdf" className="sr-only" onChange={choose} disabled={upload.isPending} />
        </label>
        <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
          <Lock className="mt-px size-3.5 shrink-0" />
          Only your account can use these documents. We keep the text, not the file. When the chat uses a document, the relevant passages are sent to our AI service.
        </p>
        {problem && <ErrorNote error={problem} />}
      </div>

      {isPending && <Loader2 className="mx-auto size-6 animate-spin text-primary" aria-label="Loading" />}
      {error && <ErrorNote error={error} />}
      {documents?.length === 0 && <EmptyState icon={FileText} title="No documents yet" description="Upload a contract, invoice or licence to ask questions about it." />}
      {documents && documents.length > 0 && (
        <ul className="surface divide-y divide-border">
          {documents.map((doc) => (
            <li key={doc.id} className="flex items-center gap-3 p-4">
              <FileText className="size-5 shrink-0 text-primary" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{doc.filename}</p>
                <p className="text-xs text-muted-foreground">{formatDate(doc.created_at)} · {doc.page_count} {doc.page_count === 1 ? "page" : "pages"}</p>
              </div>
              <ConfirmButton label={`Delete ${doc.filename}`} title="Delete this document?" description="The chat will stop using it. Saved answers in your history may still quote it." onConfirm={() => remove.mutate(doc.id)} disabled={remove.isPending}>
                <Trash2 />
              </ConfirmButton>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
