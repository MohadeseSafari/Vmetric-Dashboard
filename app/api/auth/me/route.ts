import { endpointUrls } from "@/lib/endpointUrls";
import { authUserSchema } from "@/features/auth/api/auth-schemas";
import { authCookieNames, readProviderErrorMessage, requestProviderApi } from "@/features/auth/server/auth-server";
import { NextResponse, type NextRequest } from "next/server";

export const GET = async (request: NextRequest) => {
  const accessToken =
    request.cookies.get(authCookieNames.accessToken)?.value ??
    request.cookies.get(authCookieNames.token)?.value;

  if (!accessToken) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  const providerResponse = await requestProviderApi(endpointUrls.provider.auth.me, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!providerResponse.ok) {
    const message = await readProviderErrorMessage(providerResponse, "Unable to load current user.");

    return NextResponse.json({ message }, { status: providerResponse.status });
  }

  const providerJson = await providerResponse.json();
  const parsedProviderResponse = authUserSchema.safeParse(providerJson);

  if (!parsedProviderResponse.success) {
    return NextResponse.json({ message: "Invalid response from auth provider." }, { status: 502 });
  }

  return NextResponse.json(parsedProviderResponse.data);
};
