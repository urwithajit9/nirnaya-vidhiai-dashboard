import { useState } from "react";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Link } from "react-router-dom";
import { AppNav } from "@/components/AppNav";
import { Logo, LogoMark } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { APP_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "nirnayo-menu-collapsed";

/** The menu on wide screens. On phones, AppHeader opens the same links in a sheet. */
export function AppSidebar() {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(STORAGE_KEY) === "1");

  const toggle = () => {
    localStorage.setItem(STORAGE_KEY, collapsed ? "0" : "1");
    setCollapsed(!collapsed);
  };

  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-200 md:flex",
        collapsed ? "w-[68px]" : "w-60",
      )}
    >
      <Link to="/chat" aria-label={`${APP_NAME} home`} className={cn("flex h-16 items-center px-4", collapsed && "justify-center px-0")}>
        {collapsed ? <LogoMark /> : <Logo />}
      </Link>
      <AppNav collapsed={collapsed} />
      <div className="p-3">
        <Button
          variant="ghost"
          size={collapsed ? "icon" : "sm"}
          onClick={toggle}
          aria-label={collapsed ? "Expand menu" : "Collapse menu"}
          className="text-muted-foreground"
        >
          {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
          {!collapsed && "Collapse"}
        </Button>
      </div>
    </aside>
  );
}
