import { endpointUrls } from "@/lib/endpointUrls";

export const endpointsUrls = {
  internal: endpointUrls.internal.auth,
  provider: endpointUrls.provider.auth
} as const;
