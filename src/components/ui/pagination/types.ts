export type PaginationLayout = "default" | "table";
export type PageItem = number | "ellipsis";

export type PaginationProps = {
  page: number;
  pageSize: number;
  total: number;
  selectedCount?: number;
  pageSizeOptions?: readonly number[];
  disabled?: boolean;
  layout?: PaginationLayout;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  className?: string;
};
