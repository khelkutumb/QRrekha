import { useEffect, useMemo, useRef, useState } from "react";
import QRCodeStyling from "qr-code-styling";

type Kind = "link" | "text" | "custom" | "email" | "phone" | "sms" | "wifi" | "whatsapp" | "telegram" | "contact" | "location" | "event" | "upi" | "social" | "app";
const modes: { id: Kind; label: string; note: string }[] = [
  { id: "link", label: "Website", note: "Open a website" },
  { id: "text", label: "Text", note: "Share a message" },
  { id: "custom", label: "Custom data", note: "Any URL or QR payload" },
  { id: "email", label: "Email", note: "Start an email" },
  { id: "phone", label: "Call", note: "Dial a number" },
  { id: "sms", label: "SMS", note: "Send a text message" },
  { id: "wifi", label: "Wi-Fi", note: "Join a network" },
  { id: "whatsapp", label: "WhatsApp", note: "Open a chat" },
  { id: "telegram", label: "Telegram", note: "Open a Telegram chat" },
  { id: "contact", label: "Contact", note: "Save contact details" },
  { id: "location", label: "Location", note: "Open a map location" },
  { id: "event", label: "Event", note: "Add an event" },
  { id: "upi", label: "UPI payment", note: "Receive a UPI payment" },
  { id: "social", label: "Social profile", note: "Open a social account" },
  { id: "app", label: "App download", note: "Link to iOS and Android" },
];

const inputClass = "mt-2 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-4 py-3 text-[15px] font-medium text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10";
const labelClass = "block min-w-0 text-sm font-bold text-slate-800";

function wifiEscape(value: string) { return value.replace(/([\\;,":])/g, "\\$1"); }
function vcardEscape(value: string) { return value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n"); }
function icsEscape(value: string) { return value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n"); }
function toIcsDate(value: string) {
  if (!value) return "";
  return value.replace(/[-:]/g, "").replace(/\.\d{3}$/, "");
}
function validEmail(value: string) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()); }

export default function StandardQrCreator({ initialKind = "link" }: { initialKind?: Kind }) {
  const [kind, setKind] = useState<Kind>(initialKind);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [wifiSecurity, setWifiSecurity] = useState("WPA");
  const [hiddenNetwork, setHiddenNetwork] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const outputRef = useRef<HTMLDivElement | null>(null);
  const qrRef = useRef<any>(null);

  const get = (key: string) => fields[key] || "";
  const set = (key: string, value: string) => setFields(previous => ({ ...previous, [key]: value }));

  const encoded = useMemo(() => {
    const value = get("value").trim();
    const phone = get("phone").trim();
    const query = (items: [string, string][]) => items.filter(item => item[1]).map(item => encodeURIComponent(item[0]) + "=" + encodeURIComponent(item[1])).join("&");
    switch (kind) {
      case "link": {
        if (!value) return "";
        try {
          const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(value) ? value : "https://" + value);
          return ["http:", "https:"].includes(url.protocol) ? url.href : "";
        } catch { return ""; }
      }
      case "text": return value;
      case "custom": return value;
      case "email": return get("email").trim() ? "mailto:" + get("email").trim() + (query([["subject", get("subject")], ["body", get("body")]]) ? "?" + query([["subject", get("subject")], ["body", get("body")]]) : "") : "";
      case "phone": return phone ? "tel:" + phone.replace(/[^+0-9]/g, "") : "";
      case "sms": return phone ? "sms:" + phone.replace(/[^+0-9]/g, "") + (get("message") ? "?body=" + encodeURIComponent(get("message")) : "") : "";
      case "wifi": return get("ssid").trim() ? "WIFI:T:" + wifiSecurity + ";S:" + wifiEscape(get("ssid").trim()) + ";" + (wifiSecurity === "nopass" ? "" : "P:" + wifiEscape(get("password")) + ";") + (hiddenNetwork ? "H:true;" : "") + ";" : "";
      case "whatsapp": {
        const digits = phone.replace(/\D/g, "");
        return digits.length >= 8 ? "https://wa.me/" + digits + (get("message") ? "?text=" + encodeURIComponent(get("message")) : "") : "";
      }
      case "telegram": {
        const username = get("username").trim().replace(/^@/, "");
        return /^[a-zA-Z0-9_]{5,32}$/.test(username) ? "https://t.me/" + username : "";
      }
      case "contact": {
        const name = get("name").trim();
        if (!name) return "";
        return ["BEGIN:VCARD", "VERSION:3.0", "FN:" + vcardEscape(name), get("organization") ? "ORG:" + vcardEscape(get("organization")) : "", phone ? "TEL;TYPE=CELL:" + vcardEscape(phone) : "", get("email") ? "EMAIL:" + vcardEscape(get("email")) : "", get("website") ? "URL:" + vcardEscape(get("website")) : "", "END:VCARD"].filter(Boolean).join("\n");
      }
      case "location": {
        const lat = Number(get("latitude"));
        const lng = Number(get("longitude"));
        return get("latitude").trim() && get("longitude").trim() && Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? "https://maps.google.com/?q=" + lat + "," + lng : "";
      }
      case "event": {
        const start = toIcsDate(get("start"));
        const end = toIcsDate(get("end"));
        if (!get("eventTitle").trim() || !start || !end) return "";
        return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Qrrekha//QR Event//EN", "BEGIN:VEVENT", "SUMMARY:" + icsEscape(get("eventTitle")), "DTSTART:" + start, "DTEND:" + end, get("eventLocation") ? "LOCATION:" + icsEscape(get("eventLocation")) : "", get("eventNotes") ? "DESCRIPTION:" + icsEscape(get("eventNotes")) : "", "END:VEVENT", "END:VCALENDAR"].filter(Boolean).join("\r\n");
      }
      case "upi": {
        const upi = get("upiId").trim();
        if (!upi) return "";
        return "upi://pay?" + query([["pa", upi], ["pn", get("payeeName").trim()], ["am", get("amount").trim()], ["cu", "INR"], ["tn", get("paymentNote").trim()]]);
      }
      case "social": {
        const handle = get("socialHandle").trim().replace(/^@/, "");
        const roots: Record<string, string> = {
          instagram: "https://instagram.com/", facebook: "https://facebook.com/",
          youtube: "https://youtube.com/@", x: "https://x.com/",
          linkedin: "https://www.linkedin.com/in/", tiktok: "https://www.tiktok.com/@"
        };
        return handle && roots[get("socialPlatform")] ? roots[get("socialPlatform")] + encodeURIComponent(handle) : "";
      }
      case "app": {
        const ios = get("iosUrl").trim(), android = get("androidUrl").trim();
        const chosen = get("appPlatform") === "ios" ? ios : get("appPlatform") === "android" ? android : ios || android;
        if (!chosen) return "";
        try { const url = new URL(chosen); return ["http:", "https:"].includes(url.protocol) ? url.href : ""; } catch { return ""; }
      }
      default: return "";
    }
  }, [kind, fields, wifiSecurity, hiddenNetwork]);

  const valid = useMemo(() => {
    if (!encoded) return false;
    if (kind === "email") return validEmail(get("email"));
    if (kind === "wifi") return wifiSecurity === "nopass" || get("password").length > 0;
    if (kind === "phone" || kind === "sms" || kind === "whatsapp") return get("phone").replace(/\D/g, "").length >= (kind === "whatsapp" ? 8 : 5);
    if (kind === "location") return !!encoded;
    if (kind === "event") {
      const start = Date.parse(get("start"));
      const end = Date.parse(get("end"));
      return Number.isFinite(start) && Number.isFinite(end) && end > start;
    }
    if (kind === "upi") return /^[A-Za-z0-9._-]+@[A-Za-z0-9.-]+$/.test(get("upiId").trim()) && (!get("amount") || Number(get("amount")) > 0);
    if (kind === "social") return !!get("socialHandle").trim();
    if (kind === "app") return !!encoded;
    return true;
  }, [encoded, kind, fields, wifiSecurity]);

  useEffect(() => {
    if (!outputRef.current) return;
    outputRef.current.innerHTML = "";
    qrRef.current = null;
    if (!valid) return;
    try {
      const qr = new QRCodeStyling({
        width: 384,
        height: 384,
        type: "svg",
        shape: "square",
        data: encoded,
        margin: 12,
        qrOptions: { errorCorrectionLevel: "H" },
        dotsOptions: { color: "#000000", type: "square" },
        cornersSquareOptions: { color: "#000000", type: "square" },
        cornersDotOptions: { color: "#000000", type: "square" },
        backgroundOptions: { color: "#ffffff" },
      });
      qr.append(outputRef.current);
      qrRef.current = qr;
      setError("");
    } catch {
      setError("This content is too long or cannot be encoded. Shorten it and try again.");
    }
  }, [valid, encoded]);

  async function copyContent() {
    try {
      await navigator.clipboard.writeText(encoded);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch { setError("Copy is unavailable in this browser. Use a download option instead."); }
  }

  async function download(extension: "svg" | "png" | "jpeg") {
    if (!qrRef.current || !valid) return;
    try { await qrRef.current.download({ name: "qrrekha-qr", extension }); }
    catch { setError("The download failed. Please try SVG format."); }
  }

  const field = (name: string, label: string, placeholder = "", type = "text") => (
    <label className={labelClass}>
      {label}
      <input type={type} value={get(name)} onChange={event => set(name, event.target.value)} placeholder={placeholder} className={inputClass} />
    </label>
  );
  const area = (name: string, label: string, placeholder = "") => (
    <label className={labelClass}>
      {label}
      <textarea rows={3} value={get(name)} onChange={event => set(name, event.target.value)} placeholder={placeholder} className={inputClass + " resize-y"} />
    </label>
  );

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:py-12">
      <div className="mx-auto max-w-6xl">
        <a href="/" className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 transition hover:text-indigo-600">← Back to Qrrekha</a>
        <header className="mt-7 max-w-3xl">
          <p className="text-sm font-extrabold uppercase tracking-[.14em] text-indigo-600">Free QR studio</p>
          <h1 className="mt-2 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">{kind === "upi" ? "Create a UPI payment QR code" : "Create your QR code"}</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">{kind === "upi" ? "Enter your UPI ID and optional payee details to create a payment QR code. Scan it with a compatible UPI app and verify the recipient before sharing. No account needed." : "Create a QR code for almost anything and download it in a clean, standard black-and-white design. No account needed."}</p>
        </header>

        <div className="mt-8 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_370px]">
          <section className="min-w-0 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-extrabold tracking-tight">What should your QR open?</h2>
              <span className="shrink-0 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">{modes.length} QR types</span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              {modes.map(mode => (
                <button key={mode.id} type="button" onClick={() => { setKind(mode.id); setError(""); }} className={"min-w-0 rounded-2xl border p-3 text-left transition " + (kind === mode.id ? "border-indigo-600 bg-indigo-50 shadow-sm" : "border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50")}>
                  <span className={"block text-sm font-extrabold " + (kind === mode.id ? "text-indigo-800" : "text-slate-800")}>{mode.label}</span>
                  <span className="mt-1 block text-xs leading-5 text-slate-500">{mode.note}</span>
                </button>
              ))}
            </div>

            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              {kind === "link" && field("value", "Website address", "https://example.com", "url")}
              {kind === "text" && <div className="sm:col-span-2">{area("value", "Text to share", "Write your message here…")}</div>}
              {kind === "custom" && <div className="sm:col-span-2">{area("value", "Custom QR content", "Paste any URL, deep link, or text payload…")}<p className="mt-2 text-xs font-medium text-slate-500">Advanced mode: enter the exact content stored in the QR code.</p></div>}
              {kind === "email" && <>{field("email", "Email address", "hello@example.com", "email")}{field("subject", "Subject (optional)", "Hello") }<div className="sm:col-span-2">{area("body", "Message (optional)", "Write a message…")}</div></>}
              {kind === "phone" && field("phone", "Phone number", "+91 98765 43210", "tel")}
              {kind === "sms" && <>{field("phone", "Phone number", "+91 98765 43210", "tel")}<div className="sm:col-span-2">{area("message", "Pre-filled message (optional)", "Type a message…")}</div></>}
              {kind === "wifi" && <>{field("ssid", "Network name (SSID)", "Your Wi-Fi name")}<label className={labelClass}>Security<select value={wifiSecurity} onChange={event => setWifiSecurity(event.target.value)} className={inputClass}><option value="WPA">WPA / WPA2 / WPA3</option><option value="WEP">WEP</option><option value="nopass">No password</option></select></label>{wifiSecurity !== "nopass" && field("password", "Wi-Fi password", "Network password", "password")}<label className="flex items-center gap-3 text-sm font-semibold text-slate-700 sm:col-span-2"><input type="checkbox" checked={hiddenNetwork} onChange={event => setHiddenNetwork(event.target.checked)} className="h-4 w-4 accent-indigo-600" /> This is a hidden network</label></>}
              {kind === "whatsapp" && <>{field("phone", "WhatsApp number", "Country code + number", "tel")}<div className="sm:col-span-2">{area("message", "Pre-filled message (optional)", "Hi! I found your QR code…")}</div></>}
              {kind === "telegram" && field("username", "Telegram username", "@username")}
              {kind === "contact" && <>{field("name", "Full name", "Name")} {field("phone", "Phone number", "+91 98765 43210", "tel")}{field("email", "Email address", "hello@example.com", "email")}{field("organization", "Company / organisation (optional)", "Company name")}{field("website", "Website (optional)", "https://example.com", "url")}</>}
              {kind === "location" && <>{field("latitude", "Latitude", "12.9716", "number")}{field("longitude", "Longitude", "77.5946", "number")}<p className="text-xs leading-5 text-slate-500 sm:col-span-2">Enter map coordinates. You can copy them from Google Maps by long-pressing a place or checking its place details.</p></>}
              {kind === "event" && <>{field("eventTitle", "Event name", "Event title")}{field("eventLocation", "Location (optional)", "Venue or address")}{field("start", "Start date and time", "", "datetime-local")}{field("end", "End date and time", "", "datetime-local")}<div className="sm:col-span-2">{area("eventNotes", "Event details (optional)", "A short description…")}</div></>}
              {kind === "upi" && <>{field("upiId", "UPI ID", "name@bank", "text")}{field("payeeName", "Payee name (optional)", "Your name or business")}{field("amount", "Amount in ₹ (optional)", "0.00", "number")}<div className="sm:col-span-2">{field("paymentNote", "Payment note (optional)", "Payment for…")}</div><p className="text-xs leading-5 text-slate-500 sm:col-span-2">The QR opens a UPI app with your details. The payer confirms the payment inside their app. Never share your UPI PIN to receive money.</p></>}
              {kind === "social" && <><label className={labelClass}>Platform<select value={get("socialPlatform") || "instagram"} onChange={event => set("socialPlatform", event.target.value)} className={inputClass}><option value="instagram">Instagram</option><option value="facebook">Facebook</option><option value="youtube">YouTube</option><option value="x">X</option><option value="linkedin">LinkedIn</option><option value="tiktok">TikTok</option></select></label>{field("socialHandle", "Username or handle", "@yourname")}</>}
              {kind === "app" && <><label className={labelClass}>Preferred store<select value={get("appPlatform") || "auto"} onChange={event => set("appPlatform", event.target.value)} className={inputClass}><option value="auto">Use available store link</option><option value="ios">Apple App Store</option><option value="android">Google Play Store</option></select></label>{field("iosUrl", "Apple App Store URL", "https://apps.apple.com/…", "url")}{field("androidUrl", "Google Play URL", "https://play.google.com/…", "url")}<p className="text-xs leading-5 text-slate-500 sm:col-span-2">Add one or both store links. Choose a preferred store or let the QR use the available link.</p></>}
            </div>

            {error && <p role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-semibold text-rose-700">{error}</p>}
          </section>

          <aside className="min-w-0 rounded-3xl border border-slate-200 bg-white p-5 text-center shadow-sm sm:sticky sm:top-6 sm:p-6">
            <div className="text-left"><p className="text-xs font-extrabold uppercase tracking-[.12em] text-indigo-600">Live preview</p><h2 className="mt-1 text-xl font-extrabold tracking-tight">Your QR code</h2><p className="mt-1 text-sm leading-6 text-slate-500">Standard black-and-white QR code.</p></div>
            <div className="mx-auto mt-5 grid min-h-[300px] w-full place-items-center overflow-hidden rounded-2xl border border-slate-100 p-3" style={{ backgroundColor: "#ffffff" }}>
              {valid ? <div ref={outputRef} className="mx-auto flex w-full max-w-[300px] items-center justify-center [&>svg]:h-auto [&>svg]:w-full" /> : <div className="px-5 py-12 text-sm font-semibold leading-6 text-slate-400">Enter the required details to generate your QR code.</div>}
            </div>
            <p className="mt-4 break-all rounded-xl bg-slate-50 p-3 text-left text-xs leading-5 text-slate-500">{valid ? encoded : "Your encoded content will appear here."}</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button type="button" disabled={!valid} onClick={() => void copyContent()} className="rounded-xl border border-slate-300 px-3 py-3 text-sm font-extrabold text-slate-700 disabled:cursor-not-allowed disabled:opacity-40">{copied ? "Copied ✓" : "Copy content"}</button>
              <button type="button" disabled={!valid} onClick={() => void download("svg")} className="rounded-xl bg-slate-950 px-3 py-3 text-sm font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-40">Download SVG</button>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button type="button" disabled={!valid} onClick={() => void download("png")} className="rounded-xl bg-indigo-600 px-3 py-3 text-sm font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-40">Download PNG</button>
              <button type="button" disabled={!valid} onClick={() => void download("jpeg")} className="rounded-xl border border-slate-300 px-3 py-3 text-sm font-extrabold text-slate-700 disabled:cursor-not-allowed disabled:opacity-40">Download JPEG</button>
            </div>
            <p className="mt-4 text-xs leading-5 text-slate-500">Test your QR with more than one phone before printing or sharing. Very dense codes and large logos may be harder to scan.</p>
          </aside>
        </div>
      </div>
    </main>
  );
}
