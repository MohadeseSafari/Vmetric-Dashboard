import { endpointUrls } from "@/lib/endpointUrls";
import { authStatusResponseSchema, refreshProviderResponseSchema, refreshRequestSchema } from "@/features/auth/api/auth-schemas";
import {
  authCookieNames,
  invalidBodyResponse,
  readJsonBody,
  readProviderErrorMessage,
  requestProviderApi,
  setAuthCookies,
} from "@/features/auth/server/auth-server";
import { NextResponse, type NextRequest } from "next/server";

export const POST = async (request: NextRequest) => {
  const json = await readJsonBody(request);
  const parsedBody = refreshRequestSchema.safeParse(json ?? {});

  if (!parsedBody.success) {
    return invalidBodyResponse(parsedBody.error);
  }

  const refreshTokenFromCookie = request.cookies.get(authCookieNames.refreshToken)?.value;
  const refreshToken = refreshTokenFromCookie ?? parsedBody.data.refreshToken;

  if (!refreshToken) {
    return NextResponse.json({ message: "Missing refresh token." }, { status: 401 });
  }

  const providerRequestBody =
    parsedBody.data.expiresInMins === undefined ? { refreshToken } : { refreshToken, expiresInMins: parsedBody.data.expiresInMins };

  const providerResponse = await requestProviderApi(endpointUrls.provider.auth.refresh, {
    method: "POST",
    body: JSON.stringify(providerRequestBody),
  });

  if (!providerResponse.ok) {
    const message = await readProviderErrorMessage(providerResponse, "Unable to refresh session.");

    return NextResponse.json({ message }, { status: providerResponse.status });
  }

  const providerJson = await providerResponse.json();
  const parsedProviderResponse = refreshProviderResponseSchema.safeParse(providerJson);

  if (!parsedProviderResponse.success) {
    return NextResponse.json({ message: "Invalid response from auth provider." }, { status: 502 });
  }

  const response = NextResponse.json(authStatusResponseSchema.parse({ status: "ok" }));

  setAuthCookies(response, {
    accessToken: parsedProviderResponse.data.accessToken,
    refreshToken: parsedProviderResponse.data.refreshToken,
  });

  return response;
};
