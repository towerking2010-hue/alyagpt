import { NextResponse } from "next/server";
import { requestUser } from "@/lib/supabaseAuth";

export const runtime = "nodejs";
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export async function GET(request: Request) {
  const session = await requestUser(request);
  if (!session) return NextResponse.json({ error: "Sign in to access your account." }, { status: 401 });
  const response = await fetch(`${URL}/rest/v1/profiles?id=eq.${session.user.id}&select=*`, {
    headers: { apikey: KEY!, Authorization: `Bearer ${session.accessToken}` }, cache: "no-store",
  });
  const rows = await response.json().catch(() => []);
  if (!response.ok) return NextResponse.json({ error: "Could not load your profile." }, { status: 502 });
  return NextResponse.json({ profile: rows[0] ?? null, user: session.user });
}

export async function PATCH(request: Request) {
  const session = await requestUser(request);
  if (!session) return NextResponse.json({ error: "Sign in to update your account." }, { status: 401 });
  try {
    const body = await request.json();
    const patch = {
      id: session.user.id,
      display_name: typeof body.display_name === "string" ? body.display_name.slice(0, 80) : null,
      tutor_mode: body.tutor_mode === "normal" ? "normal" : "alya",
      study_mode: ["tutor","study-partner","strict","exam-coach","challenge","relaxed"].includes(body.study_mode) ? body.study_mode : "tutor",
      preferences: body.preferences && typeof body.preferences === "object" ? body.preferences : {},
      updated_at: new Date().toISOString(),
    };
    const response = await fetch(`${URL}/rest/v1/profiles?on_conflict=id`, {
      method: "POST",
      headers: { apikey: KEY!, Authorization: `Bearer ${session.accessToken}`, "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=representation" },
      body: JSON.stringify(patch), cache: "no-store",
    });
    const data = await response.json().catch(() => []);
    if (!response.ok) return NextResponse.json({ error: "Could not save your profile." }, { status: 502 });
    return NextResponse.json({ profile: data[0] ?? null });
  } catch { return NextResponse.json({ error: "Invalid profile update." }, { status: 400 }); }
}
