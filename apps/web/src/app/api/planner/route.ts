import {NextResponse} from "next/server";
import {requestUser} from "@/lib/supabaseAuth";
export const runtime="nodejs";
const URL=process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
function headers(token:string){return{apikey:KEY!,Authorization:"Bearer "+token,"Content-Type":"application/json"};}
async function read(token:string,userId:string){
 const r=await fetch(URL+"/rest/v1/profiles?id=eq."+userId+"&select=preferences",{headers:headers(token),cache:"no-store"});
 if(!r.ok)throw new Error("profile_read_failed");
 const rows=await r.json();return rows?.[0]?.preferences&&typeof rows[0].preferences==="object"?rows[0].preferences:{};
}
export async function GET(request:Request){
 const session=await requestUser(request);if(!session)return NextResponse.json({error:"Sign in to sync your study planner."},{status:401});
 try{const preferences=await read(session.accessToken,session.user.id);const planner=preferences.study_planner&&typeof preferences.study_planner==="object"?preferences.study_planner:null;return NextResponse.json({planner});}
 catch{return NextResponse.json({error:"Could not load your cloud study plan."},{status:502});}
}
export async function POST(request:Request){
 const session=await requestUser(request);if(!session)return NextResponse.json({error:"Sign in to sync your study planner."},{status:401});
 try{
  const body=await request.json();
  const goals=Array.isArray(body.goals)?body.goals.slice(0,100).filter((g:any)=>g&&typeof g.title==="string").map((g:any)=>({id:String(g.id||"").slice(0,80),title:g.title.trim().slice(0,180),done:Boolean(g.done),created:typeof g.created==="string"?g.created:new Date().toISOString()})):[];
  const doneSessions=Math.max(0,Math.min(100000,Math.floor(Number(body.doneSessions)||0)));
  const preferences=await read(session.accessToken,session.user.id);
  const previous=preferences.study_planner&&typeof preferences.study_planner==="object"?preferences.study_planner:{};
  const completedLessons=Array.isArray(body.completedLessons)?Array.from(new Set(body.completedLessons.filter((id:any)=>typeof id==="string"&&id.length<=500).slice(0,5000))):Array.isArray(previous.completedLessons)?previous.completedLessons:[];
  const next={...preferences,study_planner:{goals,doneSessions,completedLessons,updatedAt:new Date().toISOString()}};
  const response=await fetch(URL+"/rest/v1/profiles?on_conflict=id",{method:"POST",headers:{...headers(session.accessToken),Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify({id:session.user.id,preferences:next,updated_at:new Date().toISOString()}),cache:"no-store"});
  if(!response.ok)return NextResponse.json({error:"Could not save your cloud study plan."},{status:502});
  return NextResponse.json({ok:true,goalCount:goals.length,doneSessions,completedLessonCount:completedLessons.length});
 }catch{return NextResponse.json({error:"Invalid study planner update."},{status:400});}
}
