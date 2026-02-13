import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import AdvancedSelect from "./advanced-select";

const meta: Meta<typeof AdvancedSelect> = {
  title: "UI/Advanced Select",
  component: AdvancedSelect
};

export default meta;

type Story = StoryObj<typeof AdvancedSelect>;

const items = [
  { value: "all", label: "All", group: "Common" },
  { value: "electronics", label: "Electronics", group: "Popular" },
  { value: "beauty", label: "Beauty", group: "Popular" },
  { value: "home-decoration", label: "Home Decoration", group: "Catalog" }
];

export const Default: Story = {
  render: () => {
    const [value, setValue] = useState<string | null>("all");

    return <AdvancedSelect value={value} onChange={(next) => setValue(Array.isArray(next) ? next[0] ?? "" : next)} items={items} />;
  }
};

