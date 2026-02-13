"use client";

import { Select, type SelectProps } from "@/src/components/ui/select/select";

export type SelectDemoProps = SelectProps & {
  label?: string;
  options?: string[];
};

export default function SelectDemo({
  label = "Status",
  options = ["Backlog", "In Progress", "Done"],
  ...props
}: SelectDemoProps) {
  return (
    <div className="max-w-sm">
      <Select label={label} placeholder="Select an option" {...props}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </Select>
    </div>
  );
}


