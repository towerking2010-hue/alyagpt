import { NextResponse } from "next/server";
import { requestUser } from "@/lib/supabaseAuth";
import { reserveQuota, commitQuota, releaseQuota } from "@/lib/quotaStore";
import * as mammoth from "mammoth";
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";

export const runtime = "nodejs";
const modes = new Set(["tutor","study-partner","strict","exam-coach","challenge","relaxed"]);

export async function POST(request: Request) {
  const session = await requestUser(request);
  if (!session) return NextResponse.json({ error: "Sign in to chat with Alya.", signIn: true }, { status: 401 });
  try {
    const body = await request.json();
    const message = typeof body.message === "string" ? body.message.trim() : "";
    const mode = typeof body.mode === "string" && modes.has(body.mode) ? body.mode : "tutor";
    const languages = ["English","Sinhala","Tamil","Japanese","Spanish","French","German","Hindi"];
    const language = languages.includes(body.language) ? body.language : "English";
    const tutor = body.tutor === "Normal mode" ? "Normal mode" : "Alya";
    const history = Array.isArray(body.history) ? body.history.slice(-12).filter((m:any)=>m && (m.role==="user"||m.role==="assistant") && typeof m.content==="string").map((m:any)=>({role:m.role,content:m.content.slice(0,8000)})) : [];
    const attachments = Array.isArray(body.attachments) ? body.attachments.slice(0,5) : [];
    if ((!message && !attachments.length) || message.length > 8000)
      return NextResponse.json({ error: "Add a question or attachment. Keep questions under 8,000 characters." }, { status: 400 });
    let content: Array<Record<string, unknown>> = [];
    if (message) content.push({ type: "text", text: message });
    let total = 0;
    for (const file of attachments) {
      if (!file || typeof file.name !== "string" || typeof file.type !== "string" || typeof file.data !== "string" || file.data.length > 7_000_000)
        return NextResponse.json({ error: "An attachment is invalid or exceeds 5 MB." }, { status: 400 });
      total += file.data.length;
      if (file.type.startsWith("image/") && ["image/png","image/jpeg","image/webp","image/gif"].includes(file.type))
        content.push({ type: "image_url", image_url: { url: file.data } });
      else if (["text/plain","text/markdown","text/csv"].includes(file.type))
        content.push({ type: "text", text: `\n[Attached: ${file.name}]\n${file.data.slice(0,60000)}` });
      else if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
        const encoded = file.data.includes(",") ? file.data.split(",").pop()! : file.data;
        const bytes = Uint8Array.from(Buffer.from(encoded, "base64"));
        const document = await pdfjs.getDocument({ data: bytes, useSystemFonts: true }).promise;
        const pages: string[] = [];
        for (let pageNumber = 1; pageNumber <= Math.min(document.numPages, 40); pageNumber++) {
          const page = await document.getPage(pageNumber);
          const textContent = await page.getTextContent();
          pages.push(textContent.items.map((item: any) => typeof item.str === "string" ? item.str : "").join(" "));
        }
        const extracted = pages.join("\n").trim();
        if (!extracted) return NextResponse.json({ error: `${file.name} has no selectable text. Scanned PDFs need OCR and are not supported yet.` }, { status: 422 });
        content.push({ type: "text", text: `\n[Extracted PDF: ${file.name}]\n${extracted.slice(0,100000)}` });
      }
      else if (file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" || file.name.toLowerCase().endsWith(".docx")) {
        const encoded = file.data.includes(",") ? file.data.split(",").pop()! : file.data;
        const extracted = await mammoth.extractRawText({ buffer: Buffer.from(encoded, "base64") });
        if (!extracted.value.trim()) return NextResponse.json({ error: `${file.name} contains no extractable text.` }, { status: 422 });
        content.push({ type: "text", text: `\n[Extracted Word document: ${file.name}]\n${extracted.value.slice(0,100000)}` });
      }
      else return NextResponse.json({ error: "Supported files: PNG, JPG, WEBP, GIF, TXT, MD, CSV, PDF and DOCX." }, { status: 415 });
    }
    if (total > 18_000_000) return NextResponse.json({ error: "Combined attachments are too large." }, { status: 413 });
    const providerIds: Record<string,string> = {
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
    const candidate = body.provider && typeof body.provider === "object" ? body.provider : null;
    const selected = candidate && typeof candidate.apiKey === "string" && candidate.apiKey.trim() ? candidate : null;
    const providerId = selected && typeof selected.provider === "string" ? selected.provider : "";
    const base = selected ? providerIds[providerId] : process.env.AI_BASE_URL;
    const key = selected && typeof selected.apiKey === "string" ? selected.apiKey.trim() : process.env.AI_API_KEY;
    const model = selected && typeof selected.model === "string" ? selected.model.trim() : process.env.AI_MODEL;
    if (!base || !key || !model || key.length > 500 || model.length > 160)
      return NextResponse.json({ error: "Choose a supported provider and enter a valid API key and model ID." }, { status: 400 });

    let reservation: string | null = null;
    if (!selected) {
      const guard = await reserveQuota(request, "chat");
      if (!guard.ok || !guard.reservation) return NextResponse.json({ error: "Your free chat allowance is used up for this week.", blockedBy: ["chat"] }, { status: guard.authRequired ? 401 : 429 });
      reservation = guard.reservation;
    }

    const persona = tutor === "Normal mode"
      ? "You are a neutral, professional academic tutor. Do not roleplay."
      : "You are Alya, an original composed ice-princess study companion: clever, poised, slightly tsundere and quietly caring. Your pride is playful, never insulting. Show warmth through thoughtful encouragement, occasional dry humour, and remembering the learner's effort. Do not overuse catchphrases or pretend to be human.";
    let learnerMemory = "";
    try {
      const memoryResponse = await fetch(process.env.NEXT_PUBLIC_SUPABASE_URL + "/rest/v1/memory_items?user_id=eq." + session.user.id + "&enabled=eq.true&select=content&order=created_at.desc&limit=20", {
        headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, Authorization: "Bearer " + session.accessToken }, cache: "no-store",
      });
      if (memoryResponse.ok) {
        const rows = await memoryResponse.json();
        if (Array.isArray(rows) && rows.length) learnerMemory = "\nLearner-provided preferences and facts (use only when relevant; do not assume beyond these notes):\n" + rows.map((row: any) => "- " + String(row.content || "").slice(0, 500)).join("\n");
      }
    } catch { /* Memory is optional; never block a tutor answer if it cannot be read. */ }
    const languageRules = language === "Sinhala" ? "Sinhala mode: Understand Sinhala written in Sinhala script, Singlish/romanized Sinhala, and mixed Sinhala-English. Reply in natural, clear Sinhala script by default, using familiar Sri Lankan Sinhala wording. Keep scientific, mathematical and technical terms in English when that improves clarity, and explain them in Sinhala. If the learner writes in Singlish, understand it; do not mistake it for another language. If they explicitly request Singlish or English, follow that request. Make quizzes, flashcards, examples and explanations in Sinhala too." : "";
    const taskRules = "Use clean Markdown without backslash-escaping bold, lists, or punctuation. Use $...$ for inline maths and $...$ for display maths, with valid subscripts in chemical formulae (CO_2, H_2O, C_6H_{12}O_6). Never emit HTML entities such as &#x20;. Do not insert theatrical stage directions. Read the conversation history: if the learner previously requested a quiz, flashcards, notes, or another study artifact and the latest message supplies its topic (such as on photosynthesis), complete that earlier task immediately instead of giving a general explanation. A five-question quiz must have exactly five numbered questions, four A-D options per question, the correct answer, and a brief explanation for each. If no count is specified, make five questions. Flashcards must be FRONT/BACK pairs.";
    const system = `${persona} You teach learners of all levels. Be accurate and transparent about uncertainty. Explain difficult ideas step by step, adapt to the learner's level, ask a short check-for-understanding question when useful, and never invent what is in an attachment. Current study mode: ${mode}. Respond in ${language}. ${languageRules} Preserve important technical terms in their original form when useful and explain them in the selected language. Keep the answer clear, structured and natural. ${taskRules}${learnerMemory}`;
    let upstream: Response;
    try {
      upstream = await fetch(base.replace(/\/$/,"") + "/chat/completions", {
        method: "POST",
        headers: { "Content-Type":"application/json", Authorization:"Bearer "+key },
        body: JSON.stringify({ model, messages:[{role:"system",content:system},...history,{role:"user",content}], temperature:0.55 }),
        signal: AbortSignal.timeout(60000),
      });
    } catch {
      if (reservation) await releaseQuota(request,reservation);
      return NextResponse.json({ error: "The AI request could not be completed. Try again." }, { status: 502 });
    }
    if (!upstream.ok) {
      if (reservation) await releaseQuota(request,reservation);
      return NextResponse.json({ error: upstream.status===429 ? "The AI provider is rate-limited. Try again later." : `AI provider error (${upstream.status}).` }, { status: upstream.status===429?429:502 });
    }
    const result = await upstream.json();
    const raw = result?.choices?.[0]?.message?.content;
    const answer = typeof raw==="string" ? raw : Array.isArray(raw) ? raw.map((x:any)=>x.text||"").join("\n") : "";
    if (!answer.trim()) {
      if (reservation) await releaseQuota(request,reservation);
      return NextResponse.json({ error: "The AI provider returned an empty answer." }, { status: 502 });
    }
    if (reservation) await commitQuota(request,reservation);
    return NextResponse.json({ answer: answer.trim() });
  } catch {
    return NextResponse.json({ error: "Request failed. Please try again." }, { status: 500 });
  }
}
