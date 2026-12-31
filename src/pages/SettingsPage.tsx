import type { ReactNode } from "react";
import { useMutation } from "@tanstack/react-query";
import { useClerk, useUser } from "@clerk/react";
import { Download, LogOut, UserX } from "lucide-react";
import { ConfirmButton } from "@/components/ConfirmButton";
import { PageHeader } from "@/components/PageHeader";
import { ThemeChoice } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { useDelete } from "@/hooks/useUserData";
import { toast } from "@/hooks/use-toast";
import { useApiHeaders } from "@/lib/api";

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2">
      <span className="text-sm font-medium">{label}</span>
      {children}
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="surface px-4 pb-2 pt-4 sm:px-5">
      <h2 className="text-xs font-semibold text-muted-foreground">{title}</h2>
      <div className="divide-y divide-border">{children}</div>
    </section>
  );
}

const showError = (error: Error) => toast({ title: "That did not work", description: error.message, variant: "destructive" });

export default function SettingsPage() {
  const { user } = useUser();
  const { signOut, openUserProfile } = useClerk();
  const { apiGet } = useApiHeaders();
  const deleteHistory = useDelete("history");
  const deleteDocuments = useDelete("documents");

  const exportHistory = useMutation({
    mutationFn: () => apiGet<unknown[]>("/history?export=1"),
    onSuccess: (entries) => {
      const url = URL.createObjectURL(new Blob([JSON.stringify(entries, null, 2)], { type: "application/json" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = "nirnayo-history.json";
      link.click();
      URL.revokeObjectURL(url);
    },
    onError: showError,
  });

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="Settings" description="Your account, appearance and saved data" />
      <Section title="Appearance">
        <Row label="Theme"><ThemeChoice /></Row>
      </Section>
      <Section title="Account">
        <Row label="Email"><span className="min-w-0 break-all text-sm text-muted-foreground">{user?.primaryEmailAddress?.emailAddress ?? "Not set"}</span></Row>
        <Row label="Sign out on this device">
          <Button variant="outline" size="sm" onClick={() => signOut()}><LogOut />Sign out</Button>
        </Row>
      </Section>
      <Section title="Your data">
        <Row label="Download history">
          <Button variant="outline" size="sm" onClick={() => exportHistory.mutate()} disabled={exportHistory.isPending}>
            <Download />Download
          </Button>
        </Row>
        <Row label="Delete all history">
          <ConfirmButton label="Delete all history" title="Delete all history?" description="Every saved question, code and report is removed. This cannot be undone." disabled={deleteHistory.isPending}
            onConfirm={() => deleteHistory.mutate(undefined, { onSuccess: () => toast({ title: "History deleted" }), onError: showError })}>Delete</ConfirmButton>
        </Row>
        <Row label="Delete all my documents">
          <ConfirmButton label="Delete all my documents" title="Delete all your documents?" description="Saved answers in your history may still quote them. This cannot be undone." disabled={deleteDocuments.isPending}
            onConfirm={() => deleteDocuments.mutate(undefined, { onSuccess: () => toast({ title: "Documents deleted" }), onError: showError })}>Delete</ConfirmButton>
        </Row>
        <Row label="Delete account, history and documents">
          {/* Clerk asks to confirm, then tells the backend to delete the data. */}
          <Button variant="outline" size="sm" onClick={() => openUserProfile({ __experimental_startPath: "/security" })}><UserX />Open account security</Button>
        </Row>
      </Section>
    </div>
  );
}
