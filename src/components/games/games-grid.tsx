"use client";

import { ExternalLink, Star } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import ImageWithSkeleton from "@/src/components/common/image-with-skeleton";
import { Badge } from "@/src/components/ui/badge/badge";
import { Card } from "@/src/components/ui/card/card";
import { Button } from "@/src/components/ui/button/button";
import { localizeHref } from "@/lib/navigation";
import type { RawgGame } from "@/types/games/rawg";

type GamesGridProps = {
  games: RawgGame[];
};

function resolveGamesBasePath(pathname: string) {
  return pathname.includes("/dashboard/games") ? "/dashboard/games" : "/games";
}

function formatDate(value?: string) {
  if (!value) {
    return "N/A";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "N/A";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric"
  }).format(date);
}

function formatPlatforms(game: RawgGame) {
  const platforms = (game.parent_platforms ?? [])
    .map((entry) => entry.platform.name)
    .filter(Boolean);

  if (platforms.length === 0) {
    return "N/A";
  }

  const visible = platforms.slice(0, 2);
  const remaining = platforms.length - visible.length;
  return remaining > 0 ? `${visible.join(", ")} +${remaining}` : visible.join(", ");
}

export default function GamesGrid({ games }: GamesGridProps) {
  const pathname = usePathname();
  const router = useRouter();
  const gamesBasePath = resolveGamesBasePath(pathname);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-3">
      {games.map((game) => (
        <Card key={game.id} className="overflow-hidden border border-border p-0 shadow-sm">
          <ImageWithSkeleton
            src={game.background_image}
            alt={game.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1536px) 50vw, 33vw"
            containerClassName="aspect-[16/9] border-b border-border/70"
            imageClassName="object-cover"
          />

          <div className="space-y-3 p-4">
            <div className="space-y-1">
              <h3 className="line-clamp-1 text-sm font-semibold text-foreground">{game.name}</h3>
              <p className="line-clamp-1 text-xs text-neutral-500">{game.slug}</p>
            </div>

            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground">
                <Star className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                {typeof game.rating === "number" ? game.rating.toFixed(1) : "N/A"}
              </span>
              <span className="text-xs text-neutral-500">{formatDate(game.released)}</span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(game.genres ?? []).slice(0, 2).map((genre) => (
                <Badge key={genre.id} variant="secondary" className="font-normal">
                  {genre.name}
                </Badge>
              ))}
              {(game.genres?.length ?? 0) > 2 ? (
                <Badge variant="outline">+{(game.genres?.length ?? 0) - 2}</Badge>
              ) : null}
            </div>

            <p className="line-clamp-1 text-xs text-neutral-500">Platforms: {formatPlatforms(game)}</p>

            <Button
              variant="secondary"
              size="sm"
              className="w-full"
              rightIcon={<ExternalLink className="h-4 w-4" />}
              onClick={() =>
                router.push(localizeHref(pathname, `${gamesBasePath}/${game.id}`))
              }
            >
              Open details
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
}


