import { useEffect, useRef, useState } from "react";
import { qrivoraSupabase } from "./qrivoraAuth";

export default function AccountMenu() {
  const [open,setOpen]=useState(false);
  const [signedIn,setSignedIn]=useState(false);
  const [ready,setReady]=useState(false);
  const rootRef=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    let active=true;
    qrivoraSupabase.auth.getSession().then(({data})=>{if(active){setSignedIn(!!data.session);setReady(true);}});
    const {data:{subscription}}=qrivoraSupabase.auth.onAuthStateChange((_event,session)=>{setSignedIn(!!session);setReady(true);});
    return ()=>{active=false;subscription.unsubscribe();};
  },[]);
  useEffect(()=>{
    if(!open) return;
    function handlePointer(event:PointerEvent){
      if(event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    }
    function handleKey(event:KeyboardEvent){ if(event.key==="Escape") setOpen(false); }
    document.addEventListener("pointerdown",handlePointer);
    document.addEventListener("keydown",handleKey);
    return ()=>{document.removeEventListener("pointerdown",handlePointer);document.removeEventListener("keydown",handleKey);};
  },[open]);
  async function signOut(){
    await qrivoraSupabase.auth.signOut();
    setOpen(false);
    window.location.assign("/");
  }
  return <div ref={rootRef} className="fixed right-4 top-4 z-[70]">
    <button type="button" aria-label={signedIn?"Open account menu":"Open menu"} aria-haspopup="menu" aria-expanded={open} onClick={()=>setOpen(v=>!v)} className="flex items-center gap-2 rounded-full border border-slate-200 bg-white/95 px-4 py-2.5 text-xs font-bold text-slate-800 shadow-md backdrop-blur hover:bg-slate-50">
      <span className="grid h-5 w-5 place-items-center rounded-full bg-slate-900 text-[10px] text-white">Q</span>
      {signedIn?"Account":"Menu"}
      <span aria-hidden="true" className="text-slate-400">{open?"⌃":"⌄"}</span>
    </button>
    {open&&<nav aria-label="Account and site menu" className="absolute right-0 mt-2 w-52 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
      {!ready?<p className="px-3 py-2 text-xs text-slate-500">Checking account…</p>:signedIn?<><a onClick={()=>setOpen(false)} role="menuitem" href="/account" className="block rounded-xl px-3 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50">My Social QRs</a><a onClick={()=>setOpen(false)} role="menuitem" href="/hosted" className="block rounded-xl px-3 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50">Create Social QR</a><button role="menuitem" onClick={()=>void signOut()} className="w-full rounded-xl px-3 py-3 text-left text-sm font-semibold text-slate-600 hover:bg-slate-50">Log out</button></>:<><a onClick={()=>setOpen(false)} role="menuitem" href="/login" className="block rounded-xl px-3 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50">Log in</a><a onClick={()=>setOpen(false)} role="menuitem" href="/signup" className="block rounded-xl bg-slate-900 px-3 py-3 text-sm font-semibold text-white hover:bg-slate-700">Create account</a><p className="px-3 pb-2 pt-1 text-[11px] leading-4 text-slate-400">An account is only needed for Social QR profiles. Normal QR codes stay free to create without signing in.</p></>}
    </nav>}
  </div>;
}
