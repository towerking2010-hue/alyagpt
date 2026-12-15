import { NextResponse } from "next/server";
import { requestUser } from "@/lib/supabaseAuth";

export const runtime = "nodejs";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export async function POST(request: Request) {
  const session = await requestUser(request);
  if (!session) return NextResponse.json({ error: "Sign in again before deleting your account." }, { status: 401 });
  if (!SUPABASE_URL || !SUPABASE_KEY) return NextResponse.json({ error: "Account service is not configured." }, { status: 503 });

  try {
    const body = await request.json();
    if (body?.confirmation !== "DELETE MY ACCOUNT") {
      return NextResponse.json({ error: "Account deletion confirmation did not match." }, { status: 400 });
    }

    const upstream = await fetch(SUPABASE_URL + "/functions/v1/delete-account", {
      method: "POST",
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: "Bearer " + session.accessToken,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ confirmation: body.confirmation }),
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
    });
    const result = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      return NextResponse.json({ error: typeof result.error === "string" ? result.error : "Account deletion could not be completed." }, { status: upstream.status });
    }

    const response = NextResponse.json({ ok: true, message: "Your Alya account and associated cloud data have been deleted." });
    const secure = process.env.NODE_ENV === "production";
    response.cookies.set("alya_access", "", { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: 0 });
    response.cookies.set("alya_refresh", "", { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: 0 });
    return response;
  } catch (error) {
    const timeout = error instanceof Error && error.name === "TimeoutError";
    return NextResponse.json({ error: timeout ? "Account deletion timed out. Check your account before retrying." : "Account deletion failed. Please try again." }, { status: timeout ? 504 : 500 });
  }
}
