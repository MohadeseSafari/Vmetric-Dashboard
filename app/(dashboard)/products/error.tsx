"use client";

import ErrorState from "@/src/components/common/error-state";

type ProductsErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ProductsErrorPage({ error, reset }: ProductsErrorPageProps) {
  return (
    <ErrorState
      title="Could not load products"
      message={error.message || "We couldn't render this page. Please refresh and try again."}
      onRetry={reset}
    />
  );
}

