import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import Pagination from "./pagination";

const meta: Meta<typeof Pagination> = {
  title: "UI/Pagination",
  component: Pagination
};

export default meta;

type Story = StoryObj<typeof Pagination>;

export const Default: Story = {
  render: () => {
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    return (
      <Pagination
        page={page}
        pageSize={pageSize}
        total={120}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
      />
    );
  }
};

