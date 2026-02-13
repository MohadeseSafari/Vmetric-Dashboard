import type { Meta, StoryObj } from "@storybook/react";
import VirtualList from "./virtual-list";

const meta: Meta<typeof VirtualList> = {
  title: "UI/Virtual List",
  component: VirtualList
};

export default meta;

type Story = StoryObj<typeof VirtualList>;

export const Default: Story = {
  render: () => (
    <VirtualList
      height={220}
      rows={Array.from({ length: 40 }, (_, index) => ({
        key: `row-${index + 1}`,
        content: (
          <div className="rounded-md border border-border bg-background px-3 py-2 text-sm">
            Row {index + 1}
          </div>
        ),
        size: 40
      }))}
    />
  )
};

