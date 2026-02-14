"use client";

import { ArrowDown, ArrowUp, ArrowUpDown, Star } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ImageWithSkeleton from "@/src/components/common/image-with-skeleton";
import TableActions from "@/src/components/common/table-actions";
import { Badge } from "@/src/components/ui/badge/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/src/components/ui/table/table";
import { cn } from "@/lib/cn";
import { localizeHref } from "@/lib/navigation";
import type { RawgGame, RawgOrdering } from "@/types/games/rawg";

type GamesTableProps = {
  games: RawgGame[];
  ordering: RawgOrdering;
  onOrderingChange: (ordering: RawgOrdering) => void;
};

type SortColumn = "name" | "rating" | "released";

const SORT_ORDERING_MAP: Record<SortColumn, { asc: RawgOrdering; desc: RawgOrdering }> = {
  name: {
    asc: "name",
    desc: "-name"
  },
  rating: {
    asc: "rating",
    desc: "-rating"
  },
  released: {
    asc: "released",
    desc: "-released"
  }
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

  const visible = platforms.slice(0, 3);
  const remaining = platforms.length - visible.length;
  return remaining > 0 ? `${visible.join(", ")} +${remaining}` : visible.join(", ");
}

function getSortState(ordering: RawgOrdering, column: SortColumn) {
  const columnOrdering = SORT_ORDERING_MAP[column];

  if (ordering === columnOrdering.asc) {
    return "asc";
  }

  if (ordering === columnOrdering.desc) {
    return "desc";
  }

  return null;
}

function resolveSortIcon(ordering: RawgOrdering, column: SortColumn) {
  const state = getSortState(ordering, column);

  if (state === "asc") {
    return <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />;
  }

  if (state === "desc") {
    return <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />;
  }

  return <ArrowUpDown className="h-3.5 w-3.5 text-neutral-400" aria-hidden="true" />;
}

function getNextOrdering(ordering: RawgOrdering, column: SortColumn): RawgOrdering {
  const columnOrdering = SORT_ORDERING_MAP[column];
  const state = getSortState(ordering, column);

  if (state === "asc") {
    return columnOrdering.desc;
  }

  if (state === "desc") {
    return columnOrdering.asc;
  }

  if (column === "name") {
    return columnOrdering.asc;
  }

  return columnOrdering.desc;
}

function SortButton({
  label,
  column,
  ordering,
  onOrderingChange
}: {
  label: string;
  column: SortColumn;
  ordering: RawgOrdering;
  onOrderingChange: (ordering: RawgOrdering) => void;
}) {
  const state = getSortState(ordering, column);

  return (
    <button
      type="button"
      onClick={() => onOrderingChange(getNextOrdering(ordering, column))}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm transition-colors duration-150",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        state ? "text-foreground" : "text-neutral-500 hover:text-foreground"
      )}
      aria-label={`Sort by ${label.toLowerCase()}`}
      aria-pressed={Boolean(state)}
    >
      <span>{label}</span>
      {resolveSortIcon(ordering, column)}
    </button>
  );
}

export default function GamesTable({
  games,
  ordering,
  onOrderingChange
}: GamesTableProps) {
  const pathname = usePathname();
  const gamesBasePath = resolveGamesBasePath(pathname);

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <Table className="table-fixed">
        <TableHeader>
          <TableRow>
            <TableHead className="w-[36%]">
              <SortButton
                label="Name"
                column="name"
                ordering={ordering}
                onOrderingChange={onOrderingChange}
              />
            </TableHead>
            <TableHead className="w-[10%]">
              <SortButton
                label="Rating"
                column="rating"
                ordering={ordering}
                onOrderingChange={onOrderingChange}
              />
            </TableHead>
            <TableHead className="w-[14%]">
              <SortButton
                label="Released"
                column="released"
                ordering={ordering}
                onOrderingChange={onOrderingChange}
              />
            </TableHead>
            <TableHead className="w-[16%]">Genres</TableHead>
            <TableHead className="w-[18%]">Platforms</TableHead>
            <TableHead className="w-[6%] text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {games.map((game) => (
            <TableRow key={game.id}>
              <TableCell className="w-[36%]">
                <div className="flex items-center gap-3">
                  <ImageWithSkeleton
                    src={game.background_image}
                    alt={game.name}
                    width={56}
                    height={56}
                    containerClassName="h-14 w-14 rounded-md border border-border/70"
                    imageClassName="h-14 w-14 rounded-md object-cover"
                  />
                  <div className="min-w-0">
                    <Link
                      href={localizeHref(pathname, `${gamesBasePath}/${game.id}`)}
                    className="line-clamp-1 text-sm font-semibold text-foreground transition-colors duration-150 hover:text-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    {game.name}
                  </Link>
                  <p className="mt-1 line-clamp-1 text-xs text-neutral-500">{game.slug}</p>
                </div>
              </div>
            </TableCell>
            <TableCell className="w-[10%] whitespace-nowrap">
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground">
                <Star className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                {typeof game.rating === "number" ? game.rating.toFixed(1) : "N/A"}
              </span>
            </TableCell>
            <TableCell className="w-[14%] whitespace-nowrap">{formatDate(game.released)}</TableCell>
            <TableCell className="w-[16%]">
              <div className="flex flex-wrap gap-1.5 overflow-hidden">
                {(game.genres ?? []).slice(0, 2).map((genre) => (
                  <Badge key={genre.id} variant="secondary" className="font-normal">
                    {genre.name}
                  </Badge>
                ))}
                  {(game.genres?.length ?? 0) > 2 ? (
                    <Badge variant="outline">+{(game.genres?.length ?? 0) - 2}</Badge>
                  ) : null}
                  {(game.genres?.length ?? 0) === 0 ? (
                    <span className="text-sm text-neutral-500">N/A</span>
                  ) : null}
                </div>
              </TableCell>
              <TableCell className="w-[18%]">
                <span className="line-clamp-2 text-sm text-neutral-600 break-words">{formatPlatforms(game)}</span>
              </TableCell>
              <TableCell className="w-[6%] text-right whitespace-nowrap">
                <TableActions
                  viewHref={localizeHref(pathname, `${gamesBasePath}/${game.id}`)}
                  className="justify-end"
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}


