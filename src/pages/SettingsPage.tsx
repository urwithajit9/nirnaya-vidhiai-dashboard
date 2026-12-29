import type { ReactNode } from "react";
import { useMutation } from "@tanstack/react-query";
import { useClerk, useUser } from "@clerk/clerk-react";
import { Download, LogOut } from "lucide-react";
import { ConfirmButton } from "@/components/ConfirmButton";
import { Button } from "@/components/ui/button";
import { useDelete } from "@/hooks/useUserData";
import { toast } from "@/hooks/use-toast";
import { useApiHeaders } from "@/lib/api";

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex justify-between items-center gap-4 py-2 px-3 rounded-xl bg-[hsl(var(--glass))]">
      <span className="text-sm">{label}</span>
      {children}
    </div>
  );
}

const showError = (error: Error) => toast({ title: "That did not work", description: error.message, variant: "destructive" });

export default function SettingsPage() {
  const { user } = useUser();
  const { signOut } = useClerk();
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
    <div className="space-y-6 max-w-3xl">
      <h2 className="text-2xl font-bold">Settings</h2>
      <section className="glass-card p-6 space-y-3">
        <h3 className="font-semibold">Account</h3>
        <Row label="Email"><span className="text-sm">{user?.primaryEmailAddress?.emailAddress ?? "Not set"}</span></Row>
        <Button variant="outline" className="w-full" onClick={() => signOut()}>
          <LogOut className="w-4 h-4 mr-2" />Sign out
        </Button>
      </section>
      <section className="glass-card p-6 space-y-3">
        <h3 className="font-semibold">Your data</h3>
        <Row label="Download history">
          <Button variant="ghost" size="sm" onClick={() => exportHistory.mutate()} disabled={exportHistory.isPending}>
            <Download className="w-4 h-4 mr-2" />Download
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
      </section>
    </div>
  );
}
