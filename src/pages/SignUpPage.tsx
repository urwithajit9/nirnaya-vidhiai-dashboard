import { SignUp } from "@clerk/clerk-react";
import { motion } from "framer-motion";
import { Zap } from "lucide-react";

export default function SignUpPage() {
  return (
    <div className="min-h-screen mesh-gradient flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center gap-8"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center glow-primary">
            <Zap className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">Nirnaya</h1>
            <p className="text-xs text-muted-foreground">powered by Vidhi-AI</p>
          </div>
        </div>
        <SignUp
          routing="path"
          path="/sign-up"
          signInUrl="/sign-in"
          appearance={{
            elements: {
              rootBox: "mx-auto",
              card: "bg-[hsl(var(--glass))] backdrop-blur-md border border-[hsl(var(--glass-border))] shadow-2xl",
            },
          }}
        />
      </motion.div>
    </div>
  );
}
