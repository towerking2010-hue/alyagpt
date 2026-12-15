import { NextResponse } from "next/server";
import { requestUser } from "@/lib/supabaseAuth";
import { reserveQuota, commitQuota, releaseQuota } from "@/lib/quotaStore";
import { readProviderFailure, providerFailureForUser } from "@/lib/aiProvider";

export const runtime = "nodejs";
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
  if (!session) return NextResponse.json({ error: "Sign in to create study sets.", signIn: true }, { status: 401 });
  try {
    const body = await request.json();
    const topic = typeof body.topic === "string" ? body.topic.trim() : "";
    const kind = body.kind === "flashcards" ? "flashcards" : "quiz";
    const languages = ["English","Sinhala","Tamil","Japanese","Spanish","French","German","Hindi"];
    const language = languages.includes(body.language) ? body.language : "English";
    if (!topic || topic.length > 5000) return NextResponse.json({ error: "Enter material up to 5,000 characters." }, { status: 400 });
    const candidate = body.provider && typeof body.provider === "object" ? body.provider : null;
    const providerId = candidate && typeof candidate.provider === "string" ? candidate.provider : "";
    const selected = candidate && typeof candidate.apiKey === "string" && candidate.apiKey.trim()
      ? { provider: providerId, apiKey: candidate.apiKey.trim(), model: typeof candidate.model === "string" ? candidate.model.trim() : "" }
      : null;
    if (candidate && !selected) return NextResponse.json({ error: "The selected provider settings are incomplete." }, { status: 400 });
    const base = selected ? PROVIDER_ENDPOINTS[selected.provider] : process.env.AI_BASE_URL;
    const key = selected ? selected.apiKey : process.env.AI_API_KEY;
    const model = selected ? selected.model : process.env.AI_MODEL;
    if (!base || !key || !model || key.length > 500 || model.length > 160)
      return NextResponse.json({ error: "Choose a supported provider and enter a valid API key and model ID in Account settings." }, { status: 400 });
    let reservation: string | null = null;
    if (!selected) {
      const guard = await reserveQuota(request, kind);
      if (!guard.ok || !guard.reservation) return NextResponse.json({ error: "Your free allowance for this study tool is used up this week." }, { status: guard.authRequired ? 401 : 429 });
      reservation = guard.reservation;
    }
    const schema=kind==="quiz"
      ? 'Return only JSON: {"title":"...","questions":[{"question":"...","options":["A","B","C","D"],"answerIndex":0,"explanation":"..."}]}. Make 8 questions; answerIndex is 0-3.'
      : 'Return only JSON: {"title":"...","cards":[{"front":"...","back":"..."}]}. Make 12 useful flashcards.';
    let response:Response;
    try {
      response=await fetch(base.replace(/\/$/,"")+"/chat/completions",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+key},body:JSON.stringify({model,temperature:0.25,response_format:{type:"json_object"},messages:[{role:"system",content:"You are an accurate educational assessment designer. Respond in "+language+". If Sinhala, use natural Sri Lankan Sinhala script, understand Singlish/romanized Sinhala and mixed Sinhala-English, and write quiz questions, choices, explanations, and flashcards in Sinhala. Keep technical terms in English where clearer. "+schema},{role:"user",content:"Create "+kind+" from this material:\n"+topic}]}),signal:AbortSignal.timeout(60000)});
    } catch { if (reservation) await releaseQuota(request,reservation); return NextResponse.json({error:"The AI request could not be completed."},{status:502}); }
    if(!response.ok){
      if (reservation) await releaseQuota(request,reservation);
      const failure=await readProviderFailure(response,key);
      const passthrough=[400,401,403,404,408,429,500,502,503,504].includes(response.status);
      return NextResponse.json({error:providerFailureForUser(failure),providerStatus:failure.providerStatus,providerDetail:failure.providerDetail},{status:passthrough?response.status:502});
    }
    const data=await response.json();let raw=data?.choices?.[0]?.message?.content;
    if(typeof raw!=="string"){if (reservation) await releaseQuota(request,reservation);return NextResponse.json({error:"AI returned no study content."},{status:502});}
    raw=raw.replace(/^\s*```(?:json)?/i,"").replace(/```\s*$/,"").trim();
    try {
      const parsed=JSON.parse(raw);
      if(kind==="quiz"){
        if(!Array.isArray(parsed.questions)||parsed.questions.length<3||parsed.questions.length>20||parsed.questions.some((q:any)=>typeof q.question!=="string"||!Array.isArray(q.options)||q.options.length!==4||!Number.isInteger(q.answerIndex)||q.answerIndex<0||q.answerIndex>3||typeof q.explanation!=="string"))throw new Error("bad quiz");
        if (reservation) await commitQuota(request,reservation);
        return NextResponse.json({kind,title:String(parsed.title||topic),questions:parsed.questions});
      }
      if(!Array.isArray(parsed.cards)||parsed.cards.length<4||parsed.cards.length>30||parsed.cards.some((c:any)=>typeof c.front!=="string"||typeof c.back!=="string"))throw new Error("bad cards");
      if (reservation) await commitQuota(request,reservation);
      return NextResponse.json({kind,title:String(parsed.title||topic),cards:parsed.cards});
    } catch { if (reservation) await releaseQuota(request,reservation); return NextResponse.json({error:"AI returned an invalid study set. Please try again."},{status:502}); }
  } catch { return NextResponse.json({error:"Request failed."},{status:500}); }
}
