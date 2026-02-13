import type { Meta, StoryObj } from "@storybook/react";
import SelectDemo from "./index";

const meta: Meta<typeof SelectDemo> = {
  title: "Common/Select Demo",
  component: SelectDemo,
  args: {
    label: "Team",
    options: ["Design", "Engineering", "Product", "Marketing"]
  }
};

export default meta;

type Story = StoryObj<typeof SelectDemo>;

export const Default: Story = {};
