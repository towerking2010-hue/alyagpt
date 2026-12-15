import { NextResponse } from "next/server";
import { requestUser } from "@/lib/supabaseAuth";
import { reserveQuota, commitQuota, releaseQuota } from "@/lib/quotaStore";
import { readProviderFailure, providerFailureForUser } from "@/lib/aiProvider";

export const runtime = "nodejs";
const PROVIDERS: Record<string,string> = {
  gemini:"https://generativelanguage.googleapis.com/v1beta/openai",
  openai:"https://api.openai.com/v1", openrouter:"https://openrouter.ai/api/v1",
  groq:"https://api.groq.com/openai/v1", together:"https://api.together.xyz/v1",
  deepseek:"https://api.deepseek.com/v1", mistral:"https://api.mistral.ai/v1",
  cerebras:"https://api.cerebras.ai/v1", fireworks:"https://api.fireworks.ai/inference/v1",
  xai:"https://api.x.ai/v1"
};
const languages=["English","Sinhala","Tamil","Japanese","Spanish","French","German","Hindi"];
export async function POST(request:Request){
 const session=await requestUser(request);
 if(!session)return NextResponse.json({error:"Sign in to create and save a lesson."},{status:401});
 let reservation:string|null=null;
 try{
  const body=await request.json();
  const topic=typeof body.topic==="string"?body.topic.trim():"";
  const language=languages.includes(body.language)?body.language:"English";
  const level=typeof body.level==="string"?body.level.slice(0,40):"School student";
  const duration=Math.max(3,Math.min(15,Number(body.duration)||6));
  if(!topic||topic.length>4000)return NextResponse.json({error:"Enter a topic or paste study material (up to 4,000 characters)."}, {status:400});
  const candidate=body.provider&&typeof body.provider==="object"?body.provider:null;
  const provider= candidate&&typeof candidate.provider==="string"?candidate.provider:"";
  const apiKey=candidate&&typeof candidate.apiKey==="string"?candidate.apiKey.trim():"";
  const model=candidate&&typeof candidate.model==="string"?candidate.model.trim():"";
  const selected=Boolean(apiKey);
  const base=selected?PROVIDERS[provider]:process.env.AI_BASE_URL;
  const key=selected?apiKey:process.env.AI_API_KEY;
  const modelId=selected?model:process.env.AI_MODEL;
  if(!base||!key||!modelId||key.length>500||modelId.length>160)
   return NextResponse.json({error:"Connect an AI provider in Account settings before generating a lesson."},{status:400});
  if(!selected){
   const guard=await reserveQuota(request,"video");
   if(!guard.ok||!guard.reservation)return NextResponse.json({error:"Your hosted lesson allowance is unavailable. Add your own provider key in Account settings."},{status:guard.authRequired?401:429});
   reservation=guard.reservation;
  }
  const langRule=language==="Sinhala"?"Use natural Sri Lankan Sinhala script, understand Singlish source material, and keep technical terms in English where useful.":"Write all lesson content in "+language+".";
  const schema='Return only valid JSON: {"title":"...","summary":"...","slides":[{"heading":"...","body":"...","keyPoint":"...","visual":"A concise description of a simple diagram or visual to display","narration":"Natural spoken narration for this slide","checkQuestion":"A short question to check understanding","answer":"The correct short answer"}]}. Create 6 to 10 slides, with a clear introduction, carefully sequenced explanations, one worked example where appropriate, a recap, and a final check. Keep each slide concise and narration conversational.';
  let upstream:Response;
  try{
   upstream=await fetch(base.replace(/\/$/,"")+"/chat/completions",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+key},body:JSON.stringify({model:modelId,temperature:0.35,response_format:{type:"json_object"},messages:[{role:"system",content:"You are an expert teacher and educational lesson designer. "+langRule+" The learner level is "+level+". Aim for about "+duration+" minutes. "+schema},{role:"user",content:"Create a narrated slide lesson about:\n"+topic}],max_tokens:5000}),cache:"no-store",signal:AbortSignal.timeout(90000)});
  }catch{if(reservation)await releaseQuota(request,reservation);return NextResponse.json({error:"The lesson provider could not be reached. Try again."},{status:502});}
  if(!upstream.ok){
   if(reservation)await releaseQuota(request,reservation);
   const failure=await readProviderFailure(upstream,key);
   const passthrough=[400,401,403,404,408,429,500,502,503,504].includes(upstream.status);
   return NextResponse.json({error:providerFailureForUser(failure),providerStatus:failure.providerStatus,providerDetail:failure.providerDetail},{status:passthrough?upstream.status:502});
  }
  const data=await upstream.json();
  const raw=data?.choices?.[0]?.message?.content;
  let parsed:any;
  try{parsed=JSON.parse(typeof raw==="string"?raw:Array.isArray(raw)?raw.map((x:any)=>x.text||"").join(""):"");}catch{if(reservation)await releaseQuota(request,reservation);return NextResponse.json({error:"The provider returned an unreadable lesson. Try another model."},{status:502});}
  if(!parsed||!Array.isArray(parsed.slides)||parsed.slides.length<4){if(reservation)await releaseQuota(request,reservation);return NextResponse.json({error:"The provider did not return enough lesson slides. Try again."},{status:502});}
  const slides=parsed.slides.slice(0,12).map((s:any)=>({heading:String(s.heading||"Key idea").slice(0,120),body:String(s.body||"").slice(0,1600),keyPoint:String(s.keyPoint||"").slice(0,400),visual:String(s.visual||"").slice(0,300),narration:String(s.narration||s.body||"").slice(0,1800),checkQuestion:String(s.checkQuestion||"").slice(0,300),answer:String(s.answer||"").slice(0,400)}));
  if(reservation)await commitQuota(request,reservation);
  return NextResponse.json({lesson:{title:String(parsed.title||topic).slice(0,160),summary:String(parsed.summary||"").slice(0,1000),topic,language,level,slides,createdAt:new Date().toISOString(),format:"narrated-slides"}});
 }catch{return NextResponse.json({error:"Could not create this lesson. Please try again."},{status:500});}
}
