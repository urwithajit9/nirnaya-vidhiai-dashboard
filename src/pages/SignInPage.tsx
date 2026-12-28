import { SignIn } from "@clerk/clerk-react";
import { motion } from "framer-motion";
import { Zap } from "lucide-react";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";

export default function SignInPage() {
  return (
    <div className="min-h-screen mesh-gradient flex items-center justify-center p-4 relative">
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-0" />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center gap-8 relative z-10"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center glow-primary">
            <Zap className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">{APP_NAME}</h1>
            <p className="text-xs text-muted-foreground">{APP_TAGLINE}</p>
          </div>
        </div>
        <SignIn
          routing="path"
          path="/sign-in"
          signUpUrl="/sign-up"
        />
      </motion.div>
    </div>
  );
}
