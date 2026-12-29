import { useState } from "react";
import { Show, UserButton } from "@clerk/react";
import { Menu } from "lucide-react";
import { Link } from "react-router-dom";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { APP_NAME } from "@/lib/constants";

const LINKS = [
  { label: "Policy chat", to: "/chat" },
  { label: "HS codes", to: "/hs-explorer" },
  { label: "Compliance report", to: "/compliance" },
];

export function LandingNavbar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 px-4 backdrop-blur-md sm:px-6">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2">
        <Link to="/" aria-label={`${APP_NAME} home`} className="rounded-lg"><Logo /></Link>

        <nav aria-label="Main" className="ml-6 hidden items-center gap-1 lg:flex">
          {LINKS.map((link) => (
            <Link key={link.to} to={link.to} className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <ThemeToggle />
          <Show when="signed-in">
            <Button asChild size="sm" className="hidden sm:inline-flex"><Link to="/chat">Open the app</Link></Button>
            <UserButton />
          </Show>
          <Show when="signed-out">
            <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex"><Link to="/sign-in">Sign in</Link></Button>
            <Button asChild size="sm" className="hidden sm:inline-flex"><Link to="/sign-up">Get started</Link></Button>
          </Show>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Open menu" className="lg:hidden"><Menu /></Button>
            </SheetTrigger>
            <SheetContent side="right" className="flex w-72 flex-col gap-1">
              <SheetTitle className="mb-4">Menu</SheetTitle>
              <SheetDescription className="sr-only">Pages on this site</SheetDescription>
              {LINKS.map((link) => (
                <Link key={link.to} to={link.to} onClick={close} className="rounded-lg px-3 py-2.5 font-medium hover:bg-accent">{link.label}</Link>
              ))}
              <div className="mt-4 grid gap-2">
                <Show when="signed-in">
                  <Button asChild><Link to="/chat" onClick={close}>Open the app</Link></Button>
                </Show>
                <Show when="signed-out">
                  <Button asChild><Link to="/sign-up" onClick={close}>Get started</Link></Button>
                  <Button asChild variant="outline"><Link to="/sign-in" onClick={close}>Sign in</Link></Button>
                </Show>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
