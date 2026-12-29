import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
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

/**
 * Enhanced Clerk Appearance Configuration
 *
 * FIXES:
 * 1. Ensures all modals are visible against dark background
 * 2. High contrast colors for better readability
 * 3. Proper z-index for modal overlays
 * 4. Visible OTP inputs and buttons
 * 5. Consistent theme across all Clerk components
 */
const clerkAppearance = {
  variables: {
    // Primary brand colors
    colorPrimary: "hsl(239, 84%, 67%)", // Vibrant purple
    colorNeutral: "white", // Borders and icons, light for a dark theme
    colorBackground: "hsl(228, 14%, 15%)", // Slightly lighter than app background
    colorForeground: "hsl(210, 40%, 98%)", // High contrast white
    colorMutedForeground: "hsl(215, 20%, 65%)", // Lighter muted text

    // Input fields - must be visible
    colorInput: "hsl(228, 14%, 12%)", // Dark but visible
    colorInputForeground: "hsl(210, 40%, 98%)", // White text

    // Border radius
    borderRadius: "0.75rem",

    // Status colors
    colorDanger: "hsl(0, 84%, 60%)",
    colorSuccess: "hsl(160, 84%, 39%)",
    colorWarning: "hsl(38, 92%, 50%)",

    // Typography
    fontSize: "0.875rem",
    fontFamily: "'Inter', system-ui, sans-serif",
    fontWeight: {
      normal: 400,
      medium: 500,
      bold: 600,
    },
  },
  elements: {
    // Modal container - CRITICAL for visibility
    modalBackdrop: [
      "bg-black/80", // Darker overlay
      "backdrop-blur-md", // Blur effect
      "!z-[9999]", // Ensure it's on top
    ].join(" "),

    modalContent: [
      "!z-[10000]", // Above backdrop
      "shadow-2xl",
      "shadow-black/60",
    ].join(" "),

    // Root container
    rootBox: [
      "mx-auto",
      "!z-[10000]", // Ensure visibility
    ].join(" "),

    // Main card - visible and elevated
    card: [
      "bg-[hsl(228,14%,15%)]", // Lighter than backdrop
      "border-2", // Thicker border
      "border-[hsl(239,84%,67%,0.3)]", // Purple tint
      "shadow-2xl",
      "shadow-purple-500/20", // Glow effect
      "rounded-2xl",
    ].join(" "),

    // Headers
    headerTitle: ["text-[hsl(210,40%,98%)]", "!font-bold", "!text-xl"].join(
      " ",
    ),

    headerSubtitle: ["text-[hsl(215,20%,65%)]", "!text-sm", "!mt-1"].join(" "),

    // Social buttons (Google, etc.)
    socialButtonsBlockButton: [
      "border-2",
      "border-[hsl(0,0%,100%,0.15)]",
      "bg-[hsl(228,14%,18%)]",
      "text-[hsl(210,40%,98%)]",
      "hover:bg-[hsl(228,14%,22%)]",
      "hover:border-[hsl(239,84%,67%,0.5)]",
      "transition-all",
      "!font-medium",
    ].join(" "),

    // Form elements
    formFieldLabel: [
      "text-[hsl(215,20%,70%)]",
      "!font-medium",
      "!text-xs",
      "!mb-1.5",
    ].join(" "),

    formFieldInput: [
      "bg-[hsl(228,14%,10%)]",
      "border-2",
      "border-[hsl(0,0%,100%,0.12)]",
      "text-[hsl(210,40%,98%)]",
      "focus:border-[hsl(239,84%,67%)]",
      "focus:ring-2",
      "focus:ring-[hsl(239,84%,67%,0.2)]",
      "!placeholder-[hsl(215,20%,45%)]", // Visible placeholder
      "transition-all",
    ].join(" "),

    // Primary button (Sign In, Continue, etc.)
    formButtonPrimary: [
      "bg-[hsl(239,84%,67%)]",
      "hover:bg-[hsl(239,84%,57%)]",
      "active:bg-[hsl(239,84%,47%)]",
      "text-white",
      "!font-semibold",
      "shadow-lg",
      "shadow-[hsl(239,84%,67%,0.3)]",
      "hover:shadow-xl",
      "hover:shadow-[hsl(239,84%,67%,0.4)]",
      "transition-all",
      "!h-11", // Taller button
    ].join(" "),

    // Links (Sign Up, Forgot Password, etc.)
    footerActionLink: [
      "text-[hsl(239,84%,67%)]",
      "hover:text-[hsl(239,84%,77%)]",
      "!font-medium",
      "underline-offset-4",
      "hover:underline",
    ].join(" "),

    // OTP Input - CRITICAL FIX
    otpCodeFieldInput: [
      "bg-[hsl(228,14%,10%)]",
      "border-2",
      "border-[hsl(0,0%,100%,0.2)]", // More visible border
      "text-[hsl(210,40%,98%)]",
      "!text-2xl", // Larger text
      "!font-bold",
      "focus:border-[hsl(239,84%,67%)]",
      "focus:ring-2",
      "focus:ring-[hsl(239,84%,67%,0.3)]",
    ].join(" "),

    // Alternative methods (Use another method, etc.)
    alternativeMethodsBlockButton: [
      "border-2",
      "border-[hsl(0,0%,100%,0.12)]",
      "text-[hsl(210,40%,98%)]",
      "hover:bg-[hsl(var(--glass-hover))]",
      "hover:border-[hsl(239,84%,67%,0.3)]",
      "!font-medium",
    ].join(" "),

    // Action links and buttons
    identityPreviewEditButton: [
      "text-[hsl(239,84%,67%)]",
      "hover:text-[hsl(239,84%,77%)]",
    ].join(" "),

    formFieldAction: [
      "text-[hsl(239,84%,67%)]",
      "hover:text-[hsl(239,84%,77%)]",
      "!font-medium",
    ].join(" "),

    // User button (top right avatar)
    userButtonPopoverCard: [
      "bg-[hsl(228,14%,12%)]",
      "border-2",
      "border-[hsl(0,0%,100%,0.15)]",
      "shadow-xl",
    ].join(" "),

    userButtonPopoverActionButton: [
      "hover:bg-[hsl(var(--glass-hover))]",
      "text-[hsl(210,40%,90%)]",
    ].join(" "),

    // Form field hints and errors
    formFieldSuccessText: "text-[hsl(160,84%,50%)]",
    formFieldErrorText: "text-[hsl(0,84%,65%)]",

    // Divider
    dividerLine: "bg-[hsl(0,0%,100%,0.1)]",
    dividerText: "text-[hsl(215,20%,60%)]",
  },
  options: {
    // Logo positioning
    logoPlacement: "inside" as const, // inside | outside | none

    // Social buttons position
    socialButtonsPlacement: "bottom" as const,

    // Show Clerk branding
    showOptionalFields: true,
  },
};

const App = () => (
  <ClerkProvider
    publishableKey={CLERK_PUBLISHABLE_KEY}
    appearance={clerkAppearance}
    // Additional props for better UX
    signInFallbackRedirectUrl="/hs-explorer"
    signUpFallbackRedirectUrl="/hs-explorer"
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
);

export default App;
