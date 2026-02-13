"use client";

import {
  ArrowLeft,
  ChevronRight,
  ExternalLink,
  MonitorSmartphone,
  RefreshCcw,
  Star
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo } from "react";
import ErrorState from "@/src/components/common/error-state";
import ImageWithSkeleton from "@/src/components/common/image-with-skeleton";
import { Badge } from "@/src/components/ui/badge/badge";
import { Button } from "@/src/components/ui/button/button";
import { Card } from "@/src/components/ui/card/card";
import { Empty } from "@/src/components/ui/empty/empty";
import { Separator } from "@/src/components/ui/separator/separator";
import { Skeleton } from "@/src/components/ui/skeleton/skeleton";
import { localizeHref } from "@/lib/navigation";
import { useGameQuery, useGameScreenshotsQuery } from "@/hooks/use-game-query";
import type { RawgGamePlatform } from "@/types/games/rawg";

type GameDetailsPageClientProps = {
  gameId: number;
};

function resolveGamesBasePath(pathname: string) {
  return pathname.includes("/dashboard/games") ? "/dashboard/games" : "/games";
}

function formatDate(value?: string) {
  if (!value) {
    return "Unknown";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Unknown";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric"
  }).format(date);
}

function stripHtml(value?: string) {
  if (!value) {
    return "";
  }

  return value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function resolveDescription(descriptionRaw?: string, description?: string) {
  const plainDescription = descriptionRaw?.trim() || stripHtml(description);
  if (!plainDescription) {
    return "No description available for this game.";
  }

  return plainDescription;
}

function resolvePlatformRequirements(platform: RawgGamePlatform) {
  const requirements = platform.requirements_en ?? platform.requirements_ru;

  if (!requirements) {
    return null;
  }

  return {
    minimum: requirements.minimum?.trim() || null,
    recommended: requirements.recommended?.trim() || null
  };
}

function GameDetailsSkeleton() {
  return (
    <section className="space-y-5">
      <Skeleton className="h-5 w-56" />
      <div className="flex items-center justify-between gap-2">
        <Skeleton className="h-9 w-36" />
        <Skeleton className="h-9 w-28" />
      </div>

      <Card className="overflow-hidden border border-border p-0 shadow-sm">
        <Skeleton className="aspect-[21/8] w-full rounded-none" />
      </Card>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)]">
        <Card className="space-y-4 border border-border p-5">
          <Skeleton className="h-7 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-24 w-full rounded-lg" />
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton key={index} className="h-6 w-20 rounded-full" />
            ))}
          </div>
          <Skeleton className="h-44 w-full rounded-lg" />
        </Card>

        <Card className="space-y-4 border border-border p-5">
          <Skeleton className="h-6 w-40" />
          <div className="space-y-3">
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="h-16 w-full rounded-lg" />
            ))}
          </div>
          <Separator />
          <Skeleton className="h-6 w-36" />
          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="aspect-[16/9] w-full rounded-lg" />
            ))}
          </div>
        </Card>
      </div>
    </section>
  );
}

type GameDetailsErrorStateProps = {
  message?: string;
  onRetry: () => void;
};

function GameDetailsErrorState({ message, onRetry }: GameDetailsErrorStateProps) {
  return (
    <ErrorState
      title="Could not load game details"
      message={message || "Please try again. If this persists, verify your RAWG API setup."}
      onRetry={onRetry}
    />
  );
}

type GameDetailsEmptyStateProps = {
  href: string;
  title: string;
  description: string;
};

function GameDetailsEmptyState({ href, title, description }: GameDetailsEmptyStateProps) {
  return (
    <Empty
      title={title}
      description={description}
      action={
        <Link
          href={href}
          className="inline-flex h-9 items-center justify-center rounded-lg border border-neutral-300 bg-white px-4 text-sm font-medium text-neutral-800 shadow-sm transition-colors duration-200 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          Back to games
        </Link>
      }
    />
  );
}

export default function GameDetailsPageClient({ gameId }: GameDetailsPageClientProps) {
  const pathname = usePathname();
  const gamesBasePath = resolveGamesBasePath(pathname);
  const gamesHref = localizeHref(pathname, gamesBasePath);

  const gameQuery = useGameQuery(gameId, {
    meta: {
      toastError: false
    }
  });

  const screenshotsQuery = useGameScreenshotsQuery(gameId, {
    meta: {
      toastError: false
    }
  });

  const game = gameQuery.data ?? null;

  const screenshots = useMemo(() => screenshotsQuery.data?.results ?? [], [screenshotsQuery.data]);
  const description = resolveDescription(game?.description_raw, game?.description);
  const platforms = game?.platforms ?? [];
  const tags = game?.tags ?? [];
  const genres = game?.genres ?? [];

  const isInitialLoading = gameQuery.isLoading && !gameQuery.data;
  const isInitialError = gameQuery.isError && !gameQuery.data;

  if (!Number.isInteger(gameId) || gameId < 1) {
    return (
      <section className="space-y-5">
        <GameDetailsEmptyState
          href={gamesHref}
          title="Invalid game id"
          description="The selected game identifier is invalid."
        />
      </section>
    );
  }

  if (isInitialLoading) {
    return <GameDetailsSkeleton />;
  }

  if (isInitialError) {
    return (
      <GameDetailsErrorState
        message={gameQuery.error instanceof Error ? gameQuery.error.message : undefined}
        onRetry={() => gameQuery.refetch()}
      />
    );
  }

  if (!game) {
    return (
      <section className="space-y-5">
        <GameDetailsEmptyState
          href={gamesHref}
          title="Game not found"
          description="This game no longer exists or could not be loaded."
        />
      </section>
    );
  }

  return (
    <section className="space-y-5">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1 text-xs text-neutral-500">
          <li className="flex items-center gap-1">
            <Link
              href={gamesHref}
              className="rounded-sm transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Games
            </Link>
          </li>
          <li className="flex items-center gap-1">
            <ChevronRight className="h-3.5 w-3.5 text-neutral-400" aria-hidden="true" />
            <span className="line-clamp-1 text-neutral-500">{game.name}</span>
          </li>
        </ol>
      </nav>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={gamesHref}
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 text-sm font-medium text-neutral-800 shadow-sm transition-colors duration-200 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to games
        </Link>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => gameQuery.refetch()}
          loading={gameQuery.isFetching}
          leftIcon={<RefreshCcw className="h-4 w-4" />}
        >
          Refresh details
        </Button>
      </div>

      <Card className="relative overflow-hidden border border-border p-0 shadow-sm">
        <ImageWithSkeleton
          src={game.background_image}
          alt={game.name}
          fill
          sizes="(max-width: 1536px) 100vw, 70vw"
          containerClassName="aspect-[21/8]"
          imageClassName="object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 z-20 flex flex-col gap-3 p-5 text-white sm:p-6">
          <h1 className="max-w-4xl text-2xl font-semibold tracking-tight sm:text-3xl">{game.name}</h1>
          <div className="flex flex-wrap items-center gap-3 text-sm text-white/90">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/35 px-2.5 py-1">
              <Star className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
              {typeof game.rating === "number" ? game.rating.toFixed(1) : "N/A"}
            </span>
            <span className="rounded-full bg-black/35 px-2.5 py-1">
              Released: {formatDate(game.released)}
            </span>
            {typeof game.metacritic === "number" ? (
              <span className="rounded-full bg-black/35 px-2.5 py-1">
                Metacritic: {game.metacritic}
              </span>
            ) : null}
          </div>
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)]">
        <Card className="space-y-5 border border-border p-5 shadow-sm">
          <div className="space-y-2">
            <h2 className="text-lg font-semibold text-foreground">Overview</h2>
            <p className="text-sm leading-relaxed text-neutral-600">{description}</p>
          </div>

          {game.website ? (
            <div>
              <Button
                variant="secondary"
                size="sm"
                rightIcon={<ExternalLink className="h-4 w-4" />}
                onClick={() => window.open(game.website, "_blank", "noopener,noreferrer")}
              >
                Visit website
              </Button>
            </div>
          ) : null}

          <Separator />

          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">Genres</h3>
            <div className="flex flex-wrap gap-2">
              {genres.length > 0 ? (
                genres.map((genre) => (
                  <Badge key={genre.id} variant="secondary" className="font-normal">
                    {genre.name}
                  </Badge>
                ))
              ) : (
                <p className="text-sm text-neutral-500">No genres available.</p>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">Tags</h3>
            <div className="flex flex-wrap gap-2">
              {tags.length > 0 ? (
                tags.slice(0, 16).map((tag) => (
                  <Badge key={tag.id} variant="outline" className="font-normal">
                    {tag.name}
                  </Badge>
                ))
              ) : (
                <p className="text-sm text-neutral-500">No tags available.</p>
              )}
            </div>
          </div>
        </Card>

        <Card className="space-y-5 border border-border p-5 shadow-sm">
          <div className="space-y-3">
            <h2 className="inline-flex items-center gap-2 text-lg font-semibold text-foreground">
              <MonitorSmartphone className="h-4 w-4" aria-hidden="true" />
              Platforms
            </h2>

            {platforms.length > 0 ? (
              <div className="space-y-3">
                {platforms.map((platformEntry) => {
                  const requirements = resolvePlatformRequirements(platformEntry);

                  return (
                    <div
                      key={platformEntry.platform.id}
                      className="rounded-lg border border-border bg-muted/20 p-3"
                    >
                      <p className="text-sm font-semibold text-foreground">{platformEntry.platform.name}</p>
                      {requirements ? (
                        <div className="mt-2 space-y-1 text-xs text-neutral-600">
                          {requirements.minimum ? (
                            <p>
                              <span className="font-medium text-neutral-700">Minimum:</span>{" "}
                              {requirements.minimum}
                            </p>
                          ) : null}
                          {requirements.recommended ? (
                            <p>
                              <span className="font-medium text-neutral-700">Recommended:</span>{" "}
                              {requirements.recommended}
                            </p>
                          ) : null}
                          {!requirements.minimum && !requirements.recommended ? (
                            <p className="text-neutral-500">No requirements listed.</p>
                          ) : null}
                        </div>
                      ) : (
                        <p className="mt-2 text-xs text-neutral-500">No requirements listed.</p>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-neutral-500">No platforms available.</p>
            )}
          </div>

          <Separator />

          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-foreground">Screenshots</h2>
            {screenshotsQuery.isLoading ? (
              <div className="grid grid-cols-2 gap-3">
                {Array.from({ length: 4 }, (_, index) => (
                  <Skeleton key={index} className="aspect-[16/9] w-full rounded-lg" />
                ))}
              </div>
            ) : screenshots.length > 0 ? (
              <div className="grid grid-cols-2 gap-3">
                {screenshots.slice(0, 6).map((screenshot) => (
                  <ImageWithSkeleton
                    key={screenshot.id}
                    src={screenshot.image}
                    alt={`${game.name} screenshot`}
                    fill
                    sizes="(max-width: 768px) 50vw, 320px"
                    containerClassName="aspect-[16/9] rounded-lg border border-border/70"
                    imageClassName="object-cover"
                  />
                ))}
              </div>
            ) : (
              <p className="text-sm text-neutral-500">No screenshots available.</p>
            )}
          </div>
        </Card>
      </div>
    </section>
  );
}


