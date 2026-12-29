import { ArrowDownToLine, ArrowUpFromLine } from "lucide-react";
import { Segmented } from "@/components/Segmented";
import type { ScheduleType } from "@/types/hs";

const OPTIONS = [
  { value: "import" as const, label: "Import", icon: ArrowDownToLine },
  { value: "export" as const, label: "Export", icon: ArrowUpFromLine },
];

export function FlowSwitch({ value, onChange }: { value: ScheduleType; onChange: (value: ScheduleType) => void }) {
  return <Segmented label="Trade direction" value={value} onChange={onChange} options={OPTIONS} />;
}
