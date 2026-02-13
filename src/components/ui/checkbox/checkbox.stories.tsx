import type { Meta, StoryObj } from "@storybook/react";
import { Checkbox } from "./checkbox";

const meta: Meta<typeof Checkbox> = {
  title: "UI/Checkbox",
  component: Checkbox,
  args: {
    label: "I agree to the terms",
    helperText: "You can review the policy before submitting.",
    colorScheme: "brand",
    size: "md"
  }
};

export default meta;

type Story = StoryObj<typeof Checkbox>;

export const Default: Story = {};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      <Checkbox {...args} size="sm" label="Small" />
      <Checkbox {...args} size="md" label="Medium" />
      <Checkbox {...args} size="lg" label="Large" />
    </div>
  )
};

export const States: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      <Checkbox {...args} defaultChecked label="Checked" helperText={undefined} />
      <Checkbox {...args} isDisabled label="Disabled" helperText={undefined} />
      <Checkbox {...args} isDisabled defaultChecked label="Disabled checked" helperText={undefined} />
    </div>
  )
};

export const Validation: Story = {
  args: {
    label: "Accept privacy policy",
    helperText: undefined,
    errorText: "You need to accept to continue.",
    isInvalid: true
  }
};

