import { NextResponse } from "next/server";
import { requestUser } from "@/lib/supabaseAuth";
import { reserveQuota, commitQuota, releaseQuota } from "@/lib/quotaStore";

export const runtime = "nodejs";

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
    const base=process.env.AI_BASE_URL,key=process.env.AI_API_KEY,model=process.env.AI_MODEL;
    if (!base||!key||!model) return NextResponse.json({ error:"AI is not configured yet. Add a free provider endpoint, API key and model to Vercel." },{status:503});
    const guard=await reserveQuota(request,kind);
    if (!guard.ok||!guard.reservation) return NextResponse.json({error:"Your free allowance for this study tool is used up this week."},{status:guard.authRequired?401:429});
    const schema=kind==="quiz"
      ? 'Return only JSON: {"title":"...","questions":[{"question":"...","options":["A","B","C","D"],"answerIndex":0,"explanation":"..."}]}. Make 8 questions; answerIndex is 0-3.'
      : 'Return only JSON: {"title":"...","cards":[{"front":"...","back":"..."}]}. Make 12 useful flashcards.';
    let response:Response;
    try {
      response=await fetch(base.replace(/\/$/,"")+"/chat/completions",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+key},body:JSON.stringify({model,temperature:0.25,response_format:{type:"json_object"},messages:[{role:"system",content:"You are an accurate educational assessment designer. Respond in "+language+". If Sinhala, use natural Sri Lankan Sinhala script, understand Singlish/romanized Sinhala and mixed Sinhala-English, and write quiz questions, choices, explanations, and flashcards in Sinhala. Keep technical terms in English where clearer. "+schema},{role:"user",content:"Create "+kind+" from this material:\n"+topic}]}),signal:AbortSignal.timeout(60000)});
    } catch { await releaseQuota(request,guard.reservation); return NextResponse.json({error:"The AI request could not be completed."},{status:502}); }
    if(!response.ok){await releaseQuota(request,guard.reservation);return NextResponse.json({error:"The AI provider could not generate this set."},{status:502});}
    const data=await response.json();let raw=data?.choices?.[0]?.message?.content;
    if(typeof raw!=="string"){await releaseQuota(request,guard.reservation);return NextResponse.json({error:"AI returned no study content."},{status:502});}
    raw=raw.replace(/^\s*```(?:json)?/i,"").replace(/```\s*$/,"").trim();
    try {
      const parsed=JSON.parse(raw);
      if(kind==="quiz"){
        if(!Array.isArray(parsed.questions)||parsed.questions.length<3||parsed.questions.length>20||parsed.questions.some((q:any)=>typeof q.question!=="string"||!Array.isArray(q.options)||q.options.length!==4||!Number.isInteger(q.answerIndex)||q.answerIndex<0||q.answerIndex>3||typeof q.explanation!=="string"))throw new Error("bad quiz");
        await commitQuota(request,guard.reservation);
        return NextResponse.json({kind,title:String(parsed.title||topic),questions:parsed.questions});
      }
      if(!Array.isArray(parsed.cards)||parsed.cards.length<4||parsed.cards.length>30||parsed.cards.some((c:any)=>typeof c.front!=="string"||typeof c.back!=="string"))throw new Error("bad cards");
      await commitQuota(request,guard.reservation);
      return NextResponse.json({kind,title:String(parsed.title||topic),cards:parsed.cards});
    } catch { await releaseQuota(request,guard.reservation); return NextResponse.json({error:"AI returned an invalid study set. Please try again."},{status:502}); }
  } catch { return NextResponse.json({error:"Request failed."},{status:500}); }
}
