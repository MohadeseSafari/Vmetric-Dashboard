import type { Meta, StoryObj } from "@storybook/react";
import { Field } from "../field/field";
import { PasswordInput, PasswordStrengthMeter } from "./password-input";

const meta: Meta<typeof PasswordInput> = {
  title: "UI/PasswordInput",
  component: PasswordInput,
  args: {
    placeholder: "Enter your password",
  },
};

export default meta;

type Story = StoryObj<typeof PasswordInput>;

export const Default: Story = {
  render: (args) => (
    <Field label="Password">
      <PasswordInput {...args} />
    </Field>
  ),
};

export const Variants: Story = {
  render: (args) => (
    <div className="flex max-w-md flex-col gap-4">
      <Field label="Default">
        <PasswordInput {...args} />
      </Field>
      <Field label="Invalid" errorText="Password must be at least 8 characters." isInvalid>
        <PasswordInput {...args} />
      </Field>
      <Field label="Disabled">
        <PasswordInput {...args} isDisabled />
      </Field>
    </div>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex max-w-md flex-col gap-4">
      <Field label="Small">
        <PasswordInput {...args} size="sm" />
      </Field>
      <Field label="Medium">
        <PasswordInput {...args} size="md" />
      </Field>
      <Field label="Large">
        <PasswordInput {...args} size="lg" />
      </Field>
      <PasswordStrengthMeter value={3} />
    </div>
  ),
};


