import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "next-themes";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import {
  ClerkProvider,
  Show,
  RedirectToSignIn,
} from "@clerk/react";
import { DashboardLayout } from "./components/DashboardLayout";
import LandingPage from "./pages/LandingPage";
import HSExplorerPage from "./pages/HSExplorerPage";
import ChatPage from "./pages/ChatPage";
import CompliancePage from "./pages/CompliancePage";
import DocumentsPage from "./pages/DocumentsPage";
import HistoryPage from "./pages/HistoryPage";
import SettingsPage from "./pages/SettingsPage";
import SystemStatusPage from "./pages/SystemStatusPage";
import SignInPage from "./pages/SignInPage";
import SignUpPage from "./pages/SignUpPage";
import { PrivacyPage, TermsPage } from "./pages/LegalPages";
import NotFound from "./pages/NotFound";

const CLERK_PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!CLERK_PUBLISHABLE_KEY) {
  throw new Error("Missing VITE_CLERK_PUBLISHABLE_KEY");
}

const queryClient = new QueryClient();

// Clerk reads the design tokens from index.css, so its forms follow the light and dark theme by themselves.
const clerkAppearance = {
  variables: {
    colorPrimary: "hsl(var(--saffron))",
    colorPrimaryForeground: "hsl(var(--saffron-foreground))",
    colorBackground: "hsl(var(--card))",
    colorForeground: "hsl(var(--foreground))",
    colorMuted: "hsl(var(--muted))",
    colorMutedForeground: "hsl(var(--muted-foreground))",
    colorNeutral: "hsl(var(--foreground))",
    colorInput: "hsl(var(--background))",
    colorInputForeground: "hsl(var(--foreground))",
    colorDanger: "hsl(var(--destructive))",
    colorSuccess: "hsl(var(--success))",
    colorWarning: "hsl(var(--warning))",
    colorRing: "hsl(var(--ring))",
    borderRadius: "0.75rem",
    fontFamily: "Manrope, system-ui, sans-serif",
  },
  elements: {
    // Bright saffron is too light for text.
    footerActionLink: "!text-primary",
    formFieldAction: "!text-primary",
    identityPreviewEditButton: "!text-primary",
  },
  options: {
    logoPlacement: "none" as const, // the page header already shows it
    socialButtonsPlacement: "top" as const,
  },
};

const App = () => (
  // index.html reads the same storage key before the first paint.
  <ThemeProvider attribute="class" defaultTheme="system" storageKey="nirnayo-theme" disableTransitionOnChange>
    <ClerkProvider
      publishableKey={CLERK_PUBLISHABLE_KEY}
      appearance={clerkAppearance}
      signInFallbackRedirectUrl="/chat"
      signUpFallbackRedirectUrl="/chat"
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
    >
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <div className="relative isolate">
              <Routes>
                {/* Public routes */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/privacy" element={<PrivacyPage />} />
                <Route path="/terms" element={<TermsPage />} />
                <Route path="/sign-in/*" element={<SignInPage />} />
                <Route path="/sign-up/*" element={<SignUpPage />} />

                {/* Protected dashboard routes */}
                <Route
                  element={
                    <>
                      <Show when="signed-in">
                        <DashboardLayout />
                      </Show>
                      <Show when="signed-out">
                        <RedirectToSignIn />
                      </Show>
                    </>
                  }
                >
                  <Route path="/hs-explorer" element={<HSExplorerPage />} />
                  <Route path="/chat" element={<ChatPage />} />
                  <Route path="/compliance" element={<CompliancePage />} />
                  <Route path="/documents" element={<DocumentsPage />} />
                  <Route path="/history" element={<HistoryPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route path="/system" element={<SystemStatusPage />} />
                </Route>
                <Route path="*" element={<NotFound />} />
              </Routes>
            </div>
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </ClerkProvider>
  </ThemeProvider>
);

export default App;
