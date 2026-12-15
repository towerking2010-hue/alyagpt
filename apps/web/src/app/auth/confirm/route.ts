import { NextResponse } from "next/server";

export const runtime = "nodejs";
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export async function GET(request: Request) {
  const incoming = new globalThis.URL(request.url);
  const tokenHash = incoming.searchParams.get("token_hash");
  const type = incoming.searchParams.get("type") || "email";
  if (!URL || !KEY || !tokenHash) return NextResponse.redirect(new globalThis.URL("/login?error=confirmation", incoming.origin));
  try {
    const result = await fetch(URL + "/auth/v1/verify", {
      method:"POST",
      headers:{apikey:KEY,"Content-Type":"application/json"},
      body:JSON.stringify({token_hash:tokenHash,type}),
      cache:"no-store"
    });
    const data=await result.json().catch(()=>({}));
    if(!result.ok || !data.access_token || !data.refresh_token)
      return NextResponse.redirect(new globalThis.URL("/login?error=confirmation",incoming.origin));
    const next = type === "recovery" && incoming.searchParams.get("next") === "/reset-password" ? "/reset-password" : "/";
    const response=NextResponse.redirect(new globalThis.URL(next,incoming.origin));
    const secure=process.env.NODE_ENV==="production";
    response.cookies.set("alya_access",data.access_token,{httpOnly:true,secure,sameSite:"lax",path:"/",maxAge:Math.min(Number(data.expires_in)||3600,3600)});
    response.cookies.set("alya_refresh",data.refresh_token,{httpOnly:true,secure,sameSite:"lax",path:"/",maxAge:60*60*24*30});
    const user=data.user;
    if(user?.id) {
      await fetch(URL+"/rest/v1/profiles?on_conflict=id",{
        method:"POST",
        headers:{apikey:KEY,Authorization:"Bearer "+data.access_token,"Content-Type":"application/json",Prefer:"resolution=merge-duplicates,return=minimal"},
        body:JSON.stringify({id:user.id,display_name:user.user_metadata?.display_name||null}),
        cache:"no-store"
      }).catch(()=>null);
    }
    return response;
  } catch {
    return NextResponse.redirect(new globalThis.URL("/login?error=confirmation",incoming.origin));
  }
}
