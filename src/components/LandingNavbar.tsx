import { Link } from "react-router-dom";
import { Zap } from "lucide-react";
import { SignedIn, SignedOut, UserButton } from "@clerk/clerk-react";
import { Button } from "@/components/ui/button";

const navLinks = [
  { label: "Home", to: "/" },
  { label: "Chat", to: "/chat" },
  { label: "HS Code Explorer", to: "/hs-explorer" },
  { label: "Upload", to: "/vault" },
  { label: "Settings", to: "/settings" },
];

export function LandingNavbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-card rounded-none border-t-0 border-x-0">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center glow-primary">
            <Zap className="w-4 h-4 text-primary-foreground" />
          </div>
          <div>
            <span className="text-sm font-bold text-foreground">Nirnaya</span>
            <span className="text-[10px] text-muted-foreground ml-1.5">Vidhi-AI</span>
          </div>
        </Link>

        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors rounded-lg hover:bg-[hsl(var(--glass-hover))]"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <SignedIn>
            <Button asChild variant="outline" size="sm" className="rounded-xl border-primary/30 text-primary hover:bg-primary/10 text-xs">
              <Link to="/compliance">Dashboard</Link>
            </Button>
            <UserButton appearance={{ elements: { avatarBox: "w-8 h-8 rounded-full border border-primary/30" } }} />
          </SignedIn>
          <SignedOut>
            <Button asChild variant="ghost" size="sm" className="text-xs text-muted-foreground">
              <Link to="/sign-in">Sign In</Link>
            </Button>
            <Button asChild size="sm" className="rounded-xl glow-primary text-xs">
              <Link to="/sign-up">Get Started</Link>
            </Button>
          </SignedOut>
        </div>
      </div>
    </nav>
  );
}
