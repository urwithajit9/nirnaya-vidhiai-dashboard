import { Activity, FolderLock, History, MessagesSquare, PackageSearch, Settings2, Stamp } from "lucide-react";
import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";

const GROUPS = [
  {
    title: "Check",
    items: [
      { title: "Policy chat", path: "/chat", icon: MessagesSquare },
      { title: "HS codes", path: "/hs-explorer", icon: PackageSearch },
      { title: "Compliance report", path: "/compliance", icon: Stamp },
    ],
  },
  {
    title: "Your files",
    items: [
      { title: "My documents", path: "/documents", icon: FolderLock },
      { title: "History", path: "/history", icon: History },
    ],
  },
  {
    title: "Account",
    items: [
      { title: "Settings", path: "/settings", icon: Settings2 },
      { title: "System status", path: "/system", icon: Activity },
    ],
  },
];

export function AppNav({ collapsed = false, onNavigate }: { collapsed?: boolean; onNavigate?: () => void }) {
  return (
    <nav aria-label="Main" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
      {GROUPS.map((group) => (
        <div key={group.title} className="space-y-0.5">
          <p className={cn("px-3 pb-1 text-[11px] font-semibold text-muted-foreground", collapsed && "sr-only")}>{group.title}</p>
          {group.items.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onNavigate}
              aria-label={item.title}
              title={collapsed ? item.title : undefined}
              className={({ isActive }) =>
                cn(
                  "flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors md:h-9",
                  collapsed && "justify-center px-0",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground [&_svg]:text-primary"
                    : "text-sidebar-foreground hover:bg-sidebar-accent/60",
                )
              }
            >
              <item.icon className="size-[18px] shrink-0" />
              {!collapsed && item.title}
            </NavLink>
          ))}
        </div>
      ))}
    </nav>
  );
}
