import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  buttonText?: string;
  onClick?: () => void;
}

export function EmptyState({ icon: Icon, title, description, buttonText, onClick }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-12 flex flex-col items-center justify-center text-center min-h-[300px]"
    >
      <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-primary/40" />
      </div>
      <h3 className="text-foreground font-semibold mb-1">{title}</h3>
      <p className="text-muted-foreground text-sm max-w-sm">{description}</p>
      {buttonText && onClick && (
        <Button onClick={onClick} className="mt-6 rounded-xl glow-primary">
          {buttonText}
        </Button>
      )}
    </motion.div>
  );
}
