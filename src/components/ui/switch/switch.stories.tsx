import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Switch } from "./switch";

const meta: Meta<typeof Switch> = {
  title: "UI/Switch",
  component: Switch,
  args: {
    label: "Enable notifications",
    helperText: "Receive release updates and platform alerts.",
    colorScheme: "brand",
    size: "md"
  }
};

export default meta;

type Story = StoryObj<typeof Switch>;

export const Default: Story = {};

function SwitchFormExamples() {
  const [isDigestEnabled, setIsDigestEnabled] = useState(true);

  return (
    <div className="grid gap-6">
      <form className="grid gap-3 rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-700 dark:bg-neutral-900">
        <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
          Uncontrolled
        </h3>
        <Switch
          name="marketingEmails"
          defaultChecked
          label="Marketing emails"
          helperText="Starts checked and updates without local React state."
          colorScheme="brand"
        />
      </form>

      <form className="grid gap-3 rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-700 dark:bg-neutral-900">
        <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">Controlled</h3>
        <Switch
          checked={isDigestEnabled}
          onCheckedChange={setIsDigestEnabled}
          label="Weekly product digest"
          helperText="Driven by `checked` + `onCheckedChange`."
          colorScheme="brand"
        />
        <p className="text-xs text-neutral-500 dark:text-neutral-400">
          Current state: {isDigestEnabled ? "Enabled" : "Disabled"}
        </p>
      </form>
    </div>
  );
}

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      <Switch {...args} size="sm" label="Small" />
      <Switch {...args} size="md" label="Medium" />
      <Switch {...args} size="lg" label="Large" />
    </div>
  )
};

export const States: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      <Switch {...args} defaultChecked label="Checked" helperText={undefined} />
      <Switch {...args} isDisabled label="Disabled" helperText={undefined} />
      <Switch {...args} isDisabled defaultChecked label="Disabled checked" helperText={undefined} />
    </div>
  )
};

export const Validation: Story = {
  args: {
    label: "Accept changes",
    helperText: undefined,
    errorText: "You must accept to continue.",
    isInvalid: true
  }
};

export const FormUsage: Story = {
  render: () => <SwitchFormExamples />
};

