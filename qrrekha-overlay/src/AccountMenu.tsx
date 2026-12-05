import { useEffect, useRef, useState } from "react";
import { qrrekhaSupabase } from "./qrrekhaAuth";
import "./appearance.css";

function applyTheme(dark:boolean) {
  document.documentElement.classList.toggle("qrrekha-dark", dark);
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  try { localStorage.setItem("qrrekha-theme", dark ? "dark" : "light"); } catch {}
}

export default function AccountMenu() {
  const [open,setOpen]=useState(false);
  const [dark,setDark]=useState(false);
  const [signedIn,setSignedIn]=useState(false);
  const [isOwnerAdmin,setIsOwnerAdmin]=useState(false);
  const [ready,setReady]=useState(false);
  const rootRef=useRef<HTMLDivElement>(null);

  useEffect(()=>{
    let active=true;
    let stored:string|null=null;
    try { stored=localStorage.getItem("qrrekha-theme") || localStorage.getItem("qrivora-theme") || localStorage.getItem("theme"); } catch {}
    const initial=stored==="dark";
    applyTheme(initial);
    setDark(initial);
    qrrekhaSupabase.auth.getSession().then(({data})=>{if(active){setSignedIn(!!data.session);setIsOwnerAdmin(data.session?.user.email?.toLowerCase()==="khelkutumb@gmail.com");setReady(true);}});
    const {data:{subscription}}=qrrekhaSupabase.auth.onAuthStateChange((_event,session)=>{setSignedIn(!!session);setIsOwnerAdmin(session?.user.email?.toLowerCase()==="khelkutumb@gmail.com");setReady(true);});
    return ()=>{active=false;subscription.unsubscribe();};
  },[]);

  useEffect(()=>{
    const removeDuplicateThemeControls=()=>{
      document.querySelectorAll<HTMLElement>("button, [role=button], [data-theme-toggle], [data-dark-mode-toggle]").forEach((el)=>{
        if(el.closest("[data-qrrekha-controls='true']")) return;
        const label=((el.getAttribute("aria-label")||"")+" "+(el.getAttribute("title")||"")+" "+(el.getAttribute("data-testid")||"")).toLowerCase();
        const buttonText=(el.textContent||"").trim().toLowerCase();
        const isLegacyThemeControl=el.hasAttribute("data-theme-toggle") || el.hasAttribute("data-dark-mode-toggle") ||
          /dark.?mode|light.?mode|theme.?toggle|toggle.?theme|dark.?toggle/.test(label) ||
          /^(dark mode|light mode|toggle theme|switch theme|dark|light)$/.test(buttonText);
        if(isLegacyThemeControl){
          el.style.setProperty("display","none","important");
          el.setAttribute("aria-hidden","true");
        }
      });
    };
    removeDuplicateThemeControls();
    const observer=new MutationObserver(removeDuplicateThemeControls);
    observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["aria-label","title","data-testid","class"]});
    return ()=>observer.disconnect();
  },[]);

  useEffect(()=>{
    if(!open) return;
    function handlePointer(event:PointerEvent){
      if(event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    }
    function handleKey(event:KeyboardEvent){if(event.key==="Escape")setOpen(false);}
    document.addEventListener("pointerdown",handlePointer);
    document.addEventListener("keydown",handleKey);
    return ()=>{document.removeEventListener("pointerdown",handlePointer);document.removeEventListener("keydown",handleKey);};
  },[open]);

  async function signOut(){
    const {error}=await qrrekhaSupabase.auth.signOut();
    if(error) return;
    setOpen(false);
    window.location.assign("/");
  }

  function toggleTheme(){
    const next=!dark;
    setDark(next);
    applyTheme(next);
  }

  const itemClass="block w-full rounded-xl px-3 py-3 text-left text-sm font-semibold text-slate-800 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900";

  return <div ref={rootRef} className="fixed right-4 top-4 z-[70] flex items-center gap-2" data-qrrekha-controls="true">
    <button type="button" aria-label={dark?"Switch to light mode":"Switch to dark mode"} aria-pressed={dark} onClick={toggleTheme} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-slate-200 bg-white/95 text-base text-slate-800 shadow-md backdrop-blur transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900">
      <span aria-hidden="true">{dark?"☀":"☾"}</span>
    </button>
    <button type="button" aria-label="Open main menu" aria-haspopup="menu" aria-expanded={open} onClick={()=>setOpen(v=>!v)} className="flex min-h-10 items-center gap-2 rounded-full border border-slate-200 bg-white/95 px-4 py-2.5 text-xs font-bold text-slate-800 shadow-md backdrop-blur transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900">
      <span aria-hidden="true" className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-slate-900 text-[10px] text-white">Q</span>
      Menu
      <span aria-hidden="true" className="text-slate-400">{open?"⌃":"⌄"}</span>
    </button>
    {open&&<nav aria-label="Main navigation" role="menu" className="absolute right-0 top-full mt-2 w-60 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
      <a role="menuitem" href="/create-qr" onClick={()=>setOpen(false)} className={itemClass}>Create QR <span className="float-right text-slate-400">↗</span></a>
      <a role="menuitem" href="/hosted" onClick={()=>setOpen(false)} className={itemClass}>Create Social QR <span className="float-right text-slate-400">↗</span></a>
      <div className="my-2 border-t border-slate-100"/>
      {!ready?<p className="px-3 py-2 text-xs text-slate-500">Checking account…</p>:signedIn?<><a role="menuitem" href="/account" onClick={()=>setOpen(false)} className={itemClass}>My Social QRs</a><a role="menuitem" href="/profile-settings" onClick={()=>setOpen(false)} className={itemClass}>My account profile</a>{isOwnerAdmin&&<a role="menuitem" href="/admin" onClick={()=>setOpen(false)} className={itemClass+" text-indigo-700"}>Admin dashboard ↗</a>}<button role="menuitem" onClick={()=>void signOut()} className={itemClass+" text-slate-500"}>Log out</button></>:<><a role="menuitem" href="/login" onClick={()=>setOpen(false)} className={itemClass+" bg-slate-900 text-white hover:bg-slate-700 hover:text-white"}>Login</a><a role="menuitem" href="/signup" onClick={()=>setOpen(false)} className={itemClass+" border border-slate-200"}>Create account</a><p className="px-3 pb-2 pt-2 text-[11px] leading-4 text-slate-400">Accounts help you manage Social QR profiles. Normal QR creation never needs an account.</p></>}
    </nav>}
  </div>;
}
