import type { Meta, StoryObj } from "@storybook/react";
import { Input } from "../input/input";
import { Field } from "./field";

const meta: Meta<typeof Field> = {
  title: "UI/Field",
  component: Field,
  args: {
    label: "Email",
    helperText: "We only use this for account notifications.",
  },
};

export default meta;

type Story = StoryObj<typeof Field>;

export const Default: Story = {
  render: (args) => (
    <Field {...args}>
      <Input placeholder="you@example.com" />
    </Field>
  ),
};

export const Variants: Story = {
  render: () => (
    <div className="flex max-w-md flex-col gap-4">
      <Field label="Email" helperText="Enter your work email.">
        <Input placeholder="name@company.com" />
      </Field>
      <Field label="Email" errorText="A valid email is required." isInvalid>
        <Input placeholder="name@company.com" />
      </Field>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex max-w-md flex-col gap-4">
      <Field label="Small">
        <Input size="sm" placeholder="Small input" />
      </Field>
      <Field label="Medium">
        <Input size="md" placeholder="Medium input" />
      </Field>
      <Field label="Large">
        <Input size="lg" placeholder="Large input" />
      </Field>
    </div>
  ),
};


