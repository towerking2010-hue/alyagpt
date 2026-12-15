import { NextResponse } from "next/server";
import { requestUser } from "@/lib/supabaseAuth";

export const runtime = "nodejs";
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const headers = (token: string) => ({ apikey: KEY!, Authorization: "Bearer " + token, "Content-Type": "application/json" });
const isUuid = (value: unknown): value is string => typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);

async function readTable(token: string, table: string, query: string) {
  const response = await fetch(`${URL}/rest/v1/${table}?${query}`, { headers: headers(token), cache: "no-store" });
  if (!response.ok) throw new Error("Could not read " + table);
  return await response.json();
}
async function upsert(token: string, table: string, rows: unknown[]) {
  if (!rows.length) return;
  const response = await fetch(`${URL}/rest/v1/${table}?on_conflict=id`, {
    method: "POST",
    headers: { ...headers(token), Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify(rows),
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Could not save " + table);
}

export async function GET(request: Request) {
  const session = await requestUser(request);
  if (!session) return NextResponse.json({ error: "Sign in to sync your study space." }, { status: 401 });
  try {
    const [conversations, messages, notes, memories, sets] = await Promise.all([
      readTable(session.accessToken, "conversations", "select=id,title,tutor_mode,study_mode,created_at,updated_at&order=updated_at.desc"),
      readTable(session.accessToken, "messages", "select=id,conversation_id,role,content,attachments,pinned,created_at&order=created_at.asc"),
      readTable(session.accessToken, "notes", "select=id,title,body,created_at,updated_at&order=updated_at.desc"),
      readTable(session.accessToken, "memory_items", "select=id,content,enabled,created_at&order=created_at.asc"),
      readTable(session.accessToken, "study_sets", "select=id,kind,title,source_text,content,created_at&order=created_at.desc"),
    ]);
    return NextResponse.json({ conversations, messages, notes, memories, sets });
  } catch {
    return NextResponse.json({ error: "Cloud data could not be loaded." }, { status: 502 });
  }
}

export async function POST(request: Request) {
  const session = await requestUser(request);
  if (!session) return NextResponse.json({ error: "Sign in to sync your study space." }, { status: 401 });
  try {
    const body = await request.json();
    const uid = session.user.id;
    const conversations = Array.isArray(body.conversations) ? body.conversations.slice(0, 100).filter((c: any) => isUuid(c.id)).map((c: any) => ({
      id: c.id, user_id: uid, title: String(c.title || "New chat").slice(0, 120),
      tutor_mode: c.tutor_mode === "normal" ? "normal" : "alya",
      study_mode: String(c.study_mode || "tutor").slice(0, 30), updated_at: c.updated_at || new Date().toISOString(),
    })) : [];
    const messages = Array.isArray(body.messages) ? body.messages.slice(0, 1000).filter((m: any) => isUuid(m.id) && isUuid(m.conversation_id) && ["user", "assistant"].includes(m.role)).map((m: any) => ({
      id: m.id, user_id: uid, conversation_id: m.conversation_id, role: m.role,
      content: String(m.content || "").slice(0, 20000), attachments: Array.isArray(m.attachments) ? m.attachments.slice(0, 5) : [],
      pinned: Boolean(m.pinned), created_at: m.created_at || new Date().toISOString(),
    })) : [];
    const notes = Array.isArray(body.notes) ? body.notes.slice(0, 200).filter((n: any) => isUuid(n.id)).map((n: any) => ({
      id: n.id, user_id: uid, title: String(n.title || "Note").slice(0, 120),
      body: String(n.body || "").slice(0, 20000), updated_at: n.updated_at || new Date().toISOString(),
    })) : [];
    const memories = Array.isArray(body.memories) ? body.memories.slice(0, 100).filter((m: any) => typeof m === "string" && m.trim()).map((m: string) => ({
      user_id: uid, content: m.trim().slice(0, 2000), enabled: body.memoryEnabled !== false,
    })) : [];
    const studySets = Array.isArray(body.studySets) ? body.studySets.slice(0, 100).filter((s: any) => isUuid(s.id) && ["quiz", "flashcards", "lesson"].includes(s.kind)).map((s: any) => ({
      id: s.id, user_id: uid, kind: s.kind, title: String(s.title || "Study set").slice(0, 160),
      source_text: String(s.topic || s.source_text || "").slice(0, 5000),
      content: s.content && typeof s.content === "object" ? s.content : {
        questions: Array.isArray(s.questions) ? s.questions.slice(0, 30) : undefined,
        cards: Array.isArray(s.cards) ? s.cards.slice(0, 50) : undefined,
        reviewSchedule: s.reviewSchedule && typeof s.reviewSchedule === "object" ? s.reviewSchedule : undefined,
      },
      created_at: s.createdAt || s.created_at || new Date().toISOString(),
    })) : [];

    await upsert(session.accessToken, "conversations", conversations);
    await upsert(session.accessToken, "messages", messages);
    await upsert(session.accessToken, "notes", notes);
    await upsert(session.accessToken, "study_sets", studySets);

    if (typeof body.memoryEnabled === "boolean") {
      const response = await fetch(URL + "/rest/v1/memory_items?user_id=eq." + uid, {
        method: "PATCH", headers: { ...headers(session.accessToken), Prefer: "return=minimal" },
        body: JSON.stringify({ enabled: body.memoryEnabled }), cache: "no-store",
      });
      if (!response.ok) throw new Error("Could not update memory preference");
    }
    if (memories.length) {
      const old = await readTable(session.accessToken, "memory_items", "select=id,content");
      const existing = new Set(old.map((item: any) => item.content));
      const fresh = memories.filter((item: any) => !existing.has(item.content));
      if (fresh.length) {
        const response = await fetch(`${URL}/rest/v1/memory_items`, {
          method: "POST", headers: { ...headers(session.accessToken), Prefer: "return=minimal" },
          body: JSON.stringify(fresh), cache: "no-store",
        });
        if (!response.ok) throw new Error("Could not save memories");
      }
    }
    return NextResponse.json({ ok: true, saved: { conversations: conversations.length, messages: messages.length, notes: notes.length, memories: memories.length, studySets: studySets.length } });
  } catch {
    return NextResponse.json({ error: "Cloud sync failed. Your local copy remains available." }, { status: 502 });
  }
}

export async function DELETE(request: Request) {
  const session = await requestUser(request);
  if (!session) return NextResponse.json({ error: "Sign in to manage saved study sets." }, { status: 401 });
  const url = new globalThis.URL(request.url);
  const id = url.searchParams.get("id");
  const resource = url.searchParams.get("resource") === "note" ? "notes" : "study_sets";
  if (!isUuid(id)) return NextResponse.json({ error: "A valid item ID is required." }, { status: 400 });
  try {
    const response = await fetch(`${URL}/rest/v1/${resource}?id=eq.${id}&user_id=eq.${session.user.id}`, {
      method: "DELETE",
      headers: { apikey: KEY!, Authorization: "Bearer " + session.accessToken, Prefer: "return=minimal" },
      cache: "no-store",
    });
    if (!response.ok) return NextResponse.json({ error: "Could not delete this saved item." }, { status: 502 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not delete this saved item." }, { status: 502 });
  }
}
