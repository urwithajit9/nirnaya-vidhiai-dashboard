import { MapPinOff } from "lucide-react";
import { Link } from "react-router-dom";
import { LogoMark } from "@/components/Logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <LogoMark className="mb-8" />
      <MapPinOff className="mb-3 size-7 text-muted-foreground" />
      <h1 className="text-2xl font-bold">There is no page at this address</h1>
      <p className="mt-2 text-sm text-muted-foreground">The link may be old or mistyped.</p>
      <Button asChild className="mt-6"><Link to="/">Go to the home page</Link></Button>
    </main>
  );
}
