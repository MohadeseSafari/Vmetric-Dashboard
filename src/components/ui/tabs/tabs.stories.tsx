import type { Meta, StoryObj } from "@storybook/react";
import { Tabs } from "./tabs";

const meta: Meta<typeof Tabs> = {
  title: "UI/Tabs",
  component: Tabs
};

export default meta;

type Story = StoryObj<typeof Tabs>;

export const Default: Story = {
  args: {
    items: [
      {
        value: "overview",
        label: "Overview",
        content: <div className="rounded-lg border border-border p-4">Overview content</div>
      },
      {
        value: "details",
        label: "Details",
        content: <div className="rounded-lg border border-border p-4">Details content</div>
      }
    ]
  }
};

