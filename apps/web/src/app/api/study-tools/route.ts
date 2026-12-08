import { NextResponse } from "next/server";
export const runtime="nodejs";
export async function POST(req:Request){
 try{
  const body=await req.json();const topic=typeof body.topic==="string"?body.topic.trim():"";const kind=body.kind==="flashcards"?"flashcards":"quiz";
  if(!topic||topic.length>5000)return NextResponse.json({error:"Enter a topic or study material (up to 5,000 characters)."}, {status:400});
  const base=process.env.AI_BASE_URL,key=process.env.AI_API_KEY,model=process.env.AI_MODEL;
  if(!base||!key||!model)return NextResponse.json({error:"AI is not configured. Add a free provider endpoint, key and model to the server environment."},{status:503});
  const schema=kind==="quiz"
   ? 'Return ONLY valid JSON: {"title":"...","questions":[{"question":"...","options":["...","...","...","..."],"answerIndex":0,"explanation":"..."}]}. Create 8 useful questions. answerIndex is zero-based.'
   : 'Return ONLY valid JSON: {"title":"...","cards":[{"front":"...","back":"..."}]}. Create 12 concise, useful study flashcards.';
  const response=await fetch(base.replace(/\/$/,"")+"/chat/completions",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+key},body:JSON.stringify({model,temperature:0.25,response_format:{type:"json_object"},messages:[{role:"system",content:"You are an expert educational assessment author. Ensure factual accuracy, unambiguous questions, plausible distractors and concise explanations. "+schema},{role:"user",content:"Create "+kind+" for this topic/material:\n"+topic}] }),signal:AbortSignal.timeout(60000)});
  if(!response.ok)return NextResponse.json({error:response.status===429?"AI quota reached. Try again later.":"The configured AI provider could not generate this study set."},{status:response.status===429?429:502});
  const data=await response.json();let raw=data?.choices?.[0]?.message?.content;
  if(typeof raw!=="string")return NextResponse.json({error:"AI returned no study content."},{status:502});
  raw=raw.replace(/^\s*```(?:json)?/i,"").replace(/```\s*$/,"").trim();
  const parsed=JSON.parse(raw);
  if(kind==="quiz"){
   if(!Array.isArray(parsed.questions)||parsed.questions.length<3||parsed.questions.length>20||parsed.questions.some((q:any)=>typeof q.question!=="string"||!Array.isArray(q.options)||q.options.length!==4||!Number.isInteger(q.answerIndex)||q.answerIndex<0||q.answerIndex>3||typeof q.explanation!=="string"))throw new Error("Invalid quiz structure");
   return NextResponse.json({kind,title:String(parsed.title||topic),questions:parsed.questions});
  }
  if(!Array.isArray(parsed.cards)||parsed.cards.length<4||parsed.cards.length>30||parsed.cards.some((c:any)=>typeof c.front!=="string"||typeof c.back!=="string"))throw new Error("Invalid flashcard structure");
  return NextResponse.json({kind,title:String(parsed.title||topic),cards:parsed.cards});
 }catch{return NextResponse.json({error:"Could not create a valid study set. Please try again or simplify the topic."},{status:502});}
}
