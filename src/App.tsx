import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ClerkProvider, SignedIn, SignedOut, RedirectToSignIn } from "@clerk/clerk-react";
import { DashboardLayout } from "./components/DashboardLayout";
import LandingPage from "./pages/LandingPage";
import CompliancePage from "./pages/CompliancePage";
import HSExplorerPage from "./pages/HSExplorerPage";
import VaultPage from "./pages/VaultPage";
import ChatPage from "./pages/ChatPage";
import HistoryPage from "./pages/HistoryPage";
import SystemStatusPage from "./pages/SystemStatusPage";
import SettingsPage from "./pages/SettingsPage";
import SignInPage from "./pages/SignInPage";
import SignUpPage from "./pages/SignUpPage";
import NotFound from "./pages/NotFound";

const CLERK_PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!CLERK_PUBLISHABLE_KEY) {
  throw new Error("Missing VITE_CLERK_PUBLISHABLE_KEY");
}

const queryClient = new QueryClient();

const clerkAppearance = {
  variables: {
    colorPrimary: "hsl(239, 84%, 67%)",
    colorBackground: "hsl(228, 14%, 12%)",
    colorText: "hsl(210, 40%, 96%)",
    colorTextSecondary: "hsl(215, 20%, 55%)",
    colorInputBackground: "hsl(228, 14%, 8%)",
    colorInputText: "hsl(210, 40%, 96%)",
    borderRadius: "0.75rem",
    colorDanger: "hsl(0, 84%, 60%)",
    colorSuccess: "hsl(160, 84%, 39%)",
  },
  elements: {
    rootBox: "mx-auto",
    card: "bg-[hsl(228,14%,10%)] border border-[hsl(0,0%,100%,0.12)] shadow-2xl shadow-black/40",
    headerTitle: "text-[hsl(210,40%,96%)]",
    headerSubtitle: "text-[hsl(215,20%,55%)]",
    socialButtonsBlockButton: "border-[hsl(0,0%,100%,0.1)] bg-[hsl(228,14%,14%)] text-[hsl(210,40%,96%)] hover:bg-[hsl(228,14%,18%)]",
    formFieldLabel: "text-[hsl(215,20%,55%)]",
    formFieldInput: "bg-[hsl(228,14%,8%)] border-[hsl(0,0%,100%,0.1)] text-[hsl(210,40%,96%)]",
    formButtonPrimary: "bg-[hsl(239,84%,67%)] hover:bg-[hsl(239,84%,57%)] text-white shadow-lg",
    footerActionLink: "text-[hsl(239,84%,67%)] hover:text-[hsl(239,84%,77%)]",
    identityPreviewEditButton: "text-[hsl(239,84%,67%)]",
    formFieldAction: "text-[hsl(239,84%,67%)]",
    otpCodeFieldInput: "bg-[hsl(228,14%,8%)] border-[hsl(0,0%,100%,0.15)] text-[hsl(210,40%,96%)]",
    alternativeMethodsBlockButton: "border-[hsl(0,0%,100%,0.1)] text-[hsl(210,40%,96%)]",
    modalBackdrop: "bg-black/60 backdrop-blur-sm",
    modalContent: "z-[1000]",
  },
};

const App = () => (
  <ClerkProvider publishableKey={CLERK_PUBLISHABLE_KEY} appearance={clerkAppearance}>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <div className="relative isolate">
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/sign-in/*" element={<SignInPage />} />
              <Route path="/sign-up/*" element={<SignUpPage />} />

              {/* Protected dashboard routes */}
              <Route
                element={
                  <>
                    <SignedIn>
                      <DashboardLayout />
                    </SignedIn>
                    <SignedOut>
                      <RedirectToSignIn />
                    </SignedOut>
                  </>
                }
              >
                <Route path="/compliance" element={<CompliancePage />} />
                <Route path="/hs-explorer" element={<HSExplorerPage />} />
                <Route path="/vault" element={<VaultPage />} />
                <Route path="/chat" element={<ChatPage />} />
                <Route path="/history" element={<HistoryPage />} />
                <Route path="/system" element={<SystemStatusPage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </div>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </ClerkProvider>
);

export default App;
