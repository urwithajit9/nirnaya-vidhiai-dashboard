import { Link } from "react-router-dom";
import { Logo } from "@/components/Logo";
import { APP_NAME, CONTACT_EMAIL } from "@/lib/constants";

const linkStyle = "py-1 transition-colors hover:text-foreground";

export function LandingFooter() {
  return (
    <footer className="border-t border-border px-4 sm:px-6">
      <div className="mx-auto max-w-6xl space-y-8 py-10">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <Logo />
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground">
            <Link to="/privacy" className={linkStyle}>Privacy</Link>
            <Link to="/terms" className={linkStyle}>Terms</Link>
            <a href={`mailto:${CONTACT_EMAIL}`} className={linkStyle}>{CONTACT_EMAIL}</a>
          </nav>
        </div>
        <p className="max-w-3xl text-xs leading-relaxed text-muted-foreground">
          © {new Date().getFullYear()} {APP_NAME}, a beta service. Answers are information, not legal advice. {APP_NAME} is independent and is
          not connected with DGFT, CBIC or any other authority. Check the official source before you act.
        </p>
      </div>
    </footer>
  );
}
