"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TEXT_SCENARIOS } from "@/lib/config/scenarios";

const TASK_LABELS: Record<string, string> = {
  "✍️ Write an email": "Write an email",
  "✍️ Small conversation with a chatbot": "Chat with a chatbot",
  "✍️ Write a 5-page report": "Write a 5-page report",
  "✍️ Assist application development": "Write code",
  "✍️ Re-write the Lord Of The Rings trilogy": "Rewrite a trilogy",
};

/** Scenario label without the Streamlit emoji prefix. */
export function taskLabel(label: string): string {
  return TASK_LABELS[label] ?? label;
}

type TaskSelectProps = {
  id: string;
  value: string;
  onChange: (label: string) => void;
  className?: string;
};

export function TaskSelect({ id, value, onChange, className }: TaskSelectProps) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger id={id} className={className}>
        <SelectValue placeholder="Select a task" />
      </SelectTrigger>
      <SelectContent>
        {TEXT_SCENARIOS.map((scenario) => (
          <SelectItem key={scenario.label} value={scenario.label}>
            {taskLabel(scenario.label)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
