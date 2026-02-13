import type { Meta, StoryObj } from "@storybook/react";
import { Avatar } from "./avatar";

const meta: Meta<typeof Avatar> = {
  title: "UI/Avatar",
  component: Avatar,
  args: {
    name: "Alex Lee",
    src: "https://i.pravatar.cc/120?img=12"
  }
};

export default meta;

type Story = StoryObj<typeof Avatar>;

export const Default: Story = {};

export const BrokenSource: Story = {
  args: {
    src: "https://example.invalid/avatar.png"
  }
};

export const InitialsOnly: Story = {
  args: {
    src: undefined
  }
};

