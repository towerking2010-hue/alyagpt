import {NextResponse} from "next/server";
import {requestUser} from "@/lib/supabaseAuth";
export const runtime="nodejs";
const URL=process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export async function GET(request:Request){
 const session=await requestUser(request);
 if(!session)return NextResponse.json({error:"Sign in to export your Alya data."},{status:401});
 const tables:[string,string][]=[
  ["profile","profiles?id=eq."+session.user.id+"&select=*"],
  ["conversations","conversations?user_id=eq."+session.user.id+"&select=*"],
  ["messages","messages?user_id=eq."+session.user.id+"&select=*"],
  ["notes","notes?user_id=eq."+session.user.id+"&select=*"],
  ["memories","memory_items?user_id=eq."+session.user.id+"&select=*"],
  ["studySets","study_sets?user_id=eq."+session.user.id+"&select=*"]
 ];
 try{
  const entries=await Promise.all(tables.map(async([name,path])=>{
   const response=await fetch(URL+"/rest/v1/"+path,{headers:{apikey:KEY!,Authorization:"Bearer "+session.accessToken},cache:"no-store"});
   if(!response.ok)throw new Error("export_failed_"+name);
   return [name,await response.json()] as const;
  }));
  const payload={format:"alya-study-data-export",version:1,exportedAt:new Date().toISOString(),account:{id:session.user.id,email:session.user.email||null},data:Object.fromEntries(entries)};
  return new NextResponse(JSON.stringify(payload,null,2),{headers:{"Content-Type":"application/json; charset=utf-8","Content-Disposition":'attachment; filename="alya-study-data.json"',"Cache-Control":"no-store"}});
 }catch{return NextResponse.json({error:"A complete export could not be created. Please try again."},{status:502});}
}
