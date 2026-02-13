import { NextResponse } from "next/server";
import { clearAuthCookies } from "@/features/auth/server/auth-server";

export const POST = async () => {
  const response = NextResponse.json({ ok: true });

  clearAuthCookies(response);

  return response;
};
