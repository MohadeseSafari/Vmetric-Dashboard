import config from "@/providers/config";
import { endpointUrls } from "@/lib/endpointUrls";
import type { User } from "@/types/users";
import { NextResponse, type NextRequest } from "next/server";

type UserRouteContext = {
  params: Promise<{
    id: string;
  }>;
};

function parseUserId(value: string) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    return null;
  }

  return id;
}

async function parseResponseBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

function resolveErrorMessage(body: unknown, fallback: string) {
  if (typeof body === "string" && body.trim().length > 0) {
    return body;
  }

  if (typeof body === "object" && body !== null) {
    const payload = body as Record<string, unknown>;
    const message = payload.message ?? payload.error;
    if (typeof message === "string" && message.trim().length > 0) {
      return message;
    }
  }

  return fallback;
}

export async function GET(_request: NextRequest, context: UserRouteContext) {
  const { id } = await context.params;
  const userId = parseUserId(id);

  if (!userId) {
    return NextResponse.json({ message: "Invalid user id." }, { status: 400 });
  }

  try {
    const url = new URL(endpointUrls.provider.users.byId(userId), config.BASE_URL_API);
    const response = await fetch(url.toString(), {
      headers: {
        Accept: "application/json",
      },
      next: {
        revalidate: 120,
      },
    });

    const body = await parseResponseBody(response);

    if (!response.ok) {
      return NextResponse.json(
        {
          message: resolveErrorMessage(body, "Unable to load user details."),
        },
        { status: response.status }
      );
    }

    return NextResponse.json(body as User, {
      headers: {
        "Cache-Control": "public, s-maxage=120, stale-while-revalidate=300",
      },
    });
  } catch {
    return NextResponse.json(
      {
        message: "Failed to load user details.",
      },
      { status: 500 }
    );
  }
}
