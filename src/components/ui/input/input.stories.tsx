import type { Meta, StoryObj } from "@storybook/react";
import { Input } from "./input";

const meta: Meta<typeof Input> = {
  title: "UI/Input",
  component: Input,
  args: {
    label: "Email",
    placeholder: "you@example.com",
    helperText: "We will only use this to contact you.",
    variant: "outline"
  }
};

export default meta;

type Story = StoryObj<typeof Input>;

export const Default: Story = {};

export const Variants: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      <Input {...args} variant="outline" label="Outline" />
      <Input {...args} variant="filled" label="Filled" />
      <Input {...args} variant="flushed" label="Flushed" />
    </div>
  )
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      <Input {...args} size="sm" label="Small" />
      <Input {...args} size="md" label="Medium" />
      <Input {...args} size="lg" label="Large" />
    </div>
  )
};

