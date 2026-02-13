import { clientHttp } from "@/lib/http/axios.client";
import { endpointUrls } from "@/lib/endpointUrls";
import {
  authStatusResponseSchema,
  authUserSchema,
  loginRequestSchema,
  loginResponseSchema,
  refreshRequestSchema,
  type LoginRequest,
} from "./auth-schemas";

type RefreshOptions = {
  expiresInMins?: number;
};

const getRequest = async <T>(endpoint: string, parse: (value: unknown) => T): Promise<T> => {
  const { data } = await clientHttp.get(endpoint);
  return parse(data);
};

const postRequest = async <T>(endpoint: string, payload: unknown, parse: (value: unknown) => T): Promise<T> => {
  const { data } = await clientHttp.post(endpoint, payload);
  return parse(data);
};

export const authQueryKeys = {
  me: () => ["auth", "me"] as const,
};

export const login = async (values: LoginRequest) => {
  const payload = loginRequestSchema.parse(values);
  return postRequest(endpointUrls.internal.auth.login, payload, (data) => loginResponseSchema.parse(data));
};

export const me = async () => {
  return getRequest(endpointUrls.internal.auth.me, (data) => authUserSchema.parse(data));
};

export const refresh = async (options?: RefreshOptions) => {
  const payload = refreshRequestSchema.pick({ expiresInMins: true }).parse(options ?? {});
  return postRequest(endpointUrls.internal.auth.refresh, payload, (data) => authStatusResponseSchema.parse(data));
};

export const logout = async () => {
  return postRequest(endpointUrls.internal.auth.logout, {}, (data) => authStatusResponseSchema.parse(data));
};
