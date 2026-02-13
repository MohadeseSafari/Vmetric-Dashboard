import { endpointUrls } from "@/lib/endpointUrls";
import { loginProviderResponseSchema, loginRequestSchema } from "@/features/auth/api/auth-schemas";
import {
  invalidBodyResponse,
  readJsonBody,
  readProviderErrorMessage,
  requestProviderApi,
  setAuthCookies,
} from "@/features/auth/server/auth-server";
import { NextResponse, type NextRequest } from "next/server";

export const POST = async (request: NextRequest) => {
  const json = await readJsonBody(request);
  const parsedBody = loginRequestSchema.safeParse(json);

  if (!parsedBody.success) {
    return invalidBodyResponse(parsedBody.error);
  }

  const providerResponse = await requestProviderApi(endpointUrls.provider.auth.login, {
    method: "POST",
    body: JSON.stringify(parsedBody.data),
  });

  if (!providerResponse.ok) {
    const message = await readProviderErrorMessage(providerResponse, "Unable to sign in.");

    return NextResponse.json({ message }, { status: providerResponse.status });
  }

  const providerJson = await providerResponse.json();
  const parsedProviderResponse = loginProviderResponseSchema.safeParse(providerJson);

  if (!parsedProviderResponse.success) {
    return NextResponse.json({ message: "Invalid response from auth provider." }, { status: 502 });
  }

  const { accessToken, refreshToken, ...user } = parsedProviderResponse.data;
  const response = NextResponse.json({ user });

  setAuthCookies(response, {
    accessToken,
    refreshToken,
  });

  return response;
};
