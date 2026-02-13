import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Activity, Database, Cpu, Clock, CheckCircle2, XCircle, Server, Layers } from "lucide-react";
import { useApiHeaders } from "@/lib/api";

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } };
const item = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } };

const services = [
  { name: "Document Ingestion Pipeline", status: "operational", uptime: "99.97%" },
  { name: "Vector Search Engine", status: "operational", uptime: "99.99%" },
  { name: "OCR Processing (Modal)", status: "operational", uptime: "99.92%" },
  { name: "Embedding Service", status: "operational", uptime: "99.95%" },
  { name: "Circular Scraper", status: "degraded", uptime: "98.1%" },
];

export default function SystemStatusPage() {
  const { apiGet } = useApiHeaders();
  const [backendStatus, setBackendStatus] = useState<"checking" | "online" | "offline">("checking");

  useEffect(() => {
    apiGet("/system/status")
      .then(() => setBackendStatus("online"))
      .catch(() => setBackendStatus("offline"));
  }, []);

  const stats = [
    { label: "Total Documents", value: "1,247", icon: Database, color: "text-primary" },
    { label: "Vector Embeddings", value: "238,912", icon: Layers, color: "text-secondary" },
    { label: "Backend API", value: backendStatus === "checking" ? "Checking…" : backendStatus === "online" ? "Online" : "Offline", icon: Cpu, color: backendStatus === "online" ? "text-success" : backendStatus === "offline" ? "text-destructive" : "text-muted-foreground", isStatus: true, online: backendStatus === "online" },
    { label: "Last Scrape", value: "10 Feb 2026", icon: Clock, color: "text-info" },
  ];

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item}>
        <h2 className="text-2xl font-bold text-foreground">System Status</h2>
        <p className="text-muted-foreground text-sm mt-1">Infrastructure health, backend connectivity & data freshness</p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <motion.div key={s.label} variants={item} className="glass-card p-5">
            <div className="flex items-center justify-between mb-3">
              <s.icon className={`w-5 h-5 ${s.color}`} />
              {s.isStatus && (
                <span className={`flex items-center gap-1 text-xs font-medium ${s.online ? "text-success" : "text-destructive"}`}>
                  {s.online ? <CheckCircle2 className="w-3 h-3" /> : backendStatus === "checking" ? null : <XCircle className="w-3 h-3" />}
                  {s.value}
                </span>
              )}
            </div>
            <p className="text-2xl font-bold text-foreground">{s.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Services */}
      <motion.div variants={item} className="glass-card p-5">
        <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
          <Server className="w-4 h-4 text-primary" />
          Service Health
        </h3>
        <div className="space-y-3">
          {services.map((svc) => (
            <div key={svc.name} className="flex items-center justify-between py-2.5 px-3 rounded-xl bg-[hsl(var(--glass))]">
              <div className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full ${svc.status === "operational" ? "bg-success" : "bg-warning animate-pulse-glow"}`} />
                <span className="text-sm text-foreground">{svc.name}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">{svc.uptime}</span>
                <span className={`text-xs font-medium ${svc.status === "operational" ? "text-success" : "text-warning"}`}>
                  {svc.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Backend Connectivity */}
      <motion.div variants={item} className="glass-card p-5">
        <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
          <Cpu className="w-4 h-4 text-primary" />
          Backend Connectivity
        </h3>
        <div className="space-y-3">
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
        </div>
      </motion.div>

      {/* Data Freshness */}
      <motion.div variants={item} className="glass-card p-5">
        <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
          <Activity className="w-4 h-4 text-primary" />
          Data Freshness
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-[hsl(var(--glass))] border border-[hsl(var(--glass-border))]">
            <p className="text-xs text-muted-foreground mb-1">DGFT Circulars</p>
            <p className="text-lg font-bold text-foreground">10 Feb 2026</p>
            <p className="text-xs text-success mt-1 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" />Up to date</p>
          </div>
          <div className="p-4 rounded-xl bg-[hsl(var(--glass))] border border-[hsl(var(--glass-border))]">
            <p className="text-xs text-muted-foreground mb-1">HS Code Database</p>
            <p className="text-lg font-bold text-foreground">09 Feb 2026</p>
            <p className="text-xs text-success mt-1 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" />Up to date</p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
