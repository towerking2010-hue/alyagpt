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


const PROVIDER_ENDPOINTS: Record<string,string> = {
  gemini: "https://generativelanguage.googleapis.com/v1beta/openai",
  openai: "https://api.openai.com/v1",
  openrouter: "https://openrouter.ai/api/v1",
  groq: "https://api.groq.com/openai/v1",
  together: "https://api.together.xyz/v1",
  deepseek: "https://api.deepseek.com/v1",
  mistral: "https://api.mistral.ai/v1",
  cerebras: "https://api.cerebras.ai/v1",
  fireworks: "https://api.fireworks.ai/inference/v1",
  xai: "https://api.x.ai/v1",
};

export async function POST(request: Request) {
  const session = await requestUser(request);
  if (!session) return NextResponse.json({ error: "Sign in to test an AI provider." }, { status: 401 });
  try {
    const body = await request.json();
    const provider = typeof body.provider === "string" ? body.provider : "";
    const apiKey = typeof body.apiKey === "string" ? body.apiKey.trim() : "";
    const model = typeof body.model === "string" ? body.model.trim() : "";
    const base = PROVIDER_ENDPOINTS[provider];
    if (!base || !apiKey || apiKey.length > 500 || !model || model.length > 160)
      return NextResponse.json({ error: "Choose a supported provider and enter a valid API key and model ID." }, { status: 400 });
    const response = await fetch(base + "/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + apiKey },
      body: JSON.stringify({ model, messages: [{ role: "user", content: "Reply with exactly: Alya connection successful." }], max_tokens: 20, temperature: 0 }),
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) {
      const status = response.status;
      return NextResponse.json({ error: status === 401 || status === 403 ? "The provider rejected this API key. Check the key and its permissions." : status === 404 ? "The model or API endpoint was not found. Check the model ID." : status === 429 ? "The provider is rate-limiting this account or has no available quota." : "The provider could not complete the test (HTTP " + status + ")." }, { status: 502 });
    }
    const result = await response.json();
    const reply = result?.choices?.[0]?.message?.content;
    return NextResponse.json({ ok: true, reply: typeof reply === "string" ? reply.slice(0,100) : "Provider responded successfully." });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error && error.name === "TimeoutError" ? "The provider test timed out. Try again." : "Could not reach the provider. Try again." }, { status: 502 });
  }
}
