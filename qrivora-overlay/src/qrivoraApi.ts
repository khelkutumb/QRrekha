import { getAccessToken } from "./qrivoraAuth";

const API_URL = import.meta.env.VITE_QRIVORA_API_URL || "https://wymsoqrqptqdggcjrtlg.supabase.co/functions/v1/qrivora-api";

export type ProfileLink = { id?: string; platform: string; label: string; url: string; position?: number };
export type PublicProfile = {
  id: string; slug: string; display_name: string; headline: string; bio: string;
  avatar_url: string | null; cover_url: string | null;
  theme: { mode: "light" | "dark"; accent: string; background: string; surface: string; text: string };
  created_at?: string; updated_at?: string;
};
export type ProfilePayload = { profile: PublicProfile; links: ProfileLink[] };

async function authHeaders(): Promise<Record<string, string>> {
  const token = await getAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}
export type OwnedProfile = PublicProfile & { is_published: boolean; links: ProfileLink[] };
export async function fetchMyProfiles(): Promise<OwnedProfile[]> {
  const headers = await authHeaders();
  if (!headers.Authorization) throw new Error("Please sign in to view your profiles.");
  const response = await fetch(`${API_URL}?mine=1`, { headers });
  return (await parseResponse<{ profiles: OwnedProfile[] }>(response)).profiles;
}

async function parseResponse<T>(response: Response): Promise<T> {
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || "The request could not be completed.");
  return body as T;
}
export async function fetchHostedProfile(slug: string): Promise<ProfilePayload> {
  return parseResponse(await fetch(`${API_URL}?slug=${encodeURIComponent(slug)}`));
}
export async function submitProfileReport(slug: string, reason: string, details: string) {
  return parseResponse<{ ok: boolean }>(
    await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "report", slug, reason, details }),
    })
  );
}
export async function createHostedProfile(payload: Record<string, unknown>) {
  return parseResponse<{ profile: PublicProfile; links: ProfileLink[] }>(
    await fetch(API_URL, { method: "POST", headers: { "Content-Type": "application/json", ...await authHeaders() }, body: JSON.stringify({ action: "create", ...payload }) })
  );
}
export async function updateHostedProfile(payload: Record<string, unknown>) {
  return parseResponse<{ ok: boolean }>(
    await fetch(API_URL, { method: "POST", headers: { "Content-Type": "application/json", ...await authHeaders() }, body: JSON.stringify({ action: "update", ...payload }) })
  );
}
export async function rotateHostedProfileKey(slug: string, editKey: string) {
  return parseResponse<{ editKey: string; warning: string }>(
    await fetch(API_URL, { method: "POST", headers: { "Content-Type": "application/json", ...await authHeaders() }, body: JSON.stringify({ action: "rotate-key", slug, editKey }) })
  );
}
export async function deleteHostedProfile(slug: string, editKey: string) {
  return parseResponse<{ ok: boolean }>(
    await fetch(API_URL, { method: "POST", headers: { "Content-Type": "application/json", ...await authHeaders() }, body: JSON.stringify({ action: "delete", slug, editKey }) })
  );
}
export function parseLinkLines(value: string): ProfileLink[] {
  return value.split("\n").map(x => x.trim()).filter(Boolean).map((line, index) => {
    const [labelRaw, urlRaw] = line.split("|").map(x => x.trim());
    if (!labelRaw || !urlRaw) throw new Error("Use one link per line: Label | https://example.com");
    let url: URL;
    try { url = new URL(urlRaw); } catch { throw new Error("Enter a valid web address for each social link."); }
    const host = url.hostname.toLowerCase();
    if (url.protocol !== "https:" || url.username || url.password || !host.includes(".") ||
      host === "localhost" || host.endsWith(".localhost") ||
      /^\d{1,3}(?:\.\d{1,3}){3}$/.test(host) || host.includes(":")) {
      throw new Error("Every link must be a public HTTPS address.");
    }
    return { platform: labelRaw.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "link", label: labelRaw.slice(0, 60), url: url.href, position: index };
  });
}
