import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { fetchHostedProfile, submitProfileReport, type ProfilePayload } from "./qrivoraApi";

const reportReasons = [
  { value: "spam", label: "Spam or misleading content" },
  { value: "abuse", label: "Harassment or abusive content" },
  { value: "impersonation", label: "Impersonation" },
  { value: "malicious-link", label: "Suspicious or harmful link" },
  { value: "other", label: "Something else" },
];

export default function HostedProfile({ slug }: { slug: string }) {
  const [data, setData] = useState<ProfilePayload | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("spam");
  const [reportDetails, setReportDetails] = useState("");
  const [reportBusy, setReportBusy] = useState(false);
  const [reportMessage, setReportMessage] = useState("");
  const [reportError, setReportError] = useState("");
  const url = `${window.location.origin}/p/${encodeURIComponent(slug)}`;

  useEffect(() => {
    let live = true;
    fetchHostedProfile(slug).then(value => {
      if (!live) return;
      setData(value);
      const title = value.profile.display_name + " | Qrrekha";
      const description = (value.profile.bio || value.profile.headline || ("View " + value.profile.display_name + "'s links on Qrrekha.")).slice(0, 200);
      const canonicalUrl = window.location.origin + "/p/" + encodeURIComponent(slug);
      document.title = title;
      const setMeta = (attribute: "name" | "property", key: string, content: string) => {
        let tag = document.querySelector(`meta[${attribute}="${key}"]`) as HTMLMetaElement | null;
        if (!tag) {
          tag = document.createElement("meta");
          tag.setAttribute(attribute, key);
          document.head.appendChild(tag);
        }
        tag.content = content;
      };
      setMeta("name", "description", description);
      setMeta("property", "og:title", title);
      setMeta("property", "og:description", description);
      setMeta("property", "og:url", canonicalUrl);
      let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
      if (!canonical) {
        canonical = document.createElement("link");
        canonical.rel = "canonical";
        document.head.appendChild(canonical);
      }
      canonical.href = canonicalUrl;
    })
      .catch(e => { if (live) setError(e.message || "Profile not found."); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [slug]);

  function downloadQr() {
    const svg = document.getElementById("qrivora-public-profile-qr");
    if (!svg) return;
    const source = new XMLSerializer().serializeToString(svg);
    const blobUrl = URL.createObjectURL(new Blob([source], { type: "image/svg+xml;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = blobUrl;
    anchor.download = `qrrekha-${slug}.svg`;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
  }

  async function sendReport(event: React.FormEvent) {
    event.preventDefault();
    setReportBusy(true);
    setReportError("");
    setReportMessage("");
    try {
      await submitProfileReport(slug, reportReason, reportDetails.trim());
      setReportMessage("Thank you. Your report has been submitted for review.");
      setReportDetails("");
      setReportOpen(false);
    } catch (e) {
      setReportError(e instanceof Error ? e.message : "Unable to submit your report. Please try again.");
    } finally {
      setReportBusy(false);
    }
  }

  if (loading) return <main className="min-h-screen grid place-items-center bg-slate-50 text-slate-600">Loading profile…</main>;
  if (error || !data) return <main className="min-h-screen grid place-items-center bg-slate-50 p-6"><div className="max-w-md rounded-3xl bg-white p-8 text-center shadow-sm"><h1 className="text-2xl font-semibold text-slate-900">Profile unavailable</h1><p className="mt-3 text-slate-600">{error || "This profile may be unpublished or no longer exist."}</p><a className="mt-6 inline-flex rounded-full bg-slate-900 px-5 py-3 text-white" href="/">Open Qrrekha</a></div></main>;

  const { profile, links } = data;
  const theme = profile.theme || { mode: "light", background: "#ffffff", surface: "#f5f5f5", text: "#171717", accent: "#171717" };

  return <main className="min-h-screen px-4 py-8 sm:py-14" style={{ background: theme.background, color: theme.text }}>
    <div className="mx-auto max-w-xl overflow-hidden rounded-[2rem] border border-black/5 shadow-xl" style={{ background: theme.surface }}>
      {profile.cover_url && <img src={profile.cover_url} alt="" className="h-36 w-full object-cover" />}
      <div className="px-5 pb-7 pt-7 text-center sm:px-10 sm:pb-8 sm:pt-8">
        {profile.avatar_url ? <img src={profile.avatar_url} alt="" className="mx-auto mb-5 h-24 w-24 rounded-full object-cover ring-4 ring-white/80" /> : <div className="mx-auto mb-5 grid h-24 w-24 place-items-center rounded-full bg-black/5 text-3xl font-semibold">{profile.display_name.slice(0,1).toUpperCase()}</div>}
        <h1 className="text-3xl font-bold tracking-tight">{profile.display_name}</h1>
        {profile.headline && <p className="mt-2 text-base opacity-70">{profile.headline}</p>}
        {profile.bio && <p className="mx-auto mt-4 max-w-md whitespace-pre-wrap text-sm leading-7 opacity-80">{profile.bio}</p>}
        <div className="mt-7 grid gap-3">
          {links.map(link => <a key={link.id || link.url} href={link.url} target="_blank" rel="noopener noreferrer" className="flex min-h-14 items-center justify-center rounded-2xl px-5 py-3 font-semibold transition hover:-translate-y-0.5" style={{ background: theme.background, color: theme.text, border: "1px solid rgba(0,0,0,.08)" }}>{link.label}<span className="ml-2 opacity-50">↗</span></a>)}
        </div>
        <div className="mt-8 flex flex-col items-center gap-3">
          <div className="rounded-2xl bg-white p-3"><QRCodeSVG id="qrivora-public-profile-qr" value={url} size={132} level="H" marginSize={2} /></div>
          <p className="text-xs opacity-60">Scan to open this profile</p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button type="button" onClick={() => { void navigator.clipboard?.writeText(url); }} className="rounded-full border border-current/20 px-4 py-2 text-sm font-medium">Copy profile link</button>
            <button type="button" onClick={downloadQr} className="rounded-full border border-current/20 px-4 py-2 text-sm font-medium">Download QR</button>
          </div>
        </div>
      </div>
    </div>
    <div className="mx-auto mt-5 max-w-xl text-center">
      {reportMessage && <p role="status" className="mb-3 text-xs text-emerald-700">{reportMessage}</p>}
      {!reportOpen ? <button type="button" onClick={() => { setReportOpen(true); setReportError(""); setReportMessage(""); }} className="text-xs underline underline-offset-4 opacity-60 hover:opacity-100">Report this profile</button> : <form onSubmit={sendReport} className="rounded-2xl border border-current/15 p-4 text-left">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold">Report this profile</h2>
          <button type="button" onClick={() => setReportOpen(false)} className="text-xs underline underline-offset-4 opacity-70">Cancel</button>
        </div>
        <label className="mt-3 block text-xs font-medium" htmlFor="report-reason">Reason</label>
        <select id="report-reason" value={reportReason} onChange={e => setReportReason(e.target.value)} className="mt-1 w-full rounded-xl border border-current/20 bg-transparent px-3 py-2.5 text-sm">
          {reportReasons.map(reason => <option key={reason.value} value={reason.value}>{reason.label}</option>)}
        </select>
        <label className="mt-3 block text-xs font-medium" htmlFor="report-details">Additional details (optional)</label>
        <textarea id="report-details" value={reportDetails} onChange={e => setReportDetails(e.target.value.slice(0,2000))} rows={3} maxLength={2000} placeholder="Tell us what we should review." className="mt-1 w-full rounded-xl border border-current/20 bg-transparent px-3 py-2.5 text-sm" />
        {reportError && <p role="alert" className="mt-2 text-xs text-red-600">{reportError}</p>}
        <button type="submit" disabled={reportBusy} className="mt-3 w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{reportBusy ? "Submitting…" : "Submit report"}</button>
        <p className="mt-2 text-[11px] leading-5 opacity-60">Reports are reviewed for safety. Do not include passwords or private information.</p>
      </form>}
      <p className="mt-5 text-center text-xs opacity-50">Made with <a href="/" className="font-semibold underline underline-offset-4">Qrrekha</a></p>
    </div>
  </main>;
}
