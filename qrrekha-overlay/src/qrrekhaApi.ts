import { getAccessToken } from "./qrrekhaAuth";

const API_URL = import.meta.env.VITE_QRREKHA_API_URL || "https://wymsoqrqptqdggcjrtlg.supabase.co/functions/v1/qrrekha-api";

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
  return parseResponse<{ profile: PublicProfile; links: ProfileLink[]; editKey?: string }>(
    await fetch(API_URL, { method: "POST", headers: { "Content-Type": "application/json", ...await authHeaders() }, body: JSON.stringify({ action: "create", ...payload }) })
  );
}
export async function uploadProfileAvatar(file: File): Promise<string> {
  const contentType = file.type;
  if (!["image/jpeg", "image/png", "image/webp"].includes(contentType) || file.size > 5 * 1024 * 1024) {
    throw new Error("Choose a JPG, PNG or WebP image under 5 MB.");
  }
  const ticket = await parseResponse<{ path: string; token: string; publicUrl: string; uploadUrl: string }>(await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...await authHeaders() },
    body: JSON.stringify({ action: "avatar-upload-url", contentType }),
  }));
  const uploaded = await parseResponse<{ ok: boolean; path: string; publicUrl: string }>(await fetch(ticket.uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": contentType, "X-Qrrekha-Upload-Token": ticket.token },
    body: file,
  }));
  if (!uploaded.ok || uploaded.path !== ticket.path) throw new Error("The profile photo could not be saved.");
  return uploaded.publicUrl || ticket.publicUrl;
}

export async function fetchManageProfile(slug: string, editKey: string): Promise<OwnedProfile> {
  const response = await fetch(API_URL, { method: "POST", headers: { "Content-Type": "application/json", ...await authHeaders() }, body: JSON.stringify({ action: "manage", slug, editKey }) });
  const value = await parseResponse<{ profile: OwnedProfile; links: ProfileLink[] }>(response);
  return { ...value.profile, links: value.links };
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

export type ProfileReport = {
  id: string;
  profile_id: string | null;
  profile_slug: string;
  reason: string;
  details: string;
  status: "new" | "reviewed" | "dismissed";
  created_at: string;
  reviewed_at: string | null;
};
export async function fetchAdminReports(): Promise<ProfileReport[]> {
  const headers = await authHeaders();
  if (!headers.Authorization) throw new Error("Please sign in with an administrator account.");
  const response = await fetch(`${API_URL}?admin=reports`, { headers });
  return (await parseResponse<{ reports: ProfileReport[] }>(response)).reports;
}
export async function moderateProfileReport(reportId: string, status: "reviewed" | "dismissed") {
  return parseResponse<{ ok: boolean; status: string }>(await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...await authHeaders() },
    body: JSON.stringify({ action: "moderate-report", reportId, status }),
  }));
}
export async function unpublishReportedProfile(reportId: string) {
  return parseResponse<{ ok: boolean; status: string }>(await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...await authHeaders() },
    body: JSON.stringify({ action: "unpublish-reported-profile", reportId }),
  }));
}

export async function deleteMyAccount() {
  const headers = await authHeaders();
  if (!headers.Authorization) throw new Error("Please sign in again before deleting your account.");
  return parseResponse<{ ok: boolean }>(await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify({ action: "delete-account" }),
  }));
}


export type AdminOverview = {
  users: Array<{id:string;email?:string;created_at:string;last_sign_in_at?:string|null;email_confirmed_at?:string|null;banned_until?:string|null}>;
  profiles: Array<{id:string;slug:string;display_name:string;owner_id:string|null;is_published:boolean;created_at:string;updated_at:string}>;
  accountProfiles: Array<{user_id:string;username:string;full_name:string;avatar_url:string|null;created_at:string}>;
  stats:{totalUsers:number;totalSocialProfiles:number;publishedProfiles:number;totalReports:number;openReports:number};
  userListLimited:boolean;
};
export async function fetchAdminOverview():Promise<AdminOverview>{
 const headers=await authHeaders();if(!headers.Authorization)throw new Error("Sign in with the Qrrekha owner account.");
 const response=await fetch(`${API_URL}?admin=overview`,{headers});
 return parseResponse<AdminOverview>(response);
}
