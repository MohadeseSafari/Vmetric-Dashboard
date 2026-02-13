import { authStatusResponseSchema } from "@/features/auth/api/auth-schemas";
import { endpointUrls } from "@/lib/endpointUrls";
import { clientHttp } from "@/lib/http/axios.client";

export const authQueryKeys = {
  me: () => ["auth", "me"] as const
};

export async function logout() {
  const { data } = await clientHttp.post(endpointUrls.internal.auth.logout, {});
  return authStatusResponseSchema.parse(data);
}
