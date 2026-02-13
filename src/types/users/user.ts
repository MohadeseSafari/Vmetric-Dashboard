export type UserGender = "male" | "female" | string;

export type UserRole = "admin" | "moderator" | "user" | string;

export type SortOrder = "asc" | "desc";

export type UsersSortBy =
  | "firstName"
  | "lastName"
  | "age"
  | "email"
  | "username"
  | "birthDate";

export type UserFilterKey =
  | "gender"
  | "role"
  | "bloodGroup"
  | "eyeColor"
  | "age"
  | "firstName"
  | "lastName"
  | "username"
  | "email"
  | string;

export const DEFAULT_USERS_PAGE = 1;

export const DEFAULT_USERS_PAGE_SIZE = 10;

export const USERS_PAGE_SIZE_OPTIONS = [10, 20, 30, 50] as const;

export type UserHair = {
  color?: string;
  type?: string;
};

export type UserCoordinates = {
  lat?: number;
  lng?: number;
};

export type UserAddress = {
  address?: string;
  city?: string;
  state?: string;
  stateCode?: string;
  postalCode?: string;
  country?: string;
  coordinates?: UserCoordinates;
};

export type UserBank = {
  cardExpire?: string;
  cardNumber?: string;
  cardType?: string;
  currency?: string;
  iban?: string;
};

export type UserCompany = {
  department?: string;
  name?: string;
  title?: string;
  address?: UserAddress;
};

export type UserCrypto = {
  coin?: string;
  wallet?: string;
  network?: string;
};

export type User = {
  id: number;
  firstName: string;
  lastName: string;
  maidenName?: string;
  age?: number;
  gender?: UserGender;
  email?: string;
  phone?: string;
  username?: string;
  password?: string;
  birthDate?: string;
  image?: string;
  bloodGroup?: string;
  height?: number;
  weight?: number;
  eyeColor?: string;
  hair?: UserHair;
  ip?: string;
  address?: UserAddress;
  mac?: string;
  university?: string;
  bank?: UserBank;
  company?: UserCompany;
  ein?: string;
  ssn?: string;
  userAgent?: string;
  crypto?: UserCrypto;
  role?: UserRole;
  isDeleted?: boolean;
  deletedOn?: string;
};

export type UsersListResponse = {
  users: User[];
  total: number;
  skip: number;
  limit: number;
};

export type UsersSource =
  | "all"
  | "search"
  | "filter"
  | "search-client-filter"
  | "filter-client-filter";

export type UsersResponse = UsersListResponse & {
  source: UsersSource;
  serverFiltered: boolean;
};

export type UsersQueryParams = {
  q?: string;
  filterKey?: UserFilterKey;
  filterValue?: string;
  // Kept for compatibility with older filters using separate gender/role params.
  gender?: UserGender;
  role?: UserRole;
  page: number;
  pageSize: number;
  sortBy?: UsersSortBy;
  order?: SortOrder;
};

export type ListUsersParams = {
  limit: number;
  skip: number;
  sortBy?: UsersSortBy;
  order?: SortOrder;
};

export type SearchUsersParams = ListUsersParams & {
  q: string;
};

export type FilterUsersParams = ListUsersParams & {
  key: UserFilterKey;
  value: string;
};

export type CreateUserPayload = {
  firstName: string;
  lastName: string;
  maidenName?: string;
  age?: number;
  gender?: UserGender;
  email?: string;
  phone?: string;
  username?: string;
  password?: string;
  birthDate?: string;
  image?: string;
  bloodGroup?: string;
  height?: number;
  weight?: number;
  eyeColor?: string;
  company?: Pick<UserCompany, "name" | "title" | "department">;
  role?: UserRole;
};

export type UpdateUserPayload = Partial<CreateUserPayload>;

export type DeleteUserResponse = User & {
  isDeleted: boolean;
  deletedOn?: string;
};

export type UserPostReactions = {
  likes?: number;
  dislikes?: number;
};

export type UserPost = {
  id: number;
  title: string;
  body: string;
  tags?: string[];
  reactions?: number | UserPostReactions;
  views?: number;
  userId: number;
};

export type UserTodo = {
  id: number;
  todo: string;
  completed: boolean;
  userId: number;
};

export type UserCartProduct = {
  id: number;
  title: string;
  price: number;
  quantity: number;
  total: number;
  discountPercentage?: number;
  discountedTotal?: number;
  thumbnail?: string;
};

export type UserCart = {
  id: number;
  products: UserCartProduct[];
  total: number;
  discountedTotal?: number;
  userId: number;
  totalProducts: number;
  totalQuantity: number;
};

export type UserPostsResponse = {
  posts: UserPost[];
  total: number;
  skip: number;
  limit: number;
};

export type UserTodosResponse = {
  todos: UserTodo[];
  total: number;
  skip: number;
  limit: number;
};

export type UserCartsResponse = {
  carts: UserCart[];
  total: number;
  skip: number;
  limit: number;
};

export type UserSubresourceParams = {
  limit?: number;
  skip?: number;
  select?: string;
};

export type UserLoginPayload = {
  username: string;
  password: string;
  expiresInMins?: number;
};

export type UserLoginResponse = User & {
  accessToken: string;
  refreshToken?: string;
};
