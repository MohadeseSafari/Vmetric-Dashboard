import EmptyState from "@/src/components/common/empty-state";
import type { EmptyProps } from "./types";

export function Empty(props: EmptyProps) {
  return <EmptyState {...props} />;
}
