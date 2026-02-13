"use client";

import ErrorState from "@/src/components/common/error-state";

type GamesErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function GamesErrorPage({ error, reset }: GamesErrorPageProps) {
  return (
    <ErrorState
      title="Could not load games"
      message={error.message || "We couldn't render this page. Please refresh and try again."}
      onRetry={reset}
    />
  );
}
