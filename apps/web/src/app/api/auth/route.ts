import { NextResponse } from "next/server";
import { authUser, requestUser, supabaseReady } from "@/lib/supabaseAuth";

export const runtime = "nodejs";
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export async function GET(request: Request) {
  if (!supabaseReady()) return NextResponse.json({ error: "Account service is not configured." }, { status: 503 });
  const cookie = request.headers.get("cookie") ?? "";
  const token = cookie.match(/(?:^|;\s*)alya_access=([^;]+)/)?.[1];
  const refresh = cookie.match(/(?:^|;\s*)alya_refresh=([^;]+)/)?.[1];
  const accessToken = token ? decodeURIComponent(token) : "";
  const user = accessToken ? await authUser(accessToken) : null;
  if (user) return NextResponse.json({ user });
  if (!refresh) return NextResponse.json({ user: null });
  const refreshed = await fetch(URL + "/auth/v1/token?grant_type=refresh_token", {
    method:"POST", headers:{apikey:KEY!,"Content-Type":"application/json"},
    body:JSON.stringify({refresh_token:decodeURIComponent(refresh)}), cache:"no-store"
  });
  const data = await refreshed.json().catch(()=>({}));
  if (!refreshed.ok || !data.access_token || !data.refresh_token) {
    const response=NextResponse.json({user:null});
    response.cookies.set("alya_access","",{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:"/",maxAge:0});
    response.cookies.set("alya_refresh","",{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:"/",maxAge:0});
    return response;
  }
  const response=NextResponse.json({user:data.user});
  const secure=process.env.NODE_ENV==="production";
  response.cookies.set("alya_access",data.access_token,{httpOnly:true,secure,sameSite:"lax",path:"/",maxAge:Math.min(Number(data.expires_in)||3600,3600)});
  response.cookies.set("alya_refresh",data.refresh_token,{httpOnly:true,secure,sameSite:"lax",path:"/",maxAge:60*60*24*30});
  return response;
}

export async function POST(request: Request) {
  if (!URL || !KEY) return NextResponse.json({ error: "Account service is not configured." }, { status: 503 });
  try {
    const body = await request.json();
    const action = body.action;
    if (action === "recover") {
      const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
      if (!/^\\S+@\\S+\\.\\S+$/.test(email)) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
      const callback = new globalThis.URL("/auth/confirm?next=%2Freset-password", process.env.NEXT_PUBLIC_SITE_URL || new globalThis.URL(request.url).origin).toString();
      const upstream = await fetch(URL + "/auth/v1/recover?redirect_to=" + encodeURIComponent(callback), {
        method: "POST", headers: { apikey: KEY!, "Content-Type": "application/json" },
        body: JSON.stringify({ email }), cache: "no-store",
      });
      if (!upstream.ok) return NextResponse.json({ error: "The recovery email could not be sent. Check your email address and try again." }, { status: 502 });
      return NextResponse.json({ ok: true, message: "If an account exists for that address, a password recovery email has been sent." });
    }
    if (action === "update-password") {
      const session = await requestUser(request);
      const password = typeof body.password === "string" ? body.password : "";
      if (!session) return NextResponse.json({ error: "Your recovery session has expired. Request a new password reset email." }, { status: 401 });
      if (password.length < 8 || password.length > 128) return NextResponse.json({ error: "Use a password between 8 and 128 characters." }, { status: 400 });
      const upstream = await fetch(URL + "/auth/v1/user", {
        method: "PUT", headers: { apikey: KEY!, Authorization: "Bearer " + session.accessToken, "Content-Type": "application/json" },
        body: JSON.stringify({ password }), cache: "no-store",
      });
      const data = await upstream.json().catch(() => ({}));
      if (!upstream.ok) return NextResponse.json({ error: data.msg || data.message || "The password could not be updated." }, { status: 502 });
      return NextResponse.json({ ok: true });
    }
    if (action === "signout") {
      const response = NextResponse.json({ ok: true });
      response.cookies.set("alya_access", "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
      response.cookies.set("alya_refresh", "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
      return response;
    }
    if (action !== "signup" && action !== "signin") return NextResponse.json({ error: "Unsupported account action." }, { status: 400 });
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 8 || password.length > 128)
      return NextResponse.json({ error: "Enter a valid email and a password between 8 and 128 characters." }, { status: 400 });
    const callback = new globalThis.URL("/auth/confirm", process.env.NEXT_PUBLIC_SITE_URL || new globalThis.URL(request.url).origin).toString();
    const endpoint = action === "signup" ? "/auth/v1/signup?redirect_to=" + encodeURIComponent(callback) : "/auth/v1/token?grant_type=password";
    const upstream = await fetch(URL + endpoint, {
      method: "POST",
      headers: { apikey: KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, ...(action === "signup" ? { data: { display_name: String(body.name || "").slice(0, 80) } } : {}) }),
      cache: "no-store",
    });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) return NextResponse.json({ error: data.msg || data.message || data.error_description || "Unable to authenticate. Check your details and try again." }, { status: upstream.status });
    if (!data.access_token || !data.refresh_token) {
      return NextResponse.json({ ok: true, requiresEmailConfirmation: action === "signup", message: "Check your email to confirm your account, then sign in." });
    }
    const response = NextResponse.json({ ok: true, user: data.user });
    const secure = process.env.NODE_ENV === "production";
    response.cookies.set("alya_access", data.access_token, { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: Math.min(Number(data.expires_in) || 3600, 3600) });
    response.cookies.set("alya_refresh", data.refresh_token, { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
    return response;
  } catch {
    return NextResponse.json({ error: "Account request failed. Please try again." }, { status: 500 });
  }
}
