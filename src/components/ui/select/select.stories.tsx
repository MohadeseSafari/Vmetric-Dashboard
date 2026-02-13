import type { Meta, StoryObj } from "@storybook/react";
import { Select } from "./select";

const meta: Meta<typeof Select> = {
  title: "UI/Select",
  component: Select,
  args: {
    label: "Framework",
    placeholder: "Choose one",
    helperText: "Pick the one you use most.",
    children: (
      <>
        <option value="next">Next.js</option>
        <option value="remix">Remix</option>
        <option value="astro">Astro</option>
        <option value="svelte">SvelteKit</option>
      </>
    )
  }
};

export default meta;

type Story = StoryObj<typeof Select>;

export const Default: Story = {};

export const Variants: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      <Select {...args} variant="outline" label="Outline" />
      <Select {...args} variant="filled" label="Filled" />
      <Select {...args} variant="flushed" label="Flushed" />
    </div>
  )
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      <Select {...args} size="sm" label="Small" />
      <Select {...args} size="md" label="Medium" />
      <Select {...args} size="lg" label="Large" />
    </div>
  )
};

export const Multiple: Story = {
  args: {
    label: "Frameworks",
    helperText: "Select one or more options.",
    multiple: true,
    defaultValue: ["next", "astro"],
    placeholder: undefined
  }
};

