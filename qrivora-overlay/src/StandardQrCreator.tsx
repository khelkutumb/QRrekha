import { useEffect, useMemo, useRef, useState } from "react";
import QRCodeStyling from "qr-code-styling";

type Kind = "link" | "text" | "custom" | "email" | "phone" | "sms" | "wifi" | "whatsapp" | "telegram" | "contact" | "location" | "event" | "upi" | "social" | "app" | "paypal";
type Correction = "L" | "M" | "Q" | "H";
type DotStyle = "square" | "rounded" | "dots" | "classy" | "classy-rounded" | "extra-rounded";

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
  { id: "paypal", label: "PayPal", note: "Open a PayPal payment" },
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

export default function StandardQrCreator() {
  const [kind, setKind] = useState<Kind>("link");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [wifiSecurity, setWifiSecurity] = useState("WPA");
  const [hiddenNetwork, setHiddenNetwork] = useState(false);
  const [size, setSize] = useState(384);
  const [level, setLevel] = useState<Correction>("H");
  const [foreground, setForeground] = useState("#17152f");
  const [background, setBackground] = useState("#ffffff");
  const [transparent, setTransparent] = useState(false);
  const [dotStyle, setDotStyle] = useState<DotStyle>("rounded");
  const [cornerStyle, setCornerStyle] = useState("extra-rounded");
  const [cornerDotStyle, setCornerDotStyle] = useState("dot");
  const [cornerColor, setCornerColor] = useState("#17152f");
  const [cornerDotColor, setCornerDotColor] = useState("#17152f");
  const [gradient, setGradient] = useState(false);
  const [gradientEnd, setGradientEnd] = useState("#7765e8");
  const [margin, setMargin] = useState(12);
  const [logo, setLogo] = useState("");
  const [logoScale, setLogoScale] = useState(0.22);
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
        return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Qrivora//QR Event//EN", "BEGIN:VEVENT", "SUMMARY:" + icsEscape(get("eventTitle")), "DTSTART:" + start, "DTEND:" + end, get("eventLocation") ? "LOCATION:" + icsEscape(get("eventLocation")) : "", get("eventNotes") ? "DESCRIPTION:" + icsEscape(get("eventNotes")) : "", "END:VEVENT", "END:VCALENDAR"].filter(Boolean).join("\r\n");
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
      case "paypal": {
        const username = get("paypalName").trim().replace(/^@/, "");
        if (!/^[A-Za-z0-9._-]{3,64}$/.test(username)) return "";
        const amount = get("paypalAmount").trim();
        return "https://paypal.me/" + encodeURIComponent(username) + (amount && Number(amount) > 0 ? "/" + Number(amount).toFixed(2) : "");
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
    if (kind === "paypal") return /^[A-Za-z0-9._-]{3,64}$/.test(get("paypalName").trim().replace(/^@/, "")) && (!get("paypalAmount") || Number(get("paypalAmount")) > 0);
    return true;
  }, [encoded, kind, fields, wifiSecurity]);

  useEffect(() => {
    if (!outputRef.current) return;
    outputRef.current.innerHTML = "";
    qrRef.current = null;
    if (!valid) return;
    try {
      const dotsOptions: any = { color: foreground, type: dotStyle };
      if (gradient) dotsOptions.gradient = { type: "linear", rotation: 0, colorStops: [{ offset: 0, color: foreground }, { offset: 1, color: gradientEnd }] };
      const qr = new QRCodeStyling({
        width: size,
        height: size,
        type: "svg",
        shape: "square",
        data: encoded,
        margin,
        qrOptions: { errorCorrectionLevel: level },
        dotsOptions,
        cornersSquareOptions: { color: cornerColor || foreground, type: cornerStyle },
        cornersDotOptions: { color: cornerDotColor || foreground, type: cornerDotStyle },
        backgroundOptions: { color: transparent ? "transparent" : background },
        image: logo || undefined,
        imageOptions: { hideBackgroundDots: true, imageSize: logoScale, margin: 7, crossOrigin: "anonymous", saveAsBlob: true },
      });
      qr.append(outputRef.current);
      qrRef.current = qr;
      setError("");
    } catch {
      setError("This content is too long or cannot be encoded. Shorten it and try again.");
    }
  }, [valid, encoded, size, level, foreground, background, transparent, dotStyle, cornerStyle, cornerDotStyle, cornerColor, gradient, gradientEnd, margin, logo, logoScale]);

  function handleLogo(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 2 * 1024 * 1024) {
      setError("Choose an image smaller than 2 MB.");
      event.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setLogo(reader.result);
        setLevel("H");
        setError("");
      }
    };
    reader.onerror = () => setError("The logo could not be read. Try another image.");
    reader.readAsDataURL(file);
  }

  async function copyContent() {
    try {
      await navigator.clipboard.writeText(encoded);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch { setError("Copy is unavailable in this browser. Use a download option instead."); }
  }

  async function download(extension: "svg" | "png" | "jpeg") {
    if (!qrRef.current || !valid) return;
    try { await qrRef.current.download({ name: "qrivora-qr", extension }); }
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
        <a href="/" className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 transition hover:text-indigo-600">← Back to Qrivora</a>
        <header className="mt-7 max-w-3xl">
          <p className="text-sm font-extrabold uppercase tracking-[.14em] text-indigo-600">Free QR studio</p>
          <h1 className="mt-2 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">Create your QR code</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">Create a QR for almost anything, personalise its look, add your logo and download a print-ready file. No account needed.</p>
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
              {kind === "upi" && <>{field("upiId", "UPI ID", "name@bank", "text")}{field("payeeName", "Payee name (optional)", "Your name or business")}{field("amount", "Amount in ₹ (optional)", "0.00", "number")}<div className="sm:col-span-2">{field("paymentNote", "Payment note (optional)", "Payment for…")}</div><p className="text-xs leading-5 text-slate-500 sm:col-span-2">The QR opens a UPI app with your details. Your customer confirms the payment inside their app.</p></>}
              {kind === "social" && <><label className={labelClass}>Platform<select value={get("socialPlatform") || "instagram"} onChange={event => set("socialPlatform", event.target.value)} className={inputClass}><option value="instagram">Instagram</option><option value="facebook">Facebook</option><option value="youtube">YouTube</option><option value="x">X</option><option value="linkedin">LinkedIn</option><option value="tiktok">TikTok</option></select></label>{field("socialHandle", "Username or handle", "@yourname")}</>}
              {kind === "app" && <><label className={labelClass}>Preferred store<select value={get("appPlatform") || "auto"} onChange={event => set("appPlatform", event.target.value)} className={inputClass}><option value="auto">Use available store link</option><option value="ios">Apple App Store</option><option value="android">Google Play Store</option></select></label>{field("iosUrl", "Apple App Store URL", "https://apps.apple.com/…", "url")}{field("androidUrl", "Google Play URL", "https://play.google.com/…", "url")}<p className="text-xs leading-5 text-slate-500 sm:col-span-2">Add one or both store links. Choose a preferred store or let the QR use the available link.</p></>}
              {kind === "paypal" && <>{field("paypalName", "PayPal.Me username", "yourname")}{field("paypalAmount", "Amount (optional)", "10.00", "number")}<p className="text-xs leading-5 text-slate-500 sm:col-span-2">Customers review and confirm the payment in PayPal. Never put passwords or secret payment credentials in a QR code.</p></>}
            </div>

            <div className="mt-8 border-t border-slate-200 pt-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-extrabold tracking-tight">Make it yours</h2>
                <span className="text-xs font-semibold text-slate-500">Custom design · no account</span>
              </div>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <label className={labelClass}>QR colour
                  <div className="mt-2 flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-2"><input aria-label="QR foreground colour" type="color" value={foreground} onChange={event => setForeground(event.target.value)} className="h-10 w-12 cursor-pointer border-0 bg-transparent p-0" /><input value={foreground} onChange={event => setForeground(event.target.value)} className="min-w-0 flex-1 border-0 bg-transparent px-2 text-sm font-semibold uppercase outline-none" /></div>
                </label>
                <label className={labelClass}>Background colour
                  <div className="mt-2 flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-2"><input aria-label="QR background colour" type="color" value={background} onChange={event => setBackground(event.target.value)} className="h-10 w-12 cursor-pointer border-0 bg-transparent p-0" /><input value={background} onChange={event => setBackground(event.target.value)} className="min-w-0 flex-1 border-0 bg-transparent px-2 text-sm font-semibold uppercase outline-none" /></div>
                </label>
                <label className={labelClass}>QR pattern
                  <select value={dotStyle} onChange={event => setDotStyle(event.target.value as DotStyle)} className={inputClass}><option value="square">Square</option><option value="rounded">Rounded</option><option value="dots">Dots</option><option value="classy">Classy</option><option value="classy-rounded">Classy rounded</option><option value="extra-rounded">Extra rounded</option></select>
                </label>
                <label className={labelClass}>Corner frame
                  <select value={cornerStyle} onChange={event => setCornerStyle(event.target.value)} className={inputClass}><option value="square">Square</option><option value="rounded">Rounded</option><option value="extra-rounded">Extra rounded</option><option value="dot">Dot</option></select>
                </label>
                <label className={labelClass}>Corner centre
                  <select value={cornerDotStyle} onChange={event => setCornerDotStyle(event.target.value)} className={inputClass}><option value="dot">Dot</option><option value="square">Square</option></select>
                </label>
                <label className={labelClass}>Corner colour
                  <div className="mt-2 flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-2"><input aria-label="Corner colour" type="color" value={cornerColor} onChange={event => setCornerColor(event.target.value)} className="h-10 w-12 cursor-pointer border-0 bg-transparent p-0" /><input value={cornerColor} onChange={event => setCornerColor(event.target.value)} className="min-w-0 flex-1 border-0 bg-transparent px-2 text-sm font-semibold uppercase outline-none" /></div>
                </label>
                <label className={labelClass}>Corner centre colour
                  <div className="mt-2 flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-2"><input aria-label="Corner centre colour" type="color" value={cornerDotColor} onChange={event => setCornerDotColor(event.target.value)} className="h-10 w-12 cursor-pointer border-0 bg-transparent p-0" /><input value={cornerDotColor} onChange={event => setCornerDotColor(event.target.value)} className="min-w-0 flex-1 border-0 bg-transparent px-2 text-sm font-semibold uppercase outline-none" /></div>
                </label>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {["#17152f", "#5145cd", "#087f5b", "#1769aa", "#b94768", "#111111"].map(color => <button key={color} type="button" title={"Use " + color} onClick={() => { setForeground(color); setCornerColor(color); setCornerDotColor(color); }} className="h-8 w-8 rounded-full border-2 border-white shadow ring-1 ring-slate-300" style={{ backgroundColor: color }} />)}
                <button type="button" onClick={() => setGradient(value => !value)} className={"rounded-full border px-3 py-1.5 text-xs font-bold " + (gradient ? "border-indigo-600 bg-indigo-50 text-indigo-700" : "border-slate-200 text-slate-600")}> {gradient ? "Gradient on" : "Add gradient"} </button>
                {gradient && <input aria-label="Gradient end colour" type="color" value={gradientEnd} onChange={event => setGradientEnd(event.target.value)} className="h-9 w-12 rounded-lg border border-slate-200 bg-white p-1" />}
              </div>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <label className={labelClass}>Resolution <span className="font-semibold text-slate-500">{size} px</span>
                  <input type="range" min="192" max="768" step="32" value={size} onChange={event => setSize(Number(event.target.value))} className="mt-4 w-full accent-indigo-600" />
                </label>
                <label className={labelClass}>Quiet zone <span className="font-semibold text-slate-500">{margin} px</span>
                  <input type="range" min="0" max="32" step="2" value={margin} onChange={event => setMargin(Number(event.target.value))} className="mt-4 w-full accent-indigo-600" />
                </label>
                <label className={labelClass}>Error correction
                  <select value={level} onChange={event => setLevel(event.target.value as Correction)} className={inputClass}><option value="L">Low · smallest code</option><option value="M">Medium · balanced</option><option value="Q">High · extra protection</option><option value="H">Highest · best with a logo</option></select>
                </label>
                <label className="flex items-center gap-3 self-end pb-3 text-sm font-bold text-slate-700"><input type="checkbox" checked={transparent} onChange={event => setTransparent(event.target.checked)} className="h-4 w-4 accent-indigo-600" /> Transparent background</label>
              </div>

              <div className="mt-5 rounded-2xl border border-dashed border-slate-300 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div><p className="text-sm font-extrabold text-slate-800">Add your logo</p><p className="mt-1 text-xs text-slate-500">A centred image with a clear border. Use a simple logo for best scanning.</p></div>
                  {logo && <button type="button" onClick={() => setLogo("")} className="text-sm font-bold text-rose-600">Remove logo</button>}
                </div>
                <input type="file" accept="image/*" onChange={handleLogo} className="mt-3 block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:font-bold file:text-indigo-700" />
                {logo && <label className={"mt-4 " + labelClass}>Logo size <span className="font-semibold text-slate-500">{Math.round(logoScale * 100)}%</span><input type="range" min="0.14" max="0.30" step="0.02" value={logoScale} onChange={event => setLogoScale(Number(event.target.value))} className="mt-3 w-full accent-indigo-600" /></label>}
              </div>
              {error && <p role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-semibold text-rose-700">{error}</p>}
            </div>
          </section>

          <aside className="min-w-0 rounded-3xl border border-slate-200 bg-white p-5 text-center shadow-sm sm:sticky sm:top-6 sm:p-6">
            <div className="text-left"><p className="text-xs font-extrabold uppercase tracking-[.12em] text-indigo-600">Live preview</p><h2 className="mt-1 text-xl font-extrabold tracking-tight">Your QR code</h2><p className="mt-1 text-sm leading-6 text-slate-500">Updates automatically as you customise it.</p></div>
            <div className="mx-auto mt-5 grid min-h-[300px] w-full place-items-center overflow-hidden rounded-2xl border border-slate-100 p-3" style={{ backgroundColor: transparent ? "#f4f4f5" : background }}>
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
