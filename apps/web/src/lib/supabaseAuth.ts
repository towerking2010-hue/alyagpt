import { cookies } from "next/headers";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export type AlyaUser = { id: string; email?: string; user_metadata?: Record<string, unknown> };

export function supabaseReady() { return Boolean(URL && KEY); }

export async function authUser(accessToken: string): Promise<AlyaUser | null> {
  if (!URL || !KEY || !accessToken) return null;
  const response = await fetch(`${URL}/auth/v1/user`, {
    headers: { apikey: KEY, Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  if (!response.ok) return null;
  return await response.json() as AlyaUser;
}

export async function requestUser(request: Request): Promise<{ user: AlyaUser; accessToken: string } | null> {
  const cookie = request.headers.get("cookie") ?? "";
  const accessToken = cookie.match(/(?:^|;\s*)alya_access=([^;]+)/)?.[1];
  if (!accessToken) return null;
  const user = await authUser(decodeURIComponent(accessToken));
  return user ? { user, accessToken: decodeURIComponent(accessToken) } : null;
}

export async function currentUser() {
  const jar = await cookies();
  const token = jar.get("alya_access")?.value;
  return token ? authUser(token) : null;
}

export async function supabaseRpc<T>(accessToken: string, name: string, args: Record<string, unknown>): Promise<T> {
  if (!URL || !KEY) throw new Error("Supabase is not configured.");
  const response = await fetch(`${URL}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: {
      apikey: KEY,
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
    cache: "no-store",
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(typeof data?.message === "string" ? data.message : "Database request failed.");
  return data as T;
}
