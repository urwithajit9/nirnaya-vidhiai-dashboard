import { useState } from "react";
import { UserButton } from "@clerk/react";
import { Menu } from "lucide-react";
import { AppNav } from "@/components/AppNav";
import { Logo, LogoMark } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useSystemStatus } from "@/hooks/useSystemStatus";
import { cn } from "@/lib/utils";
import { formatDate } from "@/utils/format";

function MobileMenu() {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Open menu" className="md:hidden">
          <Menu />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="flex w-72 flex-col gap-0 bg-sidebar p-0">
        <SheetTitle className="flex h-16 items-center px-4"><Logo /></SheetTitle>
        <SheetDescription className="sr-only">Pages in the app</SheetDescription>
        <AppNav onNavigate={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}

export function AppHeader() {
  const { data, isPending, isError } = useSystemStatus();

  const status = isPending
    ? { dot: "bg-muted-foreground animate-pulse", label: "Connecting" }
    : isError
      ? { dot: "bg-destructive", label: "Offline" }
      : data.status === "degraded"
        ? { dot: "bg-warning", label: "Database unavailable" }
        : { dot: "bg-success", label: "Online" };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-border bg-background/85 px-3 backdrop-blur-md sm:px-6">
      <MobileMenu />
      <LogoMark className="size-7 md:hidden" />
      <div role="status" className="ml-1 flex min-w-0 items-center gap-2 text-xs text-muted-foreground md:ml-0">
        <span className={cn("size-2 shrink-0 rounded-full", status.dot)} />
        <span className="font-semibold text-foreground">{status.label}</span>
        {data?.latest_document_date && (
          <span className="hidden truncate sm:inline">Documents up to {formatDate(data.latest_document_date)}</span>
        )}
        {data?.hs_data_last_updated && (
          <span className="hidden truncate lg:inline">· HS schedule updated {formatDate(data.hs_data_last_updated)}</span>
        )}
      </div>
      <div className="ml-auto flex items-center gap-2">
        <ThemeToggle />
        <UserButton />
      </div>
    </header>
  );
}
