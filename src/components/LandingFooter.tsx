import { Link } from "react-router-dom";
import { Zap } from "lucide-react";
import { APP_NAME, APP_TAGLINE, CONTACT_EMAIL } from "@/lib/constants";

export function LandingFooter() {
  return (
    <footer className="border-t border-[hsl(var(--glass-border))] py-12 px-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
              <Zap className="w-3.5 h-3.5 text-primary" />
            </div>
            <span className="text-sm font-semibold text-foreground">{APP_NAME} <span className="text-muted-foreground font-normal">{APP_TAGLINE}</span></span>
          </div>
          <div className="flex items-center gap-6 text-xs text-muted-foreground">
            <Link to="/privacy" className="hover:text-foreground transition-colors">Privacy</Link>
            <Link to="/terms" className="hover:text-foreground transition-colors">Terms</Link>
            <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-foreground transition-colors">Contact</a>
            <span className="font-mono text-primary/60">v1.0.0-beta</span>
          </div>
        </div>
        <p className="text-center text-xs text-muted-foreground/60 mt-8">
          © {new Date().getFullYear()} {APP_NAME}. All rights reserved. {APP_NAME} is an AI assistant — always verify critical compliance decisions with certified professionals.
        </p>
      </div>
    </footer>
  );
}
