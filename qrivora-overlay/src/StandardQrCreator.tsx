import { useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";

type Kind = "link" | "text" | "email" | "phone" | "wifi";
export default function StandardQrCreator() {
  const [kind,setKind]=useState<Kind>("link");
  const [value,setValue]=useState("");
  const [emailSubject,setEmailSubject]=useState("");
  const [wifiPassword,setWifiPassword]=useState("");
  const [wifiSecurity,setWifiSecurity]=useState("WPA");
  const [size,setSize]=useState(256);
  const [level,setLevel]=useState<"L"|"M"|"Q"|"H">("M");
  const [error,setError]=useState("");
  const [copied,setCopied]=useState(false);
  const encoded=useMemo(()=>{
    const v=value.trim();
    if(!v)return "";
    if(kind==="link"){
      try{const url=new URL(/^[a-z][a-z0-9+.-]*:/i.test(v)?v:"https://"+v);if(!["http:","https:"].includes(url.protocol))return "";return url.href;}catch{return "";}
    }
    if(kind==="email")return "mailto:"+v+(emailSubject.trim()?"?subject="+encodeURIComponent(emailSubject.trim()):"");
    if(kind==="phone")return "tel:"+v.replace(/[^+0-9]/g,"");
    if(kind==="wifi")return "WIFI:T:"+wifiSecurity+";S:"+v.replace(/[\\;,:"]/g,"\\if(kind==="wifi")return "WIFI:T:"+wifiSecurity+";S:"+v.replace(/[\\;,:"]/g,"\\$&")+";P:"+wifiPassword.replace(/[\\;,:"]/g,"\\$&")+";;";")+";"+(wifiSecurity==="nopass"?"":"P:"+wifiPassword.replace(/[\\;,:"]/g,"\\if(kind==="wifi")return "WIFI:T:"+wifiSecurity+";S:"+v.replace(/[\\;,:"]/g,"\\$&")+";P:"+wifiPassword.replace(/[\\;,:"]/g,"\\$&")+";;";")+";")+";";
    return v;
  },[kind,value,emailSubject,wifiPassword,wifiSecurity]);
  const valid=!!encoded && (kind!=="link" || /^https?:\/\//.test(encoded)) && (kind!=="email" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) && (kind!=="phone" || value.replace(/\D/g,"").length>=5);
  function downloadSvg(){const svg=document.getElementById("qrivora-standard-qr");if(!svg)return;const xml=new XMLSerializer().serializeToString(svg);const url=URL.createObjectURL(new Blob([xml],{type:"image/svg+xml;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="qrivora-qr.svg";a.click();window.setTimeout(()=>URL.revokeObjectURL(url),1500);}
  async function downloadPng(){const svg=document.getElementById("qrivora-standard-qr");if(!svg)return;try{const xml=new XMLSerializer().serializeToString(svg);const blob=new Blob([xml],{type:"image/svg+xml;charset=utf-8"});const url=URL.createObjectURL(blob);const image=new Image();image.onload=()=>{const canvas=document.createElement("canvas");canvas.width=1024;canvas.height=1024;const ctx=canvas.getContext("2d");if(ctx){ctx.fillStyle="#ffffff";ctx.fillRect(0,0,1024,1024);ctx.drawImage(image,0,0,1024,1024);canvas.toBlob(png=>{if(png){const pngUrl=URL.createObjectURL(png);const a=document.createElement("a");a.href=pngUrl;a.download="qrivora-qr.png";a.click();window.setTimeout(()=>URL.revokeObjectURL(pngUrl),1500);}URL.revokeObjectURL(url);},"image/png");}};image.onerror=()=>{URL.revokeObjectURL(url);setError("PNG export failed. Please download the SVG instead.");};image.src=url;}catch{setError("Unable to export this QR code.");}}
  async function copy(){try{await navigator.clipboard.writeText(encoded);setCopied(true);setTimeout(()=>setCopied(false),1800);}catch{setError("Copy is unavailable in this browser. You can download the QR code instead.");}}
  const modes:[Kind,string][]=[["link","Website link"],["text","Text"],["email","Email"],["phone","Phone"],["wifi","Wi-Fi"]];
  const labels:Record<Kind,string>={link:"Website address",text:"Text to encode",email:"Email address",phone:"Phone number",wifi:"Network name (SSID)"};
  return <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:py-12"><div className="mx-auto max-w-5xl">
    <a href="/" className="text-sm font-semibold text-slate-500 hover:text-slate-900">← Back to Qrivora</a>
    <header className="mt-7 max-w-2xl"><p className="text-xs font-bold uppercase tracking-[.16em] text-indigo-600">FREE QR GENERATOR</p><h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Create a QR code</h1><p className="mt-3 text-sm leading-6 text-slate-600">Make a QR code for a link, text, email, phone number or Wi-Fi network. No account needed.</p></header>
    <div className="mt-7 grid gap-5 lg:grid-cols-[1fr_340px]">
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-wrap gap-2">{modes.map(([id,label])=><button type="button" key={id} onClick={()=>{setKind(id);setValue("");setError("");}} className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${kind===id?"border-indigo-600 bg-indigo-600 text-white":"border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}>{label}</button>)}</div>
        <label className="mt-6 block text-sm font-semibold">{labels[kind]}<textarea rows={kind==="text"?5:2} value={value} onChange={e=>{setValue(e.target.value);setError("");}} placeholder={kind==="link"?"https://example.com":kind==="text"?"Type anything you want to share":kind==="email"?"name@example.com":kind==="phone"?"+91 98765 43210":"My Wi-Fi"} className="mt-2 w-full resize-y rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-normal text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"/></label>
        {kind==="email"&&<label className="mt-4 block text-sm font-semibold">Email subject <span className="font-normal text-slate-400">· optional</span><input value={emailSubject} onChange={e=>setEmailSubject(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm font-normal"/></label>}
        {kind==="wifi"&&<><label className="mt-4 block text-sm font-semibold">Password<input type="text" value={wifiPassword} onChange={e=>setWifiPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm font-normal"/></label><label className="mt-4 block text-sm font-semibold">Security<select value={wifiSecurity} onChange={e=>setWifiSecurity(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-normal"><option value="WPA">WPA / WPA2 / WPA3</option><option value="WEP">WEP</option><option value="nopass">No password</option></select></label></>}
        <div className="mt-6 grid gap-4 sm:grid-cols-2"><label className="block text-sm font-semibold">QR size<select value={size} onChange={e=>setSize(Number(e.target.value))} className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm font-normal"><option value={192}>Small · 192 px</option><option value={256}>Medium · 256 px</option><option value={384}>Large · 384 px</option><option value={512}>Extra large · 512 px</option></select></label><label className="block text-sm font-semibold">Error correction<select value={level} onChange={e=>setLevel(e.target.value as typeof level)} className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm font-normal"><option value="L">Low</option><option value="M">Medium</option><option value="Q">High</option><option value="H">Highest</option></select></label></div>
        {error&&<p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      </section>
      <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-5 text-center shadow-sm sm:p-6"><h2 className="text-base font-bold">Your QR code</h2><p className="mt-1 text-xs text-slate-500">Preview updates as you type</p><div className="mx-auto mt-5 grid min-h-[280px] w-full max-w-[280px] place-items-center rounded-2xl bg-slate-50 p-4">{valid?<div className="w-full"><QRCodeSVG id="qrivora-standard-qr" value={encoded} size={size} level={level} includeMargin/></div>:<div className="px-5 text-sm text-slate-400">Enter valid content to generate your QR code</div>}</div>{valid&&<><p className="mt-4 break-all text-left text-xs text-slate-500">{encoded}</p><div className="mt-4 grid grid-cols-2 gap-2"><button onClick={()=>void copy()} className="rounded-xl border border-slate-300 px-3 py-3 text-sm font-semibold">{copied?"Copied ✓":"Copy content"}</button><button onClick={downloadSvg} className="rounded-xl bg-slate-950 px-3 py-3 text-sm font-semibold text-white">Download SVG</button></div><button onClick={()=>void downloadPng()} className="mt-2 w-full rounded-xl bg-indigo-600 px-3 py-3 text-sm font-semibold text-white">Download PNG</button></>}</aside>
    </div>
  </div></main>;
}
