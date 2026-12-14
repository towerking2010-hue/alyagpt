import { NextResponse } from "next/server";
import { requestUser } from "@/lib/supabaseAuth";

export const runtime = "nodejs";
const URL=process.env.NEXT_PUBLIC_SUPABASE_URL, KEY=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const headers=(token:string)=>({apikey:KEY!,Authorization:"Bearer "+token,"Content-Type":"application/json"});
async function readTable(token:string,table:string,query:string) {
  const r=await fetch(`${URL}/rest/v1/${table}?${query}`,{headers:headers(token),cache:"no-store"});
  if(!r.ok) throw new Error("Could not read "+table);
  return await r.json();
}
async function upsert(token:string,table:string,rows:unknown[]) {
  if(!rows.length)return;
  const r=await fetch(`${URL}/rest/v1/${table}?on_conflict=id`,{method:"POST",headers:{...headers(token),Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify(rows),cache:"no-store"});
  if(!r.ok) throw new Error("Could not save "+table);
}
export async function GET(request:Request) {
  const session=await requestUser(request);
  if(!session)return NextResponse.json({error:"Sign in to sync your study space."},{status:401});
  try {
    const [conversations,messages,notes,memories,sets]=await Promise.all([
      readTable(session.accessToken,"conversations","select=id,title,tutor_mode,study_mode,created_at,updated_at&order=updated_at.desc"),
      readTable(session.accessToken,"messages","select=id,conversation_id,role,content,attachments,pinned,created_at&order=created_at.asc"),
      readTable(session.accessToken,"notes","select=id,title,body,created_at,updated_at&order=updated_at.desc"),
      readTable(session.accessToken,"memory_items","select=id,content,enabled,created_at&order=created_at.asc"),
      readTable(session.accessToken,"study_sets","select=id,kind,title,source_text,content,created_at&order=created_at.desc")
    ]);
    return NextResponse.json({conversations,messages,notes,memories,sets});
  } catch { return NextResponse.json({error:"Cloud data could not be loaded."},{status:502}); }
}
export async function POST(request:Request) {
  const session=await requestUser(request);
  if(!session)return NextResponse.json({error:"Sign in to sync your study space."},{status:401});
  try {
    const body=await request.json(), uid=session.user.id;
    const uuid=(v:unknown)=>typeof v==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v);
    const conversations=Array.isArray(body.conversations)?body.conversations.slice(0,100).filter((c:any)=>uuid(c.id)).map((c:any)=>({id:c.id,user_id:uid,title:String(c.title||"New chat").slice(0,120),tutor_mode:c.tutor_mode==="normal"?"normal":"alya",study_mode:String(c.study_mode||"tutor").slice(0,30),updated_at:c.updated_at||new Date().toISOString()})):[];
    const messages=Array.isArray(body.messages)?body.messages.slice(0,1000).filter((m:any)=>uuid(m.id)&&uuid(m.conversation_id)&&["user","assistant"].includes(m.role)).map((m:any)=>({id:m.id,user_id:uid,conversation_id:m.conversation_id,role:m.role,content:String(m.content||"").slice(0,20000),attachments:Array.isArray(m.attachments)?m.attachments.slice(0,5):[],pinned:Boolean(m.pinned),created_at:m.created_at||new Date().toISOString()})):[];
    const notes=Array.isArray(body.notes)?body.notes.slice(0,200).filter((n:any)=>uuid(n.id)).map((n:any)=>({id:n.id,user_id:uid,title:String(n.title||"Note").slice(0,120),body:String(n.body||"").slice(0,20000),updated_at:n.updated_at||new Date().toISOString()})):[];
    const memories=Array.isArray(body.memories)?body.memories.slice(0,100).filter((m:any)=>typeof m==="string"&&m.trim()).map((m:string)=>({user_id:uid,content:m.trim().slice(0,2000),enabled:true})):[];
    await upsert(session.accessToken,"conversations",conversations);
    await upsert(session.accessToken,"messages",messages);
    await upsert(session.accessToken,"notes",notes);
    if(memories.length) {
      const old=await readTable(session.accessToken,"memory_items","select=id,content");
      const existing=new Set(old.map((m:any)=>m.content));
      const fresh=memories.filter((m:any)=>!existing.has(m.content));
      if(fresh.length) {
        const r=await fetch(`${URL}/rest/v1/memory_items`,{method:"POST",headers:{...headers(session.accessToken),Prefer:"return=minimal"},body:JSON.stringify(fresh),cache:"no-store"});
        if(!r.ok)throw new Error("Could not save memories");
      }
    }
    return NextResponse.json({ok:true,saved:{conversations:conversations.length,messages:messages.length,notes:notes.length,memories:memories.length}});
  } catch { return NextResponse.json({error:"Cloud sync failed. Your local copy remains available."},{status:502}); }
}
