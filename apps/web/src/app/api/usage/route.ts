import { NextResponse } from "next/server";
import { requestUser, supabaseRpc } from "@/lib/supabaseAuth";

export const runtime = "nodejs";
export async function GET(request: Request) {
  const session = await requestUser(request);
  if (!session) return NextResponse.json({ error: "Sign in to view your usage." }, { status: 401 });
  try {
    const usage = await supabaseRpc<Record<string,{used:number;limit:number}>>(session.accessToken,"get_ai_usage_summary",{});
    return NextResponse.json({ plan:"free", usage, reset:"Rolling 7-day window" });
  } catch {
    return NextResponse.json({ error:"Usage data is temporarily unavailable." },{status:502});
  }
}
