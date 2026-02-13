import { SearchX } from "lucide-react";
import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "@/src/components/ui/button/button";
import { Empty } from "./empty";

const meta: Meta<typeof Empty> = {
  title: "UI/Empty",
  component: Empty,
  args: {
    title: "No results found",
    description: "Try adjusting your filters or search term.",
    icon: <SearchX className="h-5 w-5" />
  }
};

export default meta;

type Story = StoryObj<typeof Empty>;

export const Default: Story = {};

export const WithAction: Story = {
  args: {
    action: <Button variant="secondary">Clear filters</Button>
  }
};


