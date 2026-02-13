import type { Meta, StoryObj } from "@storybook/react";
import { Separator } from "./separator";

const meta: Meta<typeof Separator> = {
  title: "UI/Separator",
  component: Separator
};

export default meta;

type Story = StoryObj<typeof Separator>;

export const Horizontal: Story = {
  render: () => (
    <div className="w-full max-w-md space-y-3">
      <p>Before</p>
      <Separator />
      <p>After</p>
    </div>
  )
};

export const Vertical: Story = {
  render: () => (
    <div className="flex h-16 items-center gap-3">
      <span>Left</span>
      <Separator orientation="vertical" className="h-10" />
      <span>Right</span>
    </div>
  )
};

