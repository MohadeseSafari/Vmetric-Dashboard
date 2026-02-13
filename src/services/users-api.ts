import { resolvePagination } from "@/lib/helper";
import { endpointUrls } from "@/lib/endpointUrls";
import { apiClient, type ApiQueryParams } from "@/services/api-client";
import type {
  CreateUserPayload,
  DeleteUserResponse,
  FilterUsersParams,
  ListUsersParams,
  SearchUsersParams,
  SortOrder,
  UpdateUserPayload,
  User,
  UserCartsResponse,
  UserFilterKey,
  UserLoginPayload,
  UserLoginResponse,
  UserPostsResponse,
  UserSubresourceParams,
  UserTodosResponse,
  UsersListResponse,
  UsersQueryParams,
  UsersResponse,
  UsersSortBy
} from "@/types/users";

type UsersApiPath =
  | typeof endpointUrls.provider.users.root
  | typeof endpointUrls.provider.users.search
  | typeof endpointUrls.provider.users.filter;

type UpdateUserMethod = "PATCH" | "PUT";

type UpdateUserOptions = {
  method?: UpdateUserMethod;
  signal?: AbortSignal;
};

const DEFAULT_USERS_LIMIT = 10;

const DEFAULT_USERS_SKIP = 0;

function normalizeNumber(value: unknown, fallback = 0) {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return fallback;
  }
  return value;
}

function normalizeText(value: unknown, fallback = "") {
  if (typeof value !== "string") {
    return fallback;
  }
  return value;
}

function normalizeUser(raw: Partial<User>): User {
  return {
    ...raw,
    id: normalizeNumber(raw.id, 0),
    firstName: normalizeText(raw.firstName),
    lastName: normalizeText(raw.lastName)
  };
}

function normalizeUsersResponse(raw: Partial<UsersListResponse>): UsersListResponse {
  return {
    users: (raw.users ?? []).map((user) => normalizeUser(user)),
    total: normalizeNumber(raw.total, 0),
    skip: normalizeNumber(raw.skip, DEFAULT_USERS_SKIP),
    limit: normalizeNumber(raw.limit, DEFAULT_USERS_LIMIT)
  };
}

function normalizeUsersResult(
  raw: Partial<UsersListResponse>,
  source: UsersResponse["source"],
  serverFiltered: boolean
): UsersResponse {
  const normalized = normalizeUsersResponse(raw);
  return {
    ...normalized,
    source,
    serverFiltered
  };
}

function normalizeListParams(params: ListUsersParams): ListUsersParams {
  const limit = Math.max(1, Math.floor(params.limit ?? DEFAULT_USERS_LIMIT));
  const skip = Math.max(0, Math.floor(params.skip ?? DEFAULT_USERS_SKIP));

  return {
    ...params,
    limit,
    skip,
    order: params.sortBy ? params.order ?? "asc" : undefined
  };
}

function buildBaseListQuery(
  params: Pick<ListUsersParams, "limit" | "skip" | "sortBy" | "order">
): ApiQueryParams {
  return {
    limit: params.limit,
    skip: params.skip,
    sortBy: params.sortBy,
    order: params.sortBy ? params.order ?? "asc" : undefined
  };
}

function buildSearchQuery(params: SearchUsersParams): ApiQueryParams {
  return {
    ...buildBaseListQuery(params),
    q: params.q
  };
}

function buildFilterQuery(params: FilterUsersParams): ApiQueryParams {
  return {
    ...buildBaseListQuery(params),
    key: params.key,
    value: params.value
  };
}

function getFieldValue(user: User, path: string): unknown {
  return path
    .split(".")
    .filter(Boolean)
    .reduce<unknown>((currentValue, segment) => {
      if (typeof currentValue !== "object" || currentValue === null) {
        return undefined;
      }
      return (currentValue as Record<string, unknown>)[segment];
    }, user);
}

export function matchesUserFilter(user: User, key: string, value: string) {
  const expected = value.trim().toLowerCase();
  if (!expected) {
    return true;
  }

  const raw = getFieldValue(user, key);

  if (Array.isArray(raw)) {
    return raw.some((item) => String(item).toLowerCase().includes(expected));
  }

  if (typeof raw === "string") {
    return raw.toLowerCase().includes(expected);
  }

  if (typeof raw === "number" || typeof raw === "boolean") {
    return String(raw).toLowerCase() === expected;
  }

  return false;
}

export function matchesUserSearch(user: User, q: string) {
  const search = q.trim().toLowerCase();
  if (!search) {
    return true;
  }

  const fullName = `${user.firstName} ${user.lastName}`.trim().toLowerCase();
  const searchableValues = [
    fullName,
    user.firstName?.toLowerCase(),
    user.lastName?.toLowerCase(),
    user.maidenName?.toLowerCase(),
    user.email?.toLowerCase(),
    user.username?.toLowerCase(),
    user.phone?.toLowerCase(),
    user.company?.name?.toLowerCase(),
    user.company?.department?.toLowerCase(),
    user.company?.title?.toLowerCase(),
    user.address?.city?.toLowerCase(),
    user.address?.state?.toLowerCase(),
    user.role?.toLowerCase()
  ];

  return searchableValues.some((value) => value?.includes(search));
}

function paginateUsers(users: User[], skip: number, limit: number): UsersListResponse {
  return {
    users: users.slice(skip, skip + limit),
    total: users.length,
    skip,
    limit
  };
}

function resolveFilters(params: UsersQueryParams): Array<{ key: UserFilterKey; value: string }> {
  const filters: Array<{ key: UserFilterKey; value: string }> = [];
  const seen = new Set<string>();

  function appendFilter(key: UserFilterKey | undefined, value: string | undefined) {
    if (!key || !value) {
      return;
    }

    const normalizedKey = key.trim();
    const normalizedValue = value.trim();

    if (!normalizedKey || !normalizedValue) {
      return;
    }

    if (seen.has(normalizedKey)) {
      return;
    }

    seen.add(normalizedKey);
    filters.push({
      key: normalizedKey,
      value: normalizedValue
    });
  }

  appendFilter(params.filterKey, params.filterValue);
  appendFilter("gender", params.gender);
  appendFilter("role", params.role);

  return filters;
}

async function getUsersFromPath(
  path: UsersApiPath,
  params: ApiQueryParams,
  signal?: AbortSignal
) {
  const response = await apiClient.get<UsersListResponse>(path, {
    params,
    signal
  });

  return normalizeUsersResponse(response);
}

async function fetchAllFromSearch(
  q: string,
  sortBy: UsersSortBy | undefined,
  order: SortOrder | undefined,
  signal?: AbortSignal
) {
  const preview = await searchUsers(
    {
      q,
      limit: 1,
      skip: 0,
      sortBy,
      order
    },
    signal
  );

  if (preview.total <= 0) {
    return [] as User[];
  }

  const full = await searchUsers(
    {
      q,
      limit: preview.total,
      skip: 0,
      sortBy,
      order
    },
    signal
  );

  return full.users;
}

async function fetchAllFromSingleFilter(
  key: UserFilterKey,
  value: string,
  sortBy: UsersSortBy | undefined,
  order: SortOrder | undefined,
  signal?: AbortSignal
) {
  const preview = await filterUsers(
    {
      key,
      value,
      limit: 1,
      skip: 0,
      sortBy,
      order
    },
    signal
  );

  if (preview.total <= 0) {
    return [] as User[];
  }

  const full = await filterUsers(
    {
      key,
      value,
      limit: preview.total,
      skip: 0,
      sortBy,
      order
    },
    signal
  );

  return full.users;
}

export async function listUsers(params: ListUsersParams, signal?: AbortSignal) {
  const normalizedParams = normalizeListParams(params);
  return getUsersFromPath(
    endpointUrls.provider.users.root,
    buildBaseListQuery(normalizedParams),
    signal
  );
}

export async function searchUsers(params: SearchUsersParams, signal?: AbortSignal) {
  const normalizedParams = normalizeListParams(params);
  return getUsersFromPath(
    endpointUrls.provider.users.search,
    buildSearchQuery({
      ...normalizedParams,
      q: params.q.trim()
    }),
    signal
  );
}

export async function filterUsers(params: FilterUsersParams, signal?: AbortSignal) {
  const normalizedParams = normalizeListParams(params);
  return getUsersFromPath(
    endpointUrls.provider.users.filter,
    buildFilterQuery({
      ...normalizedParams,
      key: params.key,
      value: params.value.trim()
    }),
    signal
  );
}

export async function getUsers(
  params: UsersQueryParams,
  signal?: AbortSignal
): Promise<UsersResponse> {
  const q = params.q?.trim() || undefined;
  const filters = resolveFilters(params);
  const { skip, limit } = resolvePagination(params.page, params.pageSize, {
    defaultPage: 1,
    defaultPageSize: DEFAULT_USERS_LIMIT
  });
  const sortBy = params.sortBy;
  const order = sortBy ? params.order ?? "asc" : undefined;

  if (!q && filters.length === 0) {
    const data = await listUsers({ limit, skip, sortBy, order }, signal);
    return normalizeUsersResult(data, "all", true);
  }

  if (q && filters.length === 0) {
    const data = await searchUsers({ q, limit, skip, sortBy, order }, signal);
    return normalizeUsersResult(data, "search", true);
  }

  if (!q && filters.length === 1) {
    const [filter] = filters;
    const data = await filterUsers(
      {
        key: filter.key,
        value: filter.value,
        limit,
        skip,
        sortBy,
        order
      },
      signal
    );

    return normalizeUsersResult(data, "filter", true);
  }

  if (q) {
    const searchedUsers = await fetchAllFromSearch(q, sortBy, order, signal);
    const filtered = searchedUsers.filter((user) =>
      filters.every((filter) => matchesUserFilter(user, filter.key, filter.value))
    );

    return normalizeUsersResult(
      paginateUsers(filtered, skip, limit),
      "search-client-filter",
      false
    );
  }

  const [primaryFilter, ...remainingFilters] = filters;

  const primaryFilteredUsers = await fetchAllFromSingleFilter(
    primaryFilter.key,
    primaryFilter.value,
    sortBy,
    order,
    signal
  );

  const fullyFilteredUsers = primaryFilteredUsers.filter((user) =>
    remainingFilters.every((filter) => matchesUserFilter(user, filter.key, filter.value))
  );

  return normalizeUsersResult(
    paginateUsers(fullyFilteredUsers, skip, limit),
    "filter-client-filter",
    false
  );
}

export async function getUser(userId: number, signal?: AbortSignal) {
  return apiClient.get<User>(endpointUrls.provider.users.byId(userId), { signal });
}

export async function addUser(payload: CreateUserPayload, signal?: AbortSignal) {
  const response = await apiClient.post<User>(endpointUrls.provider.users.add, {
    body: payload,
    signal
  });

  return normalizeUser(response);
}

export async function updateUser(
  userId: number,
  payload: UpdateUserPayload,
  options?: UpdateUserOptions
) {
  const method = options?.method ?? "PATCH";

  const response =
    method === "PUT"
      ? await apiClient.put<User>(endpointUrls.provider.users.byId(userId), {
          body: payload,
          signal: options?.signal
        })
      : await apiClient.patch<User>(endpointUrls.provider.users.byId(userId), {
          body: payload,
          signal: options?.signal
        });

  return normalizeUser(response);
}

export async function deleteUser(userId: number, signal?: AbortSignal) {
  const response = await apiClient.delete<DeleteUserResponse>(endpointUrls.provider.users.byId(userId), {
    signal
  });

  return {
    ...normalizeUser(response),
    isDeleted: response.isDeleted === true,
    deletedOn: response.deletedOn
  } as DeleteUserResponse;
}

function buildSubresourceQuery(params?: UserSubresourceParams): ApiQueryParams {
  return {
    limit: params?.limit,
    skip: params?.skip,
    select: params?.select
  };
}

export async function getUserPosts(
  userId: number,
  params?: UserSubresourceParams,
  signal?: AbortSignal
) {
  return apiClient.get<UserPostsResponse>(endpointUrls.provider.users.postsByUserId(userId), {
    params: buildSubresourceQuery(params),
    signal
  });
}

export async function getUserTodos(
  userId: number,
  params?: UserSubresourceParams,
  signal?: AbortSignal
) {
  return apiClient.get<UserTodosResponse>(endpointUrls.provider.users.todosByUserId(userId), {
    params: buildSubresourceQuery(params),
    signal
  });
}

export async function getUserCarts(
  userId: number,
  params?: UserSubresourceParams,
  signal?: AbortSignal
) {
  return apiClient.get<UserCartsResponse>(endpointUrls.provider.users.cartsByUserId(userId), {
    params: buildSubresourceQuery(params),
    signal
  });
}

export async function loginUser(payload: UserLoginPayload, signal?: AbortSignal) {
  return apiClient.post<UserLoginResponse>(endpointUrls.provider.users.login, {
    body: payload,
    signal
  });
}

export async function getCurrentUser(
  accessToken: string,
  signal?: AbortSignal
) {
  return apiClient.get<User>(endpointUrls.provider.users.me, {
    signal,
    headers: {
      Authorization: `Bearer ${accessToken}`
    }
  });
}

export const getAllUsers = listUsers;

export const getUserById = getUser;

