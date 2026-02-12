import { Construction } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function UnderDevelopmentBadge({ label = "Under Development" }: { label?: string }) {
  return (
    <Badge variant="outline" className="text-[10px] border-warning/30 text-warning bg-warning/10 gap-1">
      <Construction className="w-3 h-3" />
      {label}
    </Badge>
  );
}
