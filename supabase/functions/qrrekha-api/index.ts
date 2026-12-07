import { createClient } from "npm:@supabase/supabase-js@2.89.0";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const allowedOrigins = new Set([
  "https://qrrekha.pages.dev",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
]);

function response(data: unknown, status = 200, origin: string | null = null) {
  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Frame-Options": "DENY",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
    "Vary": "Origin",
  });
  if (origin && allowedOrigins.has(origin)) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    headers.set("Access-Control-Allow-Headers", "content-type, authorization");
    headers.set("Access-Control-Max-Age", "86400");
  }
  return new Response(JSON.stringify(data), { status, headers });
}

function validSlug(value: unknown): value is string {
  return typeof value === "string" && /^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])?$/.test(value);
}
function cleanText(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const v = value.trim();
  return v.length <= max ? v : null;
}
function validHttps(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 2048) return false;
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    if (url.protocol !== "https:" || url.username || url.password) return false;
    if (!host.includes(".") || host === "localhost" || host.endsWith(".localhost") ||
      host.endsWith(".local") || host.endsWith(".internal")) return false;
    if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host) || host.includes(":")) return false;
    return true;
  } catch { return false; }
}
function validLinks(value: unknown): Array<{ platform: string; label: string; url: string; position: number }> | null {
  if (!Array.isArray(value) || value.length < 1 || value.length > 12) return null;
  const out = [];
  for (let i = 0; i < value.length; i++) {
    const item = value[i];
    if (!item || typeof item !== "object") return null;
    const platform = cleanText(item.platform, 40);
    const label = cleanText(item.label, 60);
    if (!platform || !label || !validHttps(item.url)) return null;
    out.push({ platform, label, url: item.url, position: i });
  }
  return out;
}
function validTheme(value: unknown) {
  if (value === undefined) return undefined;
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const v = value as Record<string, unknown>;
  const hex = /^#[0-9a-fA-F]{6}$/;
  const mode = v.mode === "dark" ? "dark" : v.mode === "light" ? "light" : null;
  if (!mode) return null;
  for (const k of ["accent", "background", "surface", "text"]) {
    if (typeof v[k] !== "string" || !hex.test(v[k] as string)) return null;
  }
  return { mode, accent: v.accent, background: v.background, surface: v.surface, text: v.text };
}
async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
}
function newEditKey() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
}
function callerIp(req: Request) {
  return req.headers.get("cf-connecting-ip") ??
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    "unknown";
}
async function rateLimit(req: Request, action: string, limit: number, seconds: number) {
  const hash = await sha256("qrrekha:" + action + ":" + callerIp(req));
  const { data, error } = await supabase.rpc("consume_rate_limit", {
    p_key_hash: hash, p_limit: limit, p_window_seconds: seconds,
  });
  if (error) throw error;
  return data === true;
}
async function verifyEditKey(profileId: string, key: string) {
  const { data: secret, error } = await supabase
    .from("profile_edit_keys")
    .select("key_hash, failed_attempts, locked_until")
    .eq("profile_id", profileId)
    .maybeSingle();
  if (error || !secret) return false;
  if (secret.locked_until && new Date(secret.locked_until).getTime() > Date.now()) return false;
  const candidate = await sha256(key);
  let mismatch = 0;
  for (let i = 0; i < 64; i++) mismatch |= candidate.charCodeAt(i) ^ secret.key_hash.charCodeAt(i);
  if (mismatch !== 0) {
    const attempts = Math.min(20, (secret.failed_attempts ?? 0) + 1);
    await supabase.from("profile_edit_keys").update({
      failed_attempts: attempts,
      locked_until: attempts >= 8 ? new Date(Date.now() + 15 * 60 * 1000).toISOString() : null,
    }).eq("profile_id", profileId);
    return false;
  }
  await supabase.from("profile_edit_keys").update({ failed_attempts: 0, locked_until: null })
    .eq("profile_id", profileId);
  return true;
}
async function replaceLinks(profileId: string, links: Array<{ platform: string; label: string; url: string; position: number }>) {
  const { error: deleteError } = await supabase.from("profile_links").delete().eq("profile_id", profileId);
  if (deleteError) throw deleteError;
  if (links.length) {
    const { error } = await supabase.from("profile_links").insert(links.map(x => ({ ...x, profile_id: profileId })));
    if (error) throw error;
  }
}
async function authenticatedAccount(req: Request) {
  const authorization = req.headers.get("authorization") || "";
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  if (!match) return null;
  const { data, error } = await supabase.auth.getUser(match[1]);
  if (error || !data.user) return null;
  return data.user;
}
async function authenticatedUser(req: Request): Promise<string | null> {
  const user = await authenticatedAccount(req);
  return user?.id ?? null;
}
function isQrrekhaAdmin(user: { email?: string; email_confirmed_at?: string | null } | null) {
  return user?.email?.toLowerCase() === "khelkutumb@gmail.com" && !!user.email_confirmed_at;
}
// Call only after authenticatedAccount() has verified this same bearer token
// with Supabase Auth. auth_time records the user's actual authentication time;
// iat changes when a token is refreshed and is not suitable for reauthentication.
function hasRecentAuthentication(req: Request, verifiedUserId: string, maxAgeSeconds = 300) {
  const match = (req.headers.get("authorization") || "").match(/^Bearer\s+(.+)$/i);
  if (!match) return false;
  try {
    const payloadPart = match[1].split(".")[1];
    if (!payloadPart) return false;
    const normalized = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
    const payload = JSON.parse(atob(padded));
    const authTime = Number(payload.auth_time);
    const age = Date.now() / 1000 - authTime;
    return payload.sub === verifiedUserId &&
      Number.isFinite(authTime) && age >= 0 && age <= maxAgeSeconds;
  } catch { return false; }
}

async function handle(req: Request) {
  const origin = req.headers.get("origin");
  if (origin && !allowedOrigins.has(origin)) return response({ error: "Origin not allowed" }, 403, null);
  if (req.method === "OPTIONS") return response({ ok: true }, 200, origin);
  if (req.method === "GET") {
    const url = new URL(req.url);
    if (url.searchParams.get("admin") === "overview") {
      const admin = await authenticatedAccount(req);
      if (!isQrrekhaAdmin(admin)) return response({ error: "Administrator access is restricted to the verified Qrrekha owner account." }, 403, origin);
      if (!await rateLimit(req, "admin-overview", 30, 60)) return response({ error: "Too many requests." }, 429, origin);
      const [{ data: userPage, error: userError }, { data: profiles, error: profileError }, { data: reports, error: reportError }, { data: accountProfiles, error: accountProfileError }] = await Promise.all([
        supabase.auth.admin.listUsers({ page: 1, perPage: 100 }),
        supabase.from("profiles").select("id,slug,display_name,owner_id,is_published,created_at,updated_at").order("created_at", { ascending: false }).limit(200),
        supabase.from("profile_reports").select("id,status").limit(1000),
        supabase.from("user_profiles").select("user_id,username,full_name,avatar_url,created_at").limit(200)
      ]);
      if (userError || profileError || reportError || accountProfileError) return response({ error: "Unable to load the admin overview." }, 500, origin);
      const users = (userPage?.users ?? []).map(user => ({
        id: user.id, email: user.email, created_at: user.created_at,
        last_sign_in_at: user.last_sign_in_at, email_confirmed_at: user.email_confirmed_at,
        banned_until: user.banned_until ?? null
      }));
      return response({
        users, profiles: profiles ?? [], accountProfiles: accountProfiles ?? [],
        stats: {
          totalUsers: users.length, totalSocialProfiles: (profiles ?? []).length,
          publishedProfiles: (profiles ?? []).filter(p => p.is_published).length,
          totalReports: (reports ?? []).length, openReports: (reports ?? []).filter(r => r.status === "new").length
        },
        userListLimited: users.length === 100
      }, 200, origin);
    }
    if (url.searchParams.get("admin") === "reports") {
      const admin = await authenticatedAccount(req);
      if (!isQrrekhaAdmin(admin)) return response({ error: "Administrator access is required." }, 403, origin);
      if (!await rateLimit(req, "admin-reports", 60, 60)) return response({ error: "Too many requests." }, 429, origin);
      const { data: reports, error } = await supabase.from("profile_reports")
        .select("id,profile_id,profile_slug,reason,details,status,created_at,reviewed_at")
        .order("created_at", { ascending: false }).limit(100);
      if (error) return response({ error: "Unable to load reports." }, 500, origin);
      return response({ reports: reports ?? [] }, 200, origin);
    }
    if (url.searchParams.get("mine") === "1") {
      const ownerId = await authenticatedUser(req);
      if (!ownerId) return response({ error: "Please sign in to view your profiles." }, 401, origin);
      if (!await rateLimit(req, "mine", 60, 60)) return response({ error: "Too many requests. Please try again shortly." }, 429, origin);
      const { data: profiles, error } = await supabase.from("profiles")
        .select("id,slug,display_name,headline,bio,avatar_url,cover_url,theme,is_published,created_at,updated_at")
        .eq("owner_id", ownerId).order("created_at", { ascending: false });
      if (error) return response({ error: "Unable to load your profiles." }, 500, origin);
      const ids = (profiles ?? []).map(p => p.id);
      const { data: links, error: linksError } = ids.length
        ? await supabase.from("profile_links").select("id,profile_id,platform,label,url,position,is_active").in("profile_id", ids).order("position", { ascending: true })
        : { data: [], error: null };
      if (linksError) return response({ error: "Unable to load your profile links." }, 500, origin);
      return response({ profiles: (profiles ?? []).map(profile => ({
        ...profile, links: (links ?? []).filter(link => link.profile_id === profile.id && link.is_active)
      })) }, 200, origin);
    }
    const slug = url.searchParams.get("slug");
    if (!validSlug(slug)) return response({ error: "A valid profile slug is required" }, 400, origin);
    if (!await rateLimit(req, "read", 120, 60)) return response({ error: "Too many requests" }, 429, origin);
    const { data: profile, error } = await supabase.from("profiles")
      .select("id,slug,display_name,headline,bio,avatar_url,cover_url,theme,created_at,updated_at")
      .eq("slug", slug).eq("is_published", true).maybeSingle();
    if (error) return response({ error: "Unable to load profile" }, 500, origin);
    if (!profile) return response({ error: "Profile not found" }, 404, origin);
    const { data: links, error: linkError } = await supabase.from("profile_links")
      .select("id,platform,label,url,position").eq("profile_id", profile.id)
      .eq("is_active", true).order("position", { ascending: true });
    if (linkError) return response({ error: "Unable to load profile links" }, 500, origin);
    return response({ profile, links: links ?? [] }, 200, origin);
  }
  if (req.method !== "POST") return response({ error: "Method not allowed" }, 405, origin);
  const raw = await req.text();
  if (raw.length > 65536) return response({ error: "Request too large" }, 413, origin);
  let body: Record<string, unknown>;
  try { body = JSON.parse(raw); } catch { return response({ error: "Invalid JSON" }, 400, origin); }
  const action = body.action;
  if (action === "delete-account") {
    const account = await authenticatedAccount(req);
    if (!account) return response({ error: "Please sign in again before deleting your account." }, 401, origin);
    if (!hasRecentAuthentication(req, account.id)) return response({ error: "Please confirm your password again before deleting your account." }, 401, origin);
    if (!await rateLimit(req, "account-delete:" + account.id, 3, 3600)) {
      return response({ error: "Account deletion limit reached. Please try again later." }, 429, origin);
    }
    const { error: deleteError } = await supabase.auth.admin.deleteUser(account.id);
    if (deleteError) return response({ error: "Unable to delete your account. Please try again." }, 500, origin);
    return response({ ok: true }, 200, origin);
  }
  if (action === "moderate-report" || action === "unpublish-reported-profile") {
    const admin = await authenticatedAccount(req);
    if (!isQrrekhaAdmin(admin)) return response({ error: "Administrator access is required." }, 403, origin);
    if (!await rateLimit(req, "admin-moderate", 60, 60)) return response({ error: "Too many requests." }, 429, origin);
    const reportId = body.reportId;
    if (typeof reportId !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(reportId)) {
      return response({ error: "Invalid report reference." }, 400, origin);
    }
    const { data: report, error: reportLookupError } = await supabase.from("profile_reports")
      .select("id,profile_id").eq("id", reportId).maybeSingle();
    if (reportLookupError || !report) return response({ error: "Report not found." }, 404, origin);
    if (action === "unpublish-reported-profile") {
      if (!report.profile_id) return response({ error: "The reported profile is no longer available." }, 404, origin);
      const { error: unpublishError } = await supabase.from("profiles")
        .update({ is_published: false }).eq("id", report.profile_id);
      if (unpublishError) return response({ error: "Unable to unpublish the reported profile." }, 500, origin);
    }
    const status = action === "unpublish-reported-profile" ? "reviewed" : body.status;
    if (status !== "reviewed" && status !== "dismissed") return response({ error: "Invalid report status." }, 400, origin);
    const { error: updateError } = await supabase.from("profile_reports").update({
      status, reviewed_by: admin!.id, reviewed_at: new Date().toISOString(),
    }).eq("id", reportId);
    if (updateError) return response({ error: "Unable to update report status." }, 500, origin);
    return response({ ok: true, status }, 200, origin);
  }
  if (action === "report") {
    if (!await rateLimit(req, "report", 5, 3600)) {
      return response({ error: "Report limit reached. Please try again later." }, 429, origin);
    }
    const slug = body.slug;
    const reason = body.reason;
    const details = cleanText(body.details ?? "", 2000);
    const allowedReasons = ["spam", "abuse", "impersonation", "malicious-link", "other"];
    if (!validSlug(slug) || typeof reason !== "string" || !allowedReasons.includes(reason) || details === null) {
      return response({ error: "Please check the report details." }, 400, origin);
    }
    const { data: profile, error: profileError } = await supabase.from("profiles")
      .select("id").eq("slug", slug).eq("is_published", true).maybeSingle();
    if (profileError || !profile) return response({ error: "Profile not found." }, 404, origin);
    const { error: reportError } = await supabase.from("profile_reports").insert({
      profile_id: profile.id, profile_slug: slug, reason, details,
    });
    if (reportError) return response({ error: "Unable to submit the report. Please try again." }, 500, origin);
    return response({ ok: true }, 201, origin);
  }
  if (action === "consume-avatar-upload") {
    const path = body.path;
    const token = body.token;
    const contentType = body.contentType;
    if (typeof path !== "string" || !/^social\/[0-9a-f-]{36}\.(jpg|png|webp)$/i.test(path) ||
      typeof token !== "string" || !/^[a-f0-9]{64}$/i.test(token) ||
      typeof contentType !== "string" || !["image/jpeg", "image/png", "image/webp"].includes(contentType)) {
      return response({ error: "Invalid upload authorization." }, 400, origin);
    }
    const { data, error } = await supabase.from("qrrekha_upload_tokens")
      .delete()
      .eq("path", path)
      .eq("token_hash", await sha256(token))
      .eq("content_type", contentType)
      .gt("expires_at", new Date().toISOString())
      .select("path, content_type")
      .maybeSingle();
    if (error || !data) return response({ error: "Invalid or expired upload authorization." }, 401, origin);
    return response({ ok: true, path: data.path, contentType: data.content_type }, 200, origin);
  }

  if (action === "avatar-upload-url") {
    const types: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
    const contentType = body.contentType;
    if (typeof contentType !== "string" || !types[contentType]) return response({ error: "Choose a JPG, PNG or WebP image." }, 400, origin);
    if (!await rateLimit(req, "avatar-upload", 12, 3600)) return response({ error: "Photo upload limit reached. Try again later." }, 429, origin);
    const path = "social/" + crypto.randomUUID() + "." + types[contentType];
    const token = newEditKey();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
    const { error } = await supabase.from("qrrekha_upload_tokens").insert({
      path, token_hash: await sha256(token), content_type: contentType, expires_at: expiresAt,
    });
    if (error) return response({ error: "Unable to prepare the profile photo upload." }, 500, origin);
    await supabase.from("qrrekha_upload_tokens").delete()
      .lt("expires_at", new Date(Date.now() - 60 * 60 * 1000).toISOString());
    const uploadUrl = "https://qrrekha-media.sportmitr-edge.workers.dev/" + path;
    return response({ path, token, publicUrl: uploadUrl, uploadUrl }, 201, origin);
  }

  if (action === "create") {
    const ownerId = await authenticatedUser(req);
    const editKey = ownerId ? null : newEditKey();
    if (!await rateLimit(req, "create", 12, 3600)) return response({ error: "Creation limit reached. Try again later." }, 429, origin);
    const slug = body.slug;
    const displayName = cleanText(body.displayName, 80);
    const headline = cleanText(body.headline ?? "", 120);
    const bio = cleanText(body.bio ?? "", 1000);
    const links = validLinks(body.links);
    const theme = validTheme(body.theme);
    if (!validSlug(slug) || !displayName || headline === null || bio === null || !links || theme === null ||
      (body.avatarUrl !== undefined && body.avatarUrl !== null && !validHttps(body.avatarUrl)) ||
      (body.coverUrl !== undefined && body.coverUrl !== null && !validHttps(body.coverUrl))) {
      return response({ error: "Please check the profile details and links." }, 400, origin);
    }
    const { data: profile, error } = await supabase.from("profiles").insert({
      slug, ...(ownerId ? { owner_id: ownerId } : {}), display_name: displayName, headline, bio,
      avatar_url: body.avatarUrl ?? null, cover_url: body.coverUrl ?? null,
      ...(theme ? { theme } : {}),
      is_published: body.isPublished !== false,
    }).select("id,slug,display_name,headline,bio,avatar_url,cover_url,theme,is_published").single();
    if (error) {
      if (error.code === "23505") return response({ error: "That profile URL is already taken." }, 409, origin);
      return response({ error: "Unable to create profile." }, 500, origin);
    }
    try {
      await replaceLinks(profile.id, links);
      if (editKey) {
        const { error: keyError } = await supabase.from("profile_edit_keys").insert({ profile_id: profile.id, key_hash: await sha256(editKey) });
        if (keyError) throw keyError;
      }
    } catch {
      await supabase.from("profiles").delete().eq("id", profile.id);
      return response({ error: "Unable to save profile details. Please try again." }, 500, origin);
    }
    return response({ profile, links, ...(editKey ? { editKey } : {}) }, 201, origin);
  }
  if (action === "manage" || action === "update" || action === "delete" || action === "rotate-key") {
    const slug = body.slug;
    const editKey = typeof body.editKey === "string" ? body.editKey : "";
    if (!validSlug(slug)) return response({ error: "Invalid profile address." }, 400, origin);
    if (!await rateLimit(req, "edit:" + slug, 30, 60)) return response({ error: "Too many requests" }, 429, origin);
    const { data: profile, error } = await supabase.from("profiles").select("id,slug,owner_id,display_name,headline,bio,avatar_url,cover_url,theme,is_published,created_at,updated_at")
      .eq("slug", slug).maybeSingle();
    if (error || !profile) return response({ error: "Profile not found." }, 404, origin);
    if (profile.owner_id) {
      const ownerId = await authenticatedUser(req);
      if (!ownerId || ownerId !== profile.owner_id) return response({ error: "Sign in with the account that owns this profile." }, 403, origin);
    } else if (!/^[a-f0-9]{64}$/.test(editKey) || !await verifyEditKey(profile.id, editKey)) {
      return response({ error: "Invalid profile credentials or editing temporarily locked." }, 403, origin);
    }
    if (action === "manage") {
      const { data: links, error: linksError } = await supabase.from("profile_links")
        .select("id,platform,label,url,position,is_active").eq("profile_id", profile.id)
        .order("position", { ascending: true });
      if (linksError) return response({ error: "Unable to load profile links." }, 500, origin);
      return response({ profile, links: links ?? [] }, 200, origin);
    }
    if (action === "delete") {
      const { error: deleteError } = await supabase.from("profiles").delete().eq("id", profile.id);
      if (deleteError) return response({ error: "Unable to delete profile." }, 500, origin);
      return response({ ok: true }, 200, origin);
    }
    if (action === "rotate-key") {
      const nextKey = newEditKey();
      const { error: rotateError } = await supabase.from("profile_edit_keys").update({
        key_hash: await sha256(nextKey), failed_attempts: 0, locked_until: null, rotated_at: new Date().toISOString(),
      }).eq("profile_id", profile.id);
      if (rotateError) return response({ error: "Unable to rotate edit key." }, 500, origin);
      return response({ editKey: nextKey, warning: "Save this new edit key. The previous key no longer works." }, 200, origin);
    }
    const patch: Record<string, unknown> = {};
    if (body.displayName !== undefined) {
      const v = cleanText(body.displayName, 80); if (!v) return response({ error: "Invalid display name." }, 400, origin);
      patch.display_name = v;
    }
    if (body.headline !== undefined) {
      const v = cleanText(body.headline, 120); if (v === null) return response({ error: "Invalid headline." }, 400, origin);
      patch.headline = v;
    }
    if (body.bio !== undefined) {
      const v = cleanText(body.bio, 1000); if (v === null) return response({ error: "Invalid bio." }, 400, origin);
      patch.bio = v;
    }
    if (body.avatarUrl !== undefined) {
      if (body.avatarUrl !== null && !validHttps(body.avatarUrl)) return response({ error: "Avatar URL must use HTTPS." }, 400, origin);
      patch.avatar_url = body.avatarUrl;
    }
    if (body.coverUrl !== undefined) {
      if (body.coverUrl !== null && !validHttps(body.coverUrl)) return response({ error: "Cover URL must use HTTPS." }, 400, origin);
      patch.cover_url = body.coverUrl;
    }
    if (body.theme !== undefined) {
      const v = validTheme(body.theme); if (!v) return response({ error: "Invalid theme." }, 400, origin);
      patch.theme = v;
    }
    if (body.isPublished !== undefined) {
      if (typeof body.isPublished !== "boolean") return response({ error: "Invalid publish setting." }, 400, origin);
      patch.is_published = body.isPublished;
    }
    if (Object.keys(patch).length) {
      const { error: updateError } = await supabase.from("profiles").update(patch).eq("id", profile.id);
      if (updateError) return response({ error: "Unable to update profile." }, 500, origin);
    }
    if (body.links !== undefined) {
      const links = validLinks(body.links);
      if (!links) return response({ error: "Invalid profile links." }, 400, origin);
      try { await replaceLinks(profile.id, links); } catch {
        return response({ error: "Unable to update profile links." }, 500, origin);
      }
    }
    return response({ ok: true }, 200, origin);
  }
  return response({ error: "Unknown action." }, 400, origin);
}

Deno.serve(async (req: Request) => {
  try { return await handle(req); }
  catch (error) {
    console.error("Qrrekha API error", error);
    return response({ error: "Internal server error." }, 500, req.headers.get("origin"));
  }
});
