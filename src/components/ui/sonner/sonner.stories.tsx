import { toast } from "sonner";
import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "@/src/components/ui/button/button";
import { Toaster } from "./sonner";

const meta: Meta<typeof Toaster> = {
  title: "UI/Sonner",
  component: Toaster
};

export default meta;

type Story = StoryObj<typeof Toaster>;

export const Default: Story = {
  render: () => (
    <div>
      <Button onClick={() => toast.success("Action completed")}>Show toast</Button>
      <Toaster position="bottom-right" />
    </div>
  )
};


