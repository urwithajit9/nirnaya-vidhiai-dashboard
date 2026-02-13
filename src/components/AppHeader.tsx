import { useState, useEffect } from "react";
import {
  Search,
  Bell,
  Circle,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  XCircle,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { UserButton } from "@clerk/clerk-react";
import { useApiHeaders } from "@/lib/api";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { toast } from "@/hooks/use-toast";

type SystemHealthStatus = "online" | "degraded" | "offline" | "checking";

interface SystemStatusData {
  circulars_last_updated: string;
  hs_data_last_updated: string;
  backend_status: SystemHealthStatus;
}

export function AppHeader() {
  const { apiGet, apiPost } = useApiHeaders();
  const [systemStatus, setSystemStatus] =
    useState<SystemHealthStatus>("checking");
  const [statusData, setStatusData] = useState<SystemStatusData>({
    circulars_last_updated: "10 Feb 2026",
    hs_data_last_updated: "09 Feb 2026",
    backend_status: "checking",
  });
  const [wakeupLoading, setWakeupLoading] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(2);

  // Check system status on mount and periodically
  useEffect(() => {
    checkSystemStatus();
    const interval = setInterval(checkSystemStatus, 60000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  const checkSystemStatus = async () => {
    try {
      const data = await apiGet<any>("/system/status");
      setStatusData({
        circulars_last_updated: formatDate(data.circulars_last_updated),
        hs_data_last_updated: formatDate(data.hs_data_last_updated),
        backend_status: "online",
      });
      setSystemStatus("online");
    } catch (error: any) {
      // Check if it's a cold start (503) or actual error
      if (
        error.message.includes("503") ||
        error.message.includes("unavailable")
      ) {
        setSystemStatus("degraded");
      } else {
        setSystemStatus("offline");
      }
    }
  };

  const handleWakeup = async () => {
    setWakeupLoading(true);
    try {
      await apiPost("/system/wakeup", {});
      toast({
        title: "System Waking Up",
        description:
          "Backend services are starting. This may take 20-30 seconds.",
        duration: 5000,
      });

      // Poll for status
      setTimeout(() => {
        checkSystemStatus();
        setWakeupLoading(false);
      }, 15000);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Wakeup Failed",
        description: error.message || "Could not wake up backend services",
      });
      setWakeupLoading(false);
    }
  };

  const formatDate = (dateStr: string): string => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusConfig = () => {
    switch (systemStatus) {
      case "online":
        return {
          icon: CheckCircle2,
          color: "text-success",
          bgColor: "bg-success/10",
          dotColor: "fill-success text-success",
          label: "All Systems Operational",
          showWakeup: false,
        };
      case "degraded":
        return {
          icon: AlertTriangle,
          color: "text-warning",
          bgColor: "bg-warning/10",
          dotColor: "fill-warning text-warning animate-pulse",
          label: "Services Starting (Cold Start)",
          showWakeup: true,
        };
      case "offline":
        return {
          icon: XCircle,
          color: "text-destructive",
          bgColor: "bg-destructive/10",
          dotColor: "fill-destructive text-destructive",
          label: "Backend Offline",
          showWakeup: false,
        };
      default:
        return {
          icon: RefreshCw,
          color: "text-muted-foreground",
          bgColor: "bg-muted/10",
          dotColor: "fill-muted-foreground text-muted-foreground",
          label: "Checking Status...",
          showWakeup: false,
        };
    }
  };

  const statusConfig = getStatusConfig();
  const StatusIcon = statusConfig.icon;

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
      <div className="flex items-center gap-5">
        {/* System Status Indicator */}
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex items-center gap-2">
                <div
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ${statusConfig.bgColor} cursor-pointer`}
                >
                  <StatusIcon
                    className={`w-3.5 h-3.5 ${statusConfig.color} ${systemStatus === "checking" ? "animate-spin" : ""}`}
                  />
                  <span className={`text-xs font-medium ${statusConfig.color}`}>
                    {systemStatus === "checking"
                      ? "Checking..."
                      : systemStatus.toUpperCase()}
                  </span>
                </div>
                {statusConfig.showWakeup && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 px-2 text-xs rounded-lg"
                    onClick={handleWakeup}
                    disabled={wakeupLoading}
                  >
                    <RefreshCw
                      className={`w-3 h-3 mr-1.5 ${wakeupLoading ? "animate-spin" : ""}`}
                    />
                    {wakeupLoading ? "Waking..." : "Wake Up"}
                  </Button>
                )}
              </div>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="max-w-xs">
              <div className="space-y-1.5">
                <p className="font-semibold">{statusConfig.label}</p>
                {systemStatus === "degraded" && (
                  <p className="text-xs text-muted-foreground">
                    Backend services are in cold-start mode. Click "Wake Up" to
                    activate them faster.
                  </p>
                )}
                {systemStatus === "offline" && (
                  <p className="text-xs text-muted-foreground">
                    Cannot reach backend services. Please try again in a few
                    moments.
                  </p>
                )}
              </div>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        {/* Data Freshness */}
        <div className="flex items-center gap-4 text-xs border-l border-[hsl(var(--glass-border))] pl-5">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center gap-1.5 cursor-help">
                  <Circle className={`w-2 h-2 ${statusConfig.dotColor}`} />
                  <span className="text-muted-foreground">Circulars:</span>
                  <span className="text-foreground font-medium">
                    {statusData.circulars_last_updated}
                  </span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>
                  DGFT Circulars last updated on{" "}
                  {statusData.circulars_last_updated}
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center gap-1.5 cursor-help">
                  <Circle className={`w-2 h-2 ${statusConfig.dotColor}`} />
                  <span className="text-muted-foreground">HS Data:</span>
                  <span className="text-foreground font-medium">
                    {statusData.hs_data_last_updated}
                  </span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>
                  HS Code database last updated on{" "}
                  {statusData.hs_data_last_updated}
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

        {/* Notifications */}
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <button className="relative p-2 rounded-lg hover:bg-[hsl(var(--glass-hover))] transition-colors">
                <Bell className="w-4 h-4 text-muted-foreground" />
                {unreadNotifications > 0 && (
                  <>
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full animate-pulse-glow" />
                    <span className="absolute top-0.5 right-0.5 text-[9px] font-bold text-primary-foreground bg-primary rounded-full w-4 h-4 flex items-center justify-center">
                      {unreadNotifications}
                    </span>
                  </>
                )}
              </button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{unreadNotifications} unread notifications</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        {/* User */}
        <UserButton
          appearance={{
            elements: {
              avatarBox: "w-8 h-8 rounded-full border border-primary/30",
              userButtonPopoverCard:
                "bg-[hsl(228,14%,10%)] border-[hsl(0,0%,100%,0.12)]",
              userButtonPopoverActionButton:
                "hover:bg-[hsl(var(--glass-hover))]",
            },
          }}
        />
      </div>
    </header>
  );
}
