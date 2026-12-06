"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TEXT_SCENARIOS } from "@/lib/config/scenarios";

type ScenarioSelectProps = {
  value: string;
  onChange: (label: string) => void;
};

export function ScenarioSelect({ value, onChange }: ScenarioSelectProps) {
  return (
    <div className="grid gap-2">
      <label htmlFor="task" className="text-sm font-medium text-forest">
        Task
      </label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id="task" className="w-full">
          <SelectValue placeholder="Select a task" />
        </SelectTrigger>
        <SelectContent>
          {TEXT_SCENARIOS.map((scenario) => (
            <SelectItem key={scenario.label} value={scenario.label}>
              {scenario.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
