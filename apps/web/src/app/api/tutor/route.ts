import { NextResponse } from "next/server";
export const runtime = "nodejs";
const allowedModes = new Set(["tutor","study-partner","strict","exam-coach","challenge","relaxed"]);
const allowedTutors = new Set(["Alya","Normal mode"]);
type Attachment = {name:string;type:string;data:string};
export async function POST(request: Request) {
 try {
  const body = await request.json();
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const mode = typeof body.mode === "string" && allowedModes.has(body.mode) ? body.mode : "tutor";
  const tutor = typeof body.tutor === "string" && allowedTutors.has(body.tutor) ? body.tutor : "Alya";
  const attachments:Attachment[] = Array.isArray(body.attachments) ? body.attachments.slice(0,5) : [];
  if ((!message && !attachments.length) || message.length > 8000) return NextResponse.json({error:"Add a question or an attachment. Questions must be under 8,000 characters."},{status:400});
  let total=0;
  for(const a of attachments){
   if(!a || typeof a.name!=="string" || typeof a.type!=="string" || typeof a.data!=="string" || a.data.length>7_000_000) return NextResponse.json({error:"An attachment is invalid or too large. Each file must be under 5 MB."},{status:400});
   total+=a.data.length;
   if(!["image/png","image/jpeg","image/webp","image/gif","text/plain","text/markdown","text/csv"].includes(a.type)) return NextResponse.json({error:"Supported attachments: PNG, JPG, WEBP, GIF, TXT, MD and CSV. PDF and other formats are not supported yet."},{status:415});
  }
  if(total>18_000_000) return NextResponse.json({error:"The combined attachments are too large. Please use smaller files."},{status:413});
  const baseUrl=process.env.AI_BASE_URL, apiKey=process.env.AI_API_KEY, model=process.env.AI_MODEL;
  if (!baseUrl || !apiKey || !model) return NextResponse.json({error:"AI service is not configured. Set a free provider endpoint, key, and model in server environment. No paid provider is selected automatically."},{status:503});
  const persona=tutor==="Normal mode"?"You are a neutral, professional academic study assistant. Do not roleplay.":"You are Alya, a composed, intelligent, slightly proud study companion. Be encouraging, never cruel.";
  const system=[persona,"You are an academic tutor for learners of all levels. Prioritize correctness over personality. Explain homework step by step, show workings, identify what is visible in uploaded images, and say when text or an image is unclear. Do not invent details from attachments.","Study mode: "+mode].join(" ");
  const content:any[]=[];
  if(message) content.push({type:"text",text:message});
  for(const a of attachments){
   if(a.type.startsWith("image/")) content.push({type:"image_url",image_url:{url:a.data}});
   else content.push({type:"text",text:"\n[Attached file: "+a.name+"]\n"+a.data.slice(0,60000)});
  }
  const upstream=await fetch(baseUrl.replace(/\/$/,"")+"/chat/completions",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+apiKey},body:JSON.stringify({model,messages:[{role:"system",content:system},{role:"user",content}],temperature:0.45}),signal:AbortSignal.timeout(60000)});
  if(!upstream.ok)return NextResponse.json({error:upstream.status===429?"Configured AI quota/rate limit reached. Try later.":`AI provider returned error (${upstream.status}).`},{status:upstream.status===429?429:502});
  const result=await upstream.json(),answer=result?.choices?.[0]?.message?.content;
  const normalized=typeof answer==="string"?answer:Array.isArray(answer)?answer.map((x:any)=>x.text||"").join("\n"):"";
  if(!normalized.trim())return NextResponse.json({error:"AI provider returned an empty response."},{status:502});
  return NextResponse.json({answer:normalized.trim()});
 }catch{return NextResponse.json({error:"Request failed. Please try again."},{status:500});}
}
