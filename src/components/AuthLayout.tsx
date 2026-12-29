import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { APP_NAME } from "@/lib/constants";

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative isolate flex min-h-dvh flex-col items-center px-4 pb-10">
      <div aria-hidden="true" className="ledger absolute inset-0 -z-10" />
      <header className="flex h-16 w-full max-w-6xl items-center justify-between">
        <Link to="/" aria-label={`${APP_NAME} home`} className="rounded-lg"><Logo /></Link>
        <ThemeToggle />
      </header>
      <main className="flex w-full flex-1 flex-col items-center justify-center py-8">{children}</main>
    </div>
  );
}
