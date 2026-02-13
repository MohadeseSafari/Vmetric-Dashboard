export type RawgOrdering =
  | "-rating"
  | "rating"
  | "-released"
  | "released"
  | "name"
  | "-name"
  | "-metacritic"
  | "metacritic";

export type RawgViewMode = "table" | "grid";

export const DEFAULT_GAMES_PAGE = 1;
export const DEFAULT_GAMES_PAGE_SIZE = 12;
export const GAMES_PAGE_SIZE_OPTIONS = [12, 24, 36, 48] as const;
export const DEFAULT_GAMES_ORDERING: RawgOrdering = "-rating";

export type RawgNamedEntity = {
  id: number;
  name: string;
  slug: string;
};

export type RawgGenre = RawgNamedEntity & {
  games_count?: number;
  image_background?: string;
};

export type RawgTag = RawgNamedEntity & {
  games_count?: number;
  image_background?: string;
};

export type RawgPlatformRequirements = {
  minimum?: string;
  recommended?: string;
};

export type RawgPlatform = RawgNamedEntity & {
  games_count?: number;
  image_background?: string;
  year_start?: number | null;
  year_end?: number | null;
};

export type RawgParentPlatform = {
  platform: RawgPlatform;
};

export type RawgGamePlatform = {
  platform: RawgPlatform;
  released_at?: string;
  requirements_en?: RawgPlatformRequirements;
  requirements_ru?: RawgPlatformRequirements;
};

export type RawgScreenshot = {
  id: number;
  image: string;
  width?: number;
  height?: number;
  is_deleted?: boolean;
};

export type RawgGame = {
  id: number;
  slug: string;
  name: string;
  description?: string;
  description_raw?: string;
  released?: string;
  tba?: boolean;
  updated?: string;
  background_image?: string;
  background_image_additional?: string;
  website?: string;
  rating?: number;
  ratings_count?: number;
  metacritic?: number | null;
  genres?: RawgGenre[];
  tags?: RawgTag[];
  parent_platforms?: RawgParentPlatform[];
  platforms?: RawgGamePlatform[];
  short_screenshots?: RawgScreenshot[];
};

export type RawgPaginatedResponse<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

export type GameListResponse = RawgPaginatedResponse<RawgGame>;
export type GenresResponse = RawgPaginatedResponse<RawgGenre>;
export type ScreenshotsResponse = RawgPaginatedResponse<RawgScreenshot>;

export type RawgPlatformParent = {
  id: number;
  name: string;
  slug: string;
  platforms: RawgPlatform[];
};

export type PlatformsResponse = RawgPaginatedResponse<RawgPlatformParent>;

export type RawgGamesQueryParams = {
  q?: string;
  genre: string[];
  platform: string[];
  ordering?: RawgOrdering;
  page: number;
  pageSize: number;
};
