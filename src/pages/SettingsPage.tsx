import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  User,
  Brain,
  Database,
  Activity,
  LogOut,
  Trash2,
  Download,
  CheckCircle2,
  XCircle,
  Construction,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useUser, useClerk } from "@clerk/clerk-react";
import { useApiHeaders } from "@/lib/api";

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } };
const item = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } };

function DevBadge() {
  return (
    <Badge variant="outline" className="text-[10px] border-warning/30 text-warning bg-warning/10 gap-1">
      <Construction className="w-3 h-3" />
      Under Development
    </Badge>
  );
}

export default function SettingsPage() {
  const { user } = useUser();
  const { signOut } = useClerk();
  const { apiGet } = useApiHeaders();
  const [responseLength, setResponseLength] = useState("medium");
  const [tone, setTone] = useState("formal");
  const [backendStatus, setBackendStatus] = useState<"checking" | "online" | "offline">("checking");

  useEffect(() => {
    apiGet("/system/status")
      .then(() => setBackendStatus("online"))
      .catch(() => setBackendStatus("offline"));
  }, []);

  const lengthOptions = ["short", "medium", "detailed"];
  const toneOptions = ["formal", "analytical", "concise"];

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6 max-w-3xl">
      <motion.div variants={item}>
        <h2 className="text-2xl font-bold text-foreground">Settings</h2>
        <p className="text-muted-foreground text-sm mt-1">Manage your account and preferences</p>
      </motion.div>

      {/* Account */}
      <motion.div variants={item} className="glass-card p-6 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <User className="w-5 h-5 text-primary" />
          <h3 className="font-semibold text-foreground">Account</h3>
        </div>
        <div className="space-y-3">
          <div className="flex justify-between items-center py-2 px-3 rounded-xl bg-[hsl(var(--glass))]">
            <span className="text-sm text-muted-foreground">Email</span>
            <span className="text-sm text-foreground font-medium">{user?.primaryEmailAddress?.emailAddress ?? "—"}</span>
          </div>
          <div className="flex justify-between items-center py-2 px-3 rounded-xl bg-[hsl(var(--glass))]">
            <span className="text-sm text-muted-foreground">User ID</span>
            <span className="text-xs font-mono text-foreground">{user?.id ?? "—"}</span>
          </div>
        </div>
        <Button
          variant="outline"
          onClick={() => signOut()}
          className="rounded-xl border-destructive/30 text-destructive hover:bg-destructive/10 w-full mt-2"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Sign Out
        </Button>
      </motion.div>

      {/* AI Preferences */}
      <motion.div variants={item} className="glass-card p-6 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Brain className="w-5 h-5 text-primary" />
          <h3 className="font-semibold text-foreground">AI Preferences</h3>
        </div>
        <div>
          <label className="text-sm text-muted-foreground mb-2 block">Response Length</label>
          <div className="flex gap-2">
            {lengthOptions.map((opt) => (
              <button
                key={opt}
                onClick={() => setResponseLength(opt)}
                className={`flex-1 py-2 rounded-xl text-xs font-medium border transition-all capitalize ${
                  responseLength === opt
                    ? "border-primary/40 bg-primary/10 text-primary"
                    : "border-[hsl(var(--glass-border))] text-muted-foreground hover:bg-[hsl(var(--glass-hover))]"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="text-sm text-muted-foreground mb-2 block">Tone</label>
          <div className="flex gap-2">
            {toneOptions.map((opt) => (
              <button
                key={opt}
                onClick={() => setTone(opt)}
                className={`flex-1 py-2 rounded-xl text-xs font-medium border transition-all capitalize ${
                  tone === opt
                    ? "border-primary/40 bg-primary/10 text-primary"
                    : "border-[hsl(var(--glass-border))] text-muted-foreground hover:bg-[hsl(var(--glass-hover))]"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
        <div className="flex justify-between items-center py-2 px-3 rounded-xl bg-[hsl(var(--glass))]">
          <span className="text-sm text-muted-foreground">Model Selection</span>
          <DevBadge />
        </div>
      </motion.div>

      {/* Data Controls */}
      <motion.div variants={item} className="glass-card p-6 space-y-3">
        <div className="flex items-center gap-2 mb-2">
          <Database className="w-5 h-5 text-primary" />
          <h3 className="font-semibold text-foreground">Data Controls</h3>
        </div>
        <div className="flex justify-between items-center py-2.5 px-3 rounded-xl bg-[hsl(var(--glass))]">
          <div className="flex items-center gap-2">
            <Trash2 className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-foreground">Clear Chat History</span>
          </div>
          <DevBadge />
        </div>
        <div className="flex justify-between items-center py-2.5 px-3 rounded-xl bg-[hsl(var(--glass))]">
          <div className="flex items-center gap-2">
            <Trash2 className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-foreground">Delete Private Documents</span>
          </div>
          <DevBadge />
        </div>
        <div className="flex justify-between items-center py-2.5 px-3 rounded-xl bg-[hsl(var(--glass))]">
          <div className="flex items-center gap-2">
            <Download className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-foreground">Export Chat History</span>
          </div>
          <DevBadge />
        </div>
      </motion.div>

      {/* System */}
      <motion.div variants={item} className="glass-card p-6 space-y-3">
        <div className="flex items-center gap-2 mb-2">
          <Activity className="w-5 h-5 text-primary" />
          <h3 className="font-semibold text-foreground">System</h3>
        </div>
        <div className="flex justify-between items-center py-2 px-3 rounded-xl bg-[hsl(var(--glass))]">
          <span className="text-sm text-muted-foreground">Backend Status</span>
          <span className={`text-xs font-medium flex items-center gap-1.5 ${
            backendStatus === "online" ? "text-success" : backendStatus === "offline" ? "text-destructive" : "text-muted-foreground"
          }`}>
            {backendStatus === "online" ? <CheckCircle2 className="w-3 h-3" /> : backendStatus === "offline" ? <XCircle className="w-3 h-3" /> : null}
            {backendStatus === "checking" ? "Checking…" : backendStatus}
          </span>
        </div>
        <div className="flex justify-between items-center py-2 px-3 rounded-xl bg-[hsl(var(--glass))]">
          <span className="text-sm text-muted-foreground">API Base URL</span>
          <span className="text-xs font-mono text-foreground">{import.meta.env.VITE_API_BASE_URL || "Not configured"}</span>
        </div>
        <div className="flex justify-between items-center py-2 px-3 rounded-xl bg-[hsl(var(--glass))]">
          <span className="text-sm text-muted-foreground">Version</span>
          <span className="text-xs font-mono text-primary">v1.0.0-beta</span>
        </div>
      </motion.div>
    </motion.div>
  );
}
