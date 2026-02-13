import { clientHttp } from "@/src/lib/http/axios.client";
import { endpointUrls } from "@/lib/endpointUrls";

export type UsersSortDirection = "asc" | "desc";

export type UsersTableParams = {
  pageNumber: number;
  pageSize: number;
  sortBy?: string;
  sortDir?: UsersSortDirection;
  search?: string;
};

export type UserTableRow = {
  id: number | string;
  name: string;
  email: string;
};

export type UsersTableResponse = {
  items: UserTableRow[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
};

type UsersApiRow = {
  id: number | string;
  name?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
};

type UsersApiResponse = {
  items?: UsersApiRow[];
  users?: UsersApiRow[];
  totalCount?: number;
  total?: number;
  pageNumber?: number;
  pageSize?: number;
};

function toUserRow(row: UsersApiRow): UserTableRow {
  const fullName = [row.firstName, row.lastName].filter(Boolean).join(" ").trim();

  return {
    id: row.id,
    name: row.name?.trim() || fullName || "Unknown user",
    email: row.email ?? "Unknown email"
  };
}

function toUsersTableResponse(
  data: UsersApiResponse,
  params: UsersTableParams
): UsersTableResponse {
  const list = data.items ?? data.users ?? [];
  const totalCount = data.totalCount ?? data.total ?? list.length;

  return {
    items: list.map(toUserRow),
    totalCount,
    pageNumber: data.pageNumber ?? params.pageNumber,
    pageSize: data.pageSize ?? params.pageSize
  };
}

export async function getUsersTable(
  params: UsersTableParams
): Promise<UsersTableResponse> {
  const { data } = await clientHttp.get<UsersApiResponse>(endpointUrls.provider.users.root, {
    params
  });
  return toUsersTableResponse(data, params);
}
