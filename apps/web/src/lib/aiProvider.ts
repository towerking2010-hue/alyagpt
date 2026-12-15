export type ProviderFailure = {
  error: string;
  providerStatus: number;
  providerDetail?: string;
};

function safeDetail(value: unknown, apiKey?: string): string | undefined {
  if (typeof value !== "string") return undefined;
  let detail = value.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
  if (apiKey) detail = detail.split(apiKey).join("[redacted]");
  detail = detail.replace(/Bearer\s+[^\s,"]+/gi, "Bearer [redacted]");
  return detail ? detail.slice(0, 280) : undefined;
}

export async function readProviderFailure(response: Response, apiKey?: string): Promise<ProviderFailure> {
  let raw = "";
  try { raw = (await response.text()).slice(0, 12000); } catch { /* no response body */ }
  let parsed: any = null;
  try { parsed = raw ? JSON.parse(raw) : null; } catch { /* provider may return plain text */ }
  const detail = safeDetail(
    parsed?.error?.message ?? parsed?.message ?? parsed?.error ?? raw,
    apiKey,
  );
  const status = response.status;
  let error: string;
  if (status === 400) error = "The AI provider rejected this request. Check that the selected model supports the requested feature and that the model ID is correct.";
  else if (status === 401 || status === 403) error = "The AI provider did not accept this API key or the key lacks permission for this model.";
  else if (status === 404) error = "The selected AI model or endpoint was not found. Check the model ID in Account settings.";
  else if (status === 408 || status === 504) error = "The AI provider timed out. Try again.";
  else if (status === 429) error = "The AI provider rate limit or quota has been reached. Check the provider's usage limits or try again later.";
  else if (status === 502 || status === 503) error = "The AI provider is temporarily unavailable. Try again shortly or switch providers.";
  else if (status >= 500) error = "The AI provider encountered a server error. Try again shortly.";
  else error = "The AI provider could not complete this request.";
  return { error, providerStatus: status, ...(detail ? { providerDetail: detail } : {}) };
}

export function providerFailureForUser(failure: ProviderFailure): string {
  return failure.providerDetail
    ? `${failure.error} (HTTP ${failure.providerStatus}: ${failure.providerDetail})`
    : `${failure.error} (HTTP ${failure.providerStatus})`;
}
