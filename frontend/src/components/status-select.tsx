"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DEMAND_STATUSES, type DemandStatus } from "@/lib/types";

interface StatusSelectProps {
  value: DemandStatus;
  onChange: (status: DemandStatus) => void;
  disabled?: boolean;
}

export function StatusSelect({ value, onChange, disabled }: StatusSelectProps) {
  return (
    <Select
      value={value}
      onValueChange={(next) => onChange(next as DemandStatus)}
      disabled={disabled}
    >
      <SelectTrigger className="h-8 w-[150px]" size="sm">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {DEMAND_STATUSES.map((status) => (
          <SelectItem key={status} value={status}>
            {status}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
