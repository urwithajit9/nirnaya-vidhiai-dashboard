import { Search, Bell, Circle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { UserButton } from "@clerk/clerk-react";

interface HeaderProps {
  circularsUpdated?: string;
  hsDataUpdated?: string;
}

export function AppHeader({ circularsUpdated = "10 Feb 2026", hsDataUpdated = "09 Feb 2026" }: HeaderProps) {
  return (
    <header className="h-16 border-b border-[hsl(var(--glass-border))] glass-card rounded-none flex items-center justify-between px-6 sticky top-0 z-20">
      {/* Search */}
      <div className="relative w-80">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search policies, HS codes, circulars..."
          className="pl-10 bg-[hsl(var(--glass))] border-[hsl(var(--glass-border))] text-sm h-9 rounded-xl focus:ring-1 focus:ring-primary/40"
        />
      </div>

      {/* Right side */}
      <div className="flex items-center gap-6">
        {/* Data Freshness */}
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <Circle className="w-2 h-2 fill-success text-success" />
            <span className="text-muted-foreground">Circulars:</span>
            <span className="text-foreground font-medium">{circularsUpdated}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Circle className="w-2 h-2 fill-success text-success" />
            <span className="text-muted-foreground">HS Data:</span>
            <span className="text-foreground font-medium">{hsDataUpdated}</span>
          </div>
        </div>

        {/* Notifications */}
        <button className="relative p-2 rounded-lg hover:bg-[hsl(var(--glass-hover))] transition-colors">
          <Bell className="w-4 h-4 text-muted-foreground" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full animate-pulse-glow" />
        </button>

        {/* User */}
        <UserButton
          appearance={{
            elements: {
              avatarBox: "w-8 h-8 rounded-full border border-primary/30",
            },
          }}
        />
      </div>
    </header>
  );
}
