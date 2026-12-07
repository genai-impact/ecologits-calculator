"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { COUNTRY_CODES } from "@/lib/config/countries";

type ZoneSelectProps = {
  id: string;
  value: string;
  onChange: (zone: string) => void;
  className?: string;
};

export function ZoneSelect({ id, value, onChange, className }: ZoneSelectProps) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger id={id} className={className}>
        <SelectValue placeholder="Select a location" />
      </SelectTrigger>
      <SelectContent>
        {COUNTRY_CODES.map((country) => (
          <SelectItem key={country.code} value={country.code}>
            {/* The globe emoji stays in the shared data for Streamlit parity. */}
            {country.code === "WOR" ? "World average" : country.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
