import { requestUser, supabaseRpc } from "@/lib/supabaseAuth";

export type QuotaFeature = "chat" | "video" | "quiz" | "flashcards" | "callMinutes";
export type QuotaGuard = { ok: boolean; authRequired?: boolean; reservation?: string };

export async function reserveQuota(request: Request, feature: QuotaFeature): Promise<QuotaGuard> {
  const session = await requestUser(request);
  if (!session) return { ok: false, authRequired: true };
  try {
    const id = await supabaseRpc<string | null>(session.accessToken, "reserve_ai_usage", { p_feature: feature });
    return id ? { ok: true, reservation: id } : { ok: false };
  } catch {
    return { ok: false };
  }
}

export async function commitQuota(request: Request, reservation: string) {
  const session = await requestUser(request);
  if (!session) return false;
  return await supabaseRpc<boolean>(session.accessToken, "commit_ai_usage", { p_reservation_id: reservation });
}

export async function releaseQuota(request: Request, reservation: string) {
  const session = await requestUser(request);
  if (!session) return false;
  return await supabaseRpc<boolean>(session.accessToken, "release_ai_usage", { p_reservation_id: reservation });
}
