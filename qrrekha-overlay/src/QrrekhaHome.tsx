import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { qrrekhaSupabase } from "./qrrekhaAuth";
import { PublicAdScripts, AdsterraBanner } from "./AdsterraAds";

const styleText = `
.qrrekha-landing {
  --qh-bg: #050505; --qh-panel: #0c0c0c; --qh-panel-2: #111; --qh-text: #f7f7f7;
  --qh-muted: #a5a5a5; --qh-subtle: #777; --qh-border: rgba(255,255,255,.13);
  --qh-soft: rgba(255,255,255,.055); --qh-white: #fff; --qh-black: #050505;
  min-height: 100vh; overflow: clip; background: var(--qh-bg); color: var(--qh-text);
  font-family: "Plus Jakarta Sans", "Space Grotesk", Arial, sans-serif; isolation: isolate;
}
.qrrekha-landing * { box-sizing: border-box; }
.qrrekha-landing a { color: inherit; text-decoration: none; }
.qrrekha-landing button { font: inherit; }
.qh-shell { width: min(1200px, calc(100% - 64px)); margin-inline: auto; }
.qh-header { position: relative; z-index: 10; width: min(1320px, calc(100% - 56px)); margin: 0 auto; min-height: 82px; display: flex; align-items: center; justify-content: space-between; gap: 26px; border-bottom: 1px solid rgba(255,255,255,.075); }
.qh-brand { display: inline-flex; align-items: center; gap: 11px; min-width: 164px; font-size: 20px; font-weight: 800; letter-spacing: -.055em; }
.qh-brand img { width: 31px; height: 31px; object-fit: contain; filter: brightness(0) invert(1); }
.qh-brand-word { display: flex; flex-direction: column; line-height: 1.03; }
.qh-brand-word small { margin-top: 5px; color: var(--qh-subtle); font-size: 9px; font-weight: 500; letter-spacing: .14em; text-transform: uppercase; }
.qh-nav { display: flex; align-items: center; justify-content: center; gap: clamp(18px, 2.8vw, 38px); }
.qh-nav a { position: relative; padding: 9px 0; color: #bcbcbc; font-size: 12px; font-weight: 600; transition: color .2s ease; }
.qh-nav a:hover, .qh-nav a[aria-current="page"] { color: #fff; }
.qh-nav a[aria-current="page"]::after { position: absolute; right: 0; bottom: 0; left: 0; height: 2px; border-radius: 2px; background: #fff; content: ""; }
.qh-actions { display: flex; align-items: center; justify-content: flex-end; gap: 10px; min-width: 164px; }
.qh-icon-btn, .qh-signin { display: inline-flex; min-height: 40px; align-items: center; justify-content: center; border: 1px solid var(--qh-border); border-radius: 999px; background: rgba(255,255,255,.035); color: #fff; transition: background .2s, border-color .2s, transform .2s; }
.qh-icon-btn { width: 40px; cursor: pointer; font-size: 17px; }
.qh-signin { padding: 0 19px; font-size: 12px; font-weight: 700; }
.qh-icon-btn:hover, .qh-signin:hover { transform: translateY(-1px); border-color: rgba(255,255,255,.4); background: rgba(255,255,255,.11); }
.qh-mobile-toggle { display: none; }
.qh-hero { position: relative; display: grid; grid-template-columns: minmax(0, .96fr) minmax(460px, 1.04fr); align-items: center; gap: 40px; min-height: 570px; padding-top: 54px; padding-bottom: 72px; }
.qh-hero::before { position: absolute; z-index: -1; top: 0; right: -14%; width: 72%; height: 100%; border: 1px solid rgba(255,255,255,.09); border-radius: 48% 0 0 52%; background: radial-gradient(ellipse at 55% 40%, rgba(255,255,255,.105), transparent 59%); content: ""; transform: rotate(-12deg); }
.qh-hero::after { position: absolute; z-index: -1; right: -18%; bottom: 10px; width: 96%; height: 110px; border-top: 1px solid rgba(255,255,255,.18); border-radius: 50%; content: ""; transform: rotate(-7deg); }
.qh-hero-copy { position: relative; z-index: 2; max-width: 570px; padding: 10px 0 22px; }
.qh-eyebrow { display: inline-flex; align-items: center; gap: 8px; border: 1px solid rgba(255,255,255,.16); border-radius: 999px; background: linear-gradient(120deg, rgba(255,255,255,.16), rgba(255,255,255,.035)); padding: 8px 14px; color: #f2f2f2; font-size: 11px; font-weight: 700; letter-spacing: .025em; box-shadow: inset 0 1px rgba(255,255,255,.08); }
.qh-eyebrow-dot { width: 6px; height: 6px; border-radius: 50%; background: #fff; box-shadow: 0 0 12px rgba(255,255,255,.75); }
.qh-hero h1 { margin: 23px 0 17px; max-width: 580px; font-family: "Bodoni 72", "Didot", "Bodoni MT", Georgia, serif; font-size: clamp(58px, 6.3vw, 88px); font-weight: 500; line-height: .91; letter-spacing: -.06em; text-wrap: balance; }
.qh-hero h1 span { display: block; color: #bdbdbd; }
.qh-lede { max-width: 465px; margin: 0; color: #b7b7b7; font-size: 14px; line-height: 1.9; }
.qh-hero-ctas { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 25px; }
.qh-btn { display: inline-flex; min-height: 48px; align-items: center; justify-content: center; gap: 10px; border: 1px solid transparent; border-radius: 999px; padding: 0 21px; font-size: 12px; font-weight: 800; transition: transform .2s, background .2s, border-color .2s; }
.qh-btn:hover { transform: translateY(-2px); }
.qh-btn-primary { background: #fff; color: #080808 !important; }
.qh-btn-primary:hover { background: #dedede; }
.qh-btn-secondary { border-color: rgba(255,255,255,.27); background: rgba(0,0,0,.25); color: #fff !important; }
.qh-btn-secondary:hover { border-color: rgba(255,255,255,.65); background: rgba(255,255,255,.09); }
.qh-trust { display: flex; align-items: center; gap: 11px; margin-top: 27px; color: #aaa; font-size: 11px; }
.qh-trust-icons { display: flex; padding-left: 2px; }
.qh-trust-icons span { display: grid; width: 25px; height: 25px; place-items: center; margin-left: -3px; border: 2px solid #080808; border-radius: 50%; background: linear-gradient(145deg,#eee,#777); color: #111; font-size: 9px; font-weight: 900; }
.qh-preview { position: relative; min-height: 440px; display: flex; align-items: center; justify-content: center; perspective: 1100px; }
.qh-preview-glow { position: absolute; top: 6%; left: 16%; width: 70%; height: 86%; border: 1px solid rgba(255,255,255,.1); border-radius: 48%; background: radial-gradient(ellipse,rgba(255,255,255,.12),transparent 67%); filter: blur(2px); }
.qh-float { position: absolute; z-index: 3; display: grid; width: 54px; height: 54px; place-items: center; border: 1px solid rgba(255,255,255,.2); border-radius: 15px; background: linear-gradient(145deg,rgba(40,40,40,.95),rgba(8,8,8,.96)); color: white; font-size: 23px; box-shadow: 0 18px 45px rgba(0,0,0,.5), inset 0 1px rgba(255,255,255,.1); }
.qh-float-link { top: 10%; left: 5%; transform: rotate(-9deg); }
.qh-float-share { top: 18%; right: 2%; transform: rotate(8deg); }
.qh-float-scan { bottom: 16%; left: 2%; transform: rotate(-8deg); }
.qh-phone { position: relative; z-index: 2; width: 265px; min-height: 397px; padding: 15px 17px 18px; border: 1px solid rgba(255,255,255,.31); border-radius: 31px; background: linear-gradient(140deg,#262626,#080808 33%,#101010 72%,#222); box-shadow: 0 35px 85px rgba(0,0,0,.7), inset 0 1px rgba(255,255,255,.2); transform: rotate(-7deg); }
.qh-phone-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 23px; color: #888; font-size: 9px; letter-spacing: .08em; text-transform: uppercase; }
.qh-phone-dots { display: flex; gap: 4px; }
.qh-phone-dots i { width: 5px; height: 5px; border-radius: 50%; background: #666; }
.qh-avatar { display: grid; width: 53px; height: 53px; place-items: center; margin: 0 auto 10px; border-radius: 50%; background: #f5f5f5; color: #0b0b0b; font-family: Georgia,serif; font-size: 25px; }
.qh-phone-name { text-align: center; color: #fff; font-size: 14px; font-weight: 800; }
.qh-phone-handle { margin-top: 3px; text-align: center; color: #888; font-size: 9px; }
.qh-phone-bio { max-width: 195px; margin: 13px auto 15px; text-align: center; color: #aaa; font-size: 9px; line-height: 1.5; }
.qh-social-list { display: grid; gap: 7px; }
.qh-social { display: flex; min-height: 37px; align-items: center; gap: 9px; border: 1px solid rgba(255,255,255,.09); border-radius: 999px; background: rgba(255,255,255,.045); padding: 0 10px; color: #eee; font-size: 10px; }
.qh-social-icon { display: grid; width: 21px; height: 21px; flex: 0 0 21px; place-items: center; border-radius: 50%; background: #ededed; color: #111; font-size: 9px; font-weight: 900; }
.qh-social b { font-weight: 600; }
.qh-social em { margin-left: auto; color: #8c8c8c; font-style: normal; font-size: 16px; }
.qh-qr-card { position: absolute; z-index: 4; right: 0; bottom: 10%; width: 164px; padding: 13px 13px 12px; border: 1px solid rgba(255,255,255,.27); border-radius: 20px; background: linear-gradient(145deg,#252525,#0b0b0b); box-shadow: 0 24px 60px rgba(0,0,0,.65), inset 0 1px rgba(255,255,255,.17); transform: rotate(8deg); }
.qh-qr-inner { display: grid; aspect-ratio: 1; place-items: center; overflow: hidden; border-radius: 10px; background: #fff; padding: 5px; }
.qh-user-qr { display: block; width: 100%; height: 100%; object-fit: contain; }
.qh-qr-caption { margin-top: 8px; text-align: center; color: #bcbcbc; font-size: 8px; letter-spacing: .18em; text-transform: uppercase; }
.qh-section { position: relative; padding: 72px 0; }
.qh-section-heading { max-width: 760px; margin: 0 auto 30px; text-align: center; }
.qh-kicker { display: inline-flex; align-items: center; border: 1px solid var(--qh-border); border-radius: 999px; background: rgba(255,255,255,.055); padding: 7px 13px; color: #c9c9c9; font-size: 10px; font-weight: 800; }
.qh-section-heading h2, .qh-cta-copy h2 { margin: 12px 0 9px; font-family: "Bodoni 72", "Didot", "Bodoni MT", Georgia, serif; font-size: clamp(37px, 4.2vw, 54px); font-weight: 500; line-height: 1.02; letter-spacing: -.045em; }
.qh-section-heading p { margin: 0 auto; color: var(--qh-muted); font-size: 13px; line-height: 1.8; }
.qh-steps { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 20px; }
.qh-step { position: relative; min-height: 185px; border: 1px solid var(--qh-border); border-radius: 19px; background: linear-gradient(145deg,rgba(255,255,255,.065),rgba(255,255,255,.018)); padding: 25px 24px 23px; text-align: center; box-shadow: inset 0 1px rgba(255,255,255,.045); }
.qh-step-number { display: grid; width: 25px; height: 25px; place-items: center; margin: 0 auto 17px; border: 1px solid rgba(255,255,255,.2); border-radius: 50%; background: #313131; color: white; font-size: 10px; font-weight: 800; }
.qh-step-icon { height: 28px; margin-bottom: 8px; color: white; font-size: 24px; }
.qh-step h3 { margin: 0 0 7px; color: #f8f8f8; font-size: 14px; font-weight: 800; letter-spacing: -.02em; }
.qh-step p { max-width: 275px; margin: 0 auto; color: #a1a1a1; font-size: 11px; line-height: 1.7; }
.qh-types { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 18px; }
.qh-type-card { position: relative; display: flex; min-height: 250px; flex-direction: column; align-items: flex-start; overflow: hidden; border: 1px solid var(--qh-border); border-radius: 21px; background: linear-gradient(145deg,#111,#080808); padding: 28px; transition: border-color .2s, transform .2s; }
.qh-type-card:hover { transform: translateY(-3px); border-color: rgba(255,255,255,.38); }
.qh-type-card::after { position: absolute; right: -50px; bottom: -100px; width: 250px; height: 250px; border: 1px solid rgba(255,255,255,.09); border-radius: 50%; box-shadow: 0 0 0 30px rgba(255,255,255,.018), 0 0 0 60px rgba(255,255,255,.014); content: ""; }
.qh-type-icon { display: grid; width: 47px; height: 47px; place-items: center; margin-bottom: 22px; border: 1px solid var(--qh-border); border-radius: 14px; background: rgba(255,255,255,.06); color: white; font-size: 23px; }
.qh-type-tag { position: absolute; top: 28px; right: 27px; border: 1px solid var(--qh-border); border-radius: 999px; padding: 6px 10px; color: #bcbcbc; font-size: 9px; font-weight: 800; letter-spacing: .05em; text-transform: uppercase; }
.qh-type-card h3 { position: relative; z-index: 1; margin: 0 0 8px; color: white; font-size: 21px; font-weight: 800; letter-spacing: -.045em; }
.qh-type-card p { position: relative; z-index: 1; max-width: 430px; margin: 0 0 18px; color: #aaa; font-size: 12px; line-height: 1.8; }
.qh-type-link { position: relative; z-index: 1; display: inline-flex; align-items: center; gap: 8px; margin-top: auto; color: white; font-size: 12px; font-weight: 800; }
.qh-cta { position: relative; display: grid; grid-template-columns: 1.1fr .9fr; min-height: 260px; align-items: center; overflow: hidden; border: 1px solid rgba(255,255,255,.23); border-radius: 23px; background: radial-gradient(ellipse at 75% 45%,rgba(255,255,255,.1),transparent 43%), linear-gradient(120deg,#181818,#080808 58%,#111); box-shadow: inset 0 1px rgba(255,255,255,.08); }
.qh-cta::before, .qh-cta::after { position: absolute; top: -60%; right: 8%; width: 360px; height: 230%; border: 1px solid rgba(255,255,255,.09); border-radius: 50%; content: ""; transform: rotate(26deg); }
.qh-cta::after { right: 2%; width: 420px; opacity: .6; }
.qh-cta-copy { position: relative; z-index: 1; padding: 35px 42px; }
.qh-cta-copy h2 { max-width: 490px; margin-top: 13px; font-size: clamp(34px,4vw,48px); }
.qh-cta-copy p { margin: 0 0 19px; color: #aaa; font-size: 13px; }
.qh-cta-visual { position: relative; z-index: 1; display: flex; min-height: 230px; align-items: center; justify-content: center; }
.qh-mini-phone { width: 150px; min-height: 205px; border: 1px solid rgba(255,255,255,.35); border-radius: 24px; background: linear-gradient(145deg,#272727,#090909); padding: 16px 13px; box-shadow: 0 20px 50px rgba(0,0,0,.65); transform: rotate(-8deg); }
.qh-mini-avatar { display: grid; width: 35px; height: 35px; place-items: center; margin: 8px auto; border-radius: 50%; background: #eee; color: #111; font-family: Georgia,serif; font-size: 17px; }
.qh-mini-line { width: 76%; height: 5px; margin: 7px auto; border-radius: 999px; background: #686868; }
.qh-mini-line.short { width: 49%; background: #444; }
.qh-mini-row { height: 22px; margin-top: 7px; border: 1px solid #373737; border-radius: 99px; background: #191919; }
.qh-mini-qr { position: absolute; right: 12%; bottom: 18%; width: 112px; padding: 8px; border: 1px solid rgba(255,255,255,.3); border-radius: 16px; background: #111; box-shadow: 0 18px 45px rgba(0,0,0,.5); transform: rotate(8deg); }
.qh-mini-qr .qh-qr-inner { border-radius: 6px; padding: 2px; }
.qh-mini-qr .qh-qr-caption { margin-top: 5px; font-size: 7px; }
.qh-note-row { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 15px; margin-top: 28px; }
.qh-note { border-top: 1px solid var(--qh-border); padding: 16px 8px 0; }
.qh-note strong { display: block; margin-bottom: 5px; color: white; font-size: 12px; }
.qh-note span { display: block; color: #989898; font-size: 11px; line-height: 1.65; }
.qh-footer { margin-top: 72px; border-top: 1px solid rgba(255,255,255,.16); background: #030303; }
.qh-footer-main { display: grid; grid-template-columns: 1.5fr 1fr 1fr 1fr; gap: 36px; padding: 39px 0 32px; }
.qh-footer-brand p { max-width: 270px; margin: 13px 0 0; color: #858585; font-size: 11px; line-height: 1.8; }
.qh-footer-group h3 { margin: 0 0 13px; color: #f3f3f3; font-size: 11px; font-weight: 800; }
.qh-footer-group a { display: block; width: fit-content; margin-top: 9px; color: #929292; font-size: 11px; transition: color .2s; }
.qh-footer-group a:hover { color: white; }
.qh-footer-bottom { display: flex; align-items: center; justify-content: space-between; gap: 15px; border-top: 1px solid rgba(255,255,255,.09); padding: 18px 0 22px; color: #777; font-size: 10px; }
.qh-footer-legal { display: flex; flex-wrap: wrap; gap: 16px; }
.qh-footer-legal a:hover { color: white; }
.qh-mobile-nav { display: none; }
@media (max-width: 980px) {
  .qh-shell { width: min(100% - 44px, 760px); }
  .qh-nav { gap: 16px; }
  .qh-nav a { font-size: 11px; }
  .qh-hero { grid-template-columns: minmax(0,1fr) minmax(340px,.9fr); gap: 20px; min-height: 520px; }
  .qh-hero h1 { font-size: clamp(55px,7vw,74px); }
  .qh-phone { width: 235px; min-height: 370px; }
  .qh-qr-card { right: -3%; width: 145px; }
}
@media (max-width: 760px) {
  .qh-shell { width: calc(100% - 36px); }
  .qh-header { width: calc(100% - 32px); min-height: 70px; gap: 12px; }
  .qh-brand { min-width: 0; font-size: 18px; }
  .qh-brand img { width: 28px; height: 28px; }
  .qh-nav { display: none; }
  .qh-actions { min-width: 0; gap: 7px; }
  .qh-signin { min-height: 37px; padding: 0 14px; font-size: 11px; }
  .qh-icon-btn { width: 37px; min-height: 37px; }
  .qh-mobile-toggle { display: inline-flex; width: 38px; height: 38px; align-items: center; justify-content: center; border: 1px solid var(--qh-border); border-radius: 50%; background: rgba(255,255,255,.04); color: white; font-size: 17px; cursor: pointer; }
  .qh-mobile-nav { position: absolute; top: calc(100% - 1px); right: 0; left: 0; display: grid; gap: 0; border: 1px solid var(--qh-border); border-radius: 0 0 18px 18px; background: rgba(8,8,8,.97); padding: 9px; box-shadow: 0 22px 45px rgba(0,0,0,.55); backdrop-filter: blur(18px); }
  .qh-mobile-nav a { padding: 12px 13px; border-radius: 10px; color: #eee; font-size: 12px; font-weight: 700; }
  .qh-mobile-nav a:hover { background: rgba(255,255,255,.08); }
  .qh-hero { grid-template-columns: 1fr; gap: 0; min-height: auto; padding-top: 46px; padding-bottom: 30px; }
  .qh-hero::before { top: 34%; right: -48%; width: 130%; height: 53%; }
  .qh-hero::after { right: -42%; bottom: 10%; width: 145%; }
  .qh-hero-copy { max-width: 580px; padding: 0; }
  .qh-hero h1 { margin-top: 19px; font-size: clamp(55px,13vw,76px); }
  .qh-lede { max-width: 520px; font-size: 13px; }
  .qh-preview { min-height: 420px; margin-top: 10px; }
  .qh-phone { width: 235px; min-height: 367px; }
  .qh-qr-card { right: 3%; bottom: 7%; width: 145px; }
  .qh-float-link { top: 9%; left: 5%; }
  .qh-float-share { top: 13%; right: 2%; }
  .qh-float-scan { bottom: 13%; left: 1%; }
  .qh-section { padding: 52px 0; }
  .qh-steps { gap: 12px; }
  .qh-step { min-height: 175px; padding: 20px 13px; }
  .qh-types { gap: 12px; }
  .qh-type-card { min-height: 255px; padding: 21px; }
  .qh-type-tag { top: 20px; right: 19px; }
  .qh-cta { grid-template-columns: 1fr .7fr; }
  .qh-cta-copy { padding: 28px 25px; }
  .qh-footer-main { grid-template-columns: 1.4fr 1fr 1fr; gap: 24px; }
  .qh-footer-brand { grid-column: 1 / -1; }
}
@media (max-width: 560px) {
  .qh-hero-ctas { display: grid; grid-template-columns: 1fr; max-width: 320px; }
  .qh-btn { min-height: 47px; }
  .qh-trust { font-size: 10px; }
  .qh-preview { min-height: 395px; margin-inline: -10px; }
  .qh-phone { width: 218px; min-height: 350px; padding: 13px 14px; }
  .qh-qr-card { right: 0; bottom: 8%; width: 130px; padding: 9px; }
  .qh-float { width: 44px; height: 44px; border-radius: 13px; font-size: 19px; }
  .qh-steps { grid-template-columns: 1fr; gap: 10px; }
  .qh-step { min-height: 0; padding: 20px; }
  .qh-step-number { margin-bottom: 12px; }
  .qh-types { grid-template-columns: 1fr; }
  .qh-type-card { min-height: 220px; }
  .qh-cta { grid-template-columns: 1fr; }
  .qh-cta-copy { padding: 28px 24px 0; }
  .qh-cta-visual { min-height: 215px; }
  .qh-mini-phone { margin-left: -45px; }
  .qh-mini-qr { right: 13%; bottom: 17%; }
  .qh-note-row { grid-template-columns: 1fr; gap: 18px; }
  .qh-footer { margin-top: 45px; }
  .qh-footer-main { grid-template-columns: repeat(2,minmax(0,1fr)); gap: 25px 16px; }
  .qh-footer-brand { grid-column: 1 / -1; }
  .qh-footer-bottom { align-items: flex-start; flex-direction: column; }
}
@media (prefers-reduced-motion: reduce) {
  .qrrekha-landing *, .qrrekha-landing *::before, .qrrekha-landing *::after { scroll-behavior: auto !important; transition-duration: .01ms !important; animation-duration: .01ms !important; }
}
html[data-theme="light"] .qrrekha-landing {
  --qh-bg: #f6f6f6; --qh-panel: #fff; --qh-panel-2: #ededed; --qh-text: #101010;
  --qh-muted: #555; --qh-subtle: #666; --qh-border: rgba(0,0,0,.14); --qh-soft: rgba(0,0,0,.045);
  background: #f6f6f6; color: #101010;
}
html[data-theme="light"] .qrrekha-landing .qh-header { border-color: rgba(0,0,0,.1); }
html[data-theme="light"] .qrrekha-landing .qh-brand img { filter: none; }
html[data-theme="light"] .qrrekha-landing .qh-nav a { color: #555; }
html[data-theme="light"] .qrrekha-landing .qh-nav a:hover, html[data-theme="light"] .qrrekha-landing .qh-nav a[aria-current="page"] { color: #080808; }
html[data-theme="light"] .qrrekha-landing .qh-icon-btn, html[data-theme="light"] .qrrekha-landing .qh-signin { color: #111; background: rgba(0,0,0,.04); }
html[data-theme="light"] .qrrekha-landing .qh-hero::before { border-color: rgba(0,0,0,.1); background: radial-gradient(ellipse at 55% 40%,rgba(0,0,0,.08),transparent 60%); }
html[data-theme="light"] .qrrekha-landing .qh-hero::after { border-color: rgba(0,0,0,.15); }
html[data-theme="light"] .qrrekha-landing .qh-eyebrow { border-color: rgba(0,0,0,.15); background: linear-gradient(120deg,rgba(0,0,0,.08),rgba(0,0,0,.02)); color: #222; }
html[data-theme="light"] .qrrekha-landing .qh-eyebrow-dot { background: #111; }
html[data-theme="light"] .qrrekha-landing .qh-hero h1 span { color: #555; }
html[data-theme="light"] .qrrekha-landing .qh-lede, html[data-theme="light"] .qrrekha-landing .qh-trust { color: #555; }
html[data-theme="light"] .qrrekha-landing .qh-trust-icons span { border-color: #f6f6f6; background: #ddd; color: #111; }
html[data-theme="light"] .qrrekha-landing .qh-btn-primary { background: #111; color: white !important; }
html[data-theme="light"] .qrrekha-landing .qh-btn-primary:hover { background: #333; }
html[data-theme="light"] .qrrekha-landing .qh-btn-secondary { border-color: rgba(0,0,0,.25); background: transparent; color: #111 !important; }
html[data-theme="light"] .qrrekha-landing .qh-float { border-color: rgba(0,0,0,.15); background: linear-gradient(145deg,#fff,#ddd); color: #111; }
html[data-theme="light"] .qrrekha-landing .qh-kicker { color: #333; background: rgba(0,0,0,.045); }
html[data-theme="light"] .qrrekha-landing .qh-section-heading p { color: #555; }
html[data-theme="light"] .qrrekha-landing .qh-step { border-color: rgba(0,0,0,.13); background: linear-gradient(145deg,#fff,#eee); }
html[data-theme="light"] .qrrekha-landing .qh-step-number { border-color: rgba(0,0,0,.14); background: #e0e0e0; color: #111; }
html[data-theme="light"] .qrrekha-landing .qh-step-icon, html[data-theme="light"] .qrrekha-landing .qh-step h3 { color: #111; }
html[data-theme="light"] .qrrekha-landing .qh-step p { color: #555; }
html[data-theme="light"] .qrrekha-landing .qh-type-card { border-color: rgba(0,0,0,.14); background: linear-gradient(145deg,#fff,#eee); }
html[data-theme="light"] .qrrekha-landing .qh-type-icon { border-color: rgba(0,0,0,.13); background: #f1f1f1; color: #111; }
html[data-theme="light"] .qrrekha-landing .qh-type-tag { border-color: rgba(0,0,0,.15); color: #444; }
html[data-theme="light"] .qrrekha-landing .qh-type-card h3 { color: #111; }
html[data-theme="light"] .qrrekha-landing .qh-type-card p { color: #555; }
html[data-theme="light"] .qrrekha-landing .qh-type-link { color: #111; }
html[data-theme="light"] .qrrekha-landing .qh-cta { border-color: rgba(0,0,0,.18); background: radial-gradient(ellipse at 75% 45%,rgba(0,0,0,.08),transparent 43%),linear-gradient(120deg,#fff,#e9e9e9 58%,#f5f5f5); }
html[data-theme="light"] .qrrekha-landing .qh-note { border-color: rgba(0,0,0,.15); }
html[data-theme="light"] .qrrekha-landing .qh-note strong { color: #111; }
html[data-theme="light"] .qrrekha-landing .qh-note span { color: #555; }
html[data-theme="light"] .qrrekha-landing .qh-footer { background: #ededed; border-color: rgba(0,0,0,.14); }
html[data-theme="light"] .qrrekha-landing .qh-footer-group h3 { color: #111; }
html[data-theme="light"] .qrrekha-landing .qh-footer-group a, html[data-theme="light"] .qrrekha-landing .qh-footer-bottom { color: #555; }
html[data-theme="light"] .qrrekha-landing .qh-mobile-nav { border-color: rgba(0,0,0,.15); background: rgba(250,250,250,.98); }
html[data-theme="light"] .qrrekha-landing .qh-mobile-nav a { color: #111; }

/* Professional utility UI refinement */
.qrrekha-landing { --qh-bg:#fafafa;--qh-panel:#fff;--qh-panel-2:#f4f4f4;--qh-text:#171717;--qh-muted:#626262;--qh-subtle:#777;--qh-border:#dedede;--qh-soft:#f4f4f4;--qh-white:#111;--qh-black:#fff; background:var(--qh-bg);color:var(--qh-text);font-family:system-ui,-apple-system,"Segoe UI",sans-serif; }
.qh-header { min-height:68px;border-color:var(--qh-border); }
.qh-nav a { color:#555; }
.qh-nav a:hover,.qh-nav a[aria-current="page"] { color:#111; }
.qh-nav a[aria-current="page"]::after { background:#245d8f; }
.qh-icon-btn,.qh-signin,.qh-btn { border-radius:6px;box-shadow:none; }
.qh-hero { min-height:0;padding-top:28px;padding-bottom:34px;gap:28px; }
.qh-hero::before,.qh-hero::after,.qh-preview-glow,.qh-float { display:none; }
.qh-hero h1 { font-family:system-ui,-apple-system,"Segoe UI",sans-serif;font-size:clamp(36px,5vw,60px);line-height:1.04;letter-spacing:-.055em;font-weight:700; }
.qh-hero h1 span { color:#555; }
.qh-lede { color:#555;font-size:16px;line-height:1.6; }
.qh-eyebrow,.qh-kicker { border-radius:4px;background:transparent;box-shadow:none; }
.qh-btn { min-height:44px;border-radius:6px; }
.qh-btn-primary { background:#171717;color:#fff!important;border-color:#171717; }
.qh-btn-secondary { background:#fff;color:#171717!important;border-color:#ccc; }
.qh-phone,.qh-qr-card,.qh-step,.qh-type-card,.qh-cta { border-radius:6px;box-shadow:none;background:#fff;color:#171717;border-color:#dedede; }
.qh-phone { transform:none; }
.qh-phone-name,.qh-type-card h3,.qh-step h3 { color:#171717; }
.qh-phone-bio,.qh-phone-handle,.qh-type-card p,.qh-step p { color:#555; }
.qh-social { border-radius:5px;background:#f4f4f4;color:#171717;border-color:#dedede; }
.qh-section { padding:42px 0; }
.qh-section-heading h2,.qh-cta-copy h2 { font-family:system-ui,-apple-system,"Segoe UI",sans-serif;font-size:clamp(28px,4vw,42px);font-weight:650;letter-spacing:-.04em; }
.qh-steps { gap:12px; }
.qh-step { min-height:0;text-align:left;padding:20px; }
.qh-step-number { margin:0 0 12px;border-radius:4px;background:#eee;color:#111; }
.qh-type-card { min-height:210px;background:#fff; }
.qh-type-card::after,.qh-cta::before,.qh-cta::after { display:none; }
.qh-type-tag { border-radius:4px; }
.qh-cta { background:#f4f4f4; }
.qh-cta-copy p { color:#555; }
.qh-footer { border-top:1px solid #dedede; }
.qh-mobile-toggle { min-width:44px;min-height:44px; }
.qrrekha-landing button:focus-visible,.qrrekha-landing a:focus-visible { outline:2px solid #245d8f;outline-offset:3px; }
.qrrekha-landing button:hover,.qrrekha-landing a:hover { transform:none; }
@media(max-width:760px){ .qh-shell{width:calc(100% - 32px)}.qh-header{width:calc(100% - 32px);min-height:64px}.qh-hero{grid-template-columns:1fr;min-height:0;padding-top:22px;padding-bottom:24px}.qh-hero h1{font-size:clamp(34px,9vw,44px)}.qh-preview{display:none}.qh-hero-ctas{display:grid;grid-template-columns:1fr}.qh-btn{width:100%}.qh-steps,.qh-types{grid-template-columns:1fr}.qh-section{padding:30px 0} }
@media(prefers-reduced-motion:reduce){.qrrekha-landing *,.qrrekha-landing *::before,.qrrekha-landing *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
`;

function setTheme(dark: boolean) {
  document.documentElement.classList.toggle("qrrekha-dark", dark);
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  try { localStorage.setItem("qrrekha-theme", dark ? "dark" : "light"); } catch {}
}

function Brand() {
  return <a className="qh-brand" href="/" aria-label="QRrekha home">
    <img src="/qrrekha-logo.svg" alt="" />
    <span className="qh-brand-word">QRrekha</span>
  </a>;
}

function Arrow() {
  return <span aria-hidden="true">↗</span>;
}

export default function QRrekhaHome() {
  const [dark, setDark] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    let stored: string | null = null;
    try { stored = localStorage.getItem("qrrekha-theme") || localStorage.getItem("qrivora-theme") || localStorage.getItem("theme"); } catch {}
    const initial = stored ? stored === "dark" : true;
    setDark(initial);
    setTheme(initial);
    let active = true;
    qrrekhaSupabase.auth.getSession().then(({ data }) => {
      if (active) setSignedIn(!!data.session);
    }).catch(() => { if (active) setSignedIn(false); });
    const { data: { subscription } } = qrrekhaSupabase.auth.onAuthStateChange((_event, session) => setSignedIn(!!session));
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    const title = "QRrekha | One QR. Every destination.";
    const description = "Create free QR codes for links, contact details, Wi-Fi and UPI, or bring all your social links together with a shareable Social QR profile.";
    document.title = title;
    const setMeta = (attribute: "name" | "property", key: string, value: string) => {
      let tag = document.querySelector('meta[' + attribute + '="' + key + '"]');
      if (!tag) {
        tag = document.createElement("meta");
        tag.setAttribute(attribute, key);
        document.head.appendChild(tag);
      }
      tag.setAttribute("content", value);
    };
    setMeta("name", "description", description);
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:type", "website");
    setMeta("property", "og:url", window.location.origin + "/");
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);
    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) { canonical = document.createElement("link"); canonical.rel = "canonical"; document.head.appendChild(canonical); }
    canonical.href = window.location.origin + "/";
    let schema = document.getElementById("qrrekha-home-schema") as HTMLScriptElement | null;
    if (!schema) { schema = document.createElement("script"); schema.id = "qrrekha-home-schema"; schema.type = "application/ld+json"; document.head.appendChild(schema); }
    schema.textContent = JSON.stringify({
      "@context": "https://schema.org", "@type": "WebSite", name: "QRrekha",
      url: window.location.origin + "/", description
    });
  }, []);

  const accountHref = signedIn ? "/account" : "/login";

  return <div className="qrrekha-landing">
    <style>{styleText}</style>
    <header className="qh-header">
      <Brand />
      <nav className="qh-nav" aria-label="Main navigation">
        <a href="/" aria-current="page">Home</a>
        <a href="/create-qr">QR Generator</a>
        <a href="/hosted">Social QR</a>
        <a href="/about">About</a>
        <a href="/help">Help</a>
      </nav>
      <div className="qh-actions">
        <button type="button" className="qh-icon-btn" aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} onClick={() => { const next = !dark; setDark(next); setTheme(next); }}>{dark ? "☼" : "☾"}</button>
        <a className="qh-signin" href={accountHref}>{signedIn ? "My Account" : "Sign in"}</a>
        <button type="button" className="qh-mobile-toggle" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} onClick={() => setMenuOpen(value => !value)}>{menuOpen ? "×" : "☰"}</button>
      </div>
      {menuOpen && <nav className="qh-mobile-nav" aria-label="Mobile navigation">
        <a href="/">Home</a><a href="/create-qr">QR Generator</a><a href="/hosted">Social QR</a>
<a href="/about">About</a><a href="/help">Help center</a>
      </nav>}
    </header>

    <main>
      <section className="qh-hero qh-shell">
        <div className="qh-hero-copy">
          <div className="qh-eyebrow"><span className="qh-eyebrow-dot" /> QR codes made simple</div>
          <h1>One QR.<span>Every destination.</span></h1>
          <p className="qh-lede">Create a QR code for a website, Wi-Fi, contact card or UPI payment. Or bring all your social links together on one page.</p>
          <div className="qh-hero-ctas">
            <a className="qh-btn qh-btn-primary" href="/create-qr">Create a QR code <Arrow /></a>
            <a className="qh-btn qh-btn-secondary" href="/hosted">Create a Social QR <Arrow /></a>
          </div>
          <div className="qh-trust">
            <div className="qh-trust-icons" aria-hidden="true"><span>Q</span><span>↗</span><span>◎</span><span>+</span></div>
            <span>Free QR codes · No sign-up required</span>
          </div>
        </div>
        <div className="qh-preview" aria-label="Illustration of a Social QR profile and QR code">
          <div className="qh-preview-glow" />
          <div className="qh-float qh-float-link" aria-hidden="true">↗</div>
          <div className="qh-float qh-float-share" aria-hidden="true">⌯</div>
          <div className="qh-float qh-float-scan" aria-hidden="true">▦</div>
          <div className="qh-phone">
            <div className="qh-phone-top"><span className="qh-phone-dots"><i /><i /><i /></span><span>YOUR PROFILE</span></div>
            <div className="qh-avatar">Q</div>
            <div className="qh-phone-name">Your name</div>
            <div className="qh-phone-handle">@username</div>
            <p className="qh-phone-bio">Your links, all in one place.</p>
            <div className="qh-social-list">
              <div className="qh-social"><span className="qh-social-icon">◎</span><b>Instagram</b><em>›</em></div>
              <div className="qh-social"><span className="qh-social-icon">▶</span><b>YouTube</b><em>›</em></div>
              <div className="qh-social"><span className="qh-social-icon">in</span><b>LinkedIn</b><em>›</em></div>
              <div className="qh-social"><span className="qh-social-icon">◉</span><b>WhatsApp</b><em>›</em></div>
            </div>
          </div>
          <div className="qh-qr-card">
            <div className="qh-qr-inner"><QRCodeSVG className="qh-user-qr" value="https://www.atmarekha.in" size={220} level="H" bgColor="#ffffff" fgColor="#111111" marginSize={2} title="QR code for atmarekha.in" /></div>
            <div className="qh-qr-caption">SCAN TO CONNECT</div>
          </div>
        </div>
      </section>

      <div className="qh-shell" style={{ paddingTop: "20px", paddingBottom: "20px" }}>
        <PublicAdScripts />
        <AdsterraBanner format="728x90" />
      </div>

      <section className="qh-section qh-shell" id="tools">
        <div className="qh-section-heading">
          <span className="qh-kicker">Explore QRrekha</span>
          <h2>Choose the QR that fits.</h2>
          <p>Make a QR for one destination, or create a page for all your social links.</p>
        </div>
        <div className="qh-types">
          <a className="qh-type-card" href="/create-qr">
            <span className="qh-type-tag">Free · No sign in</span>
            <span className="qh-type-icon" aria-hidden="true">▦</span>
            <h3>QR Code Generator</h3>
            <p>Make a QR code for a website, text, contact card, Wi-Fi network or UPI payment in a clean black-and-white design.</p>
            <span className="qh-type-link">Create a QR code <Arrow /></span>
          </a>
          <a className="qh-type-card" href="/hosted">
            <span className="qh-type-tag">Sign in to manage</span>
            <span className="qh-type-icon" aria-hidden="true">⌘</span>
            <h3>Social QR Profile</h3>
            <p>Add your social links to one public page. Update your profile whenever you need.</p>
            <span className="qh-type-link">Build your profile <Arrow /></span>
          </a>
        </div>
      </section>

      <section className="qh-shell" aria-label="Start creating with QRrekha">
        <div className="qh-cta">
          <div className="qh-cta-copy">
            <span className="qh-kicker">Ready when you are</span>
            <h2>One QR. Easy to share.</h2>
            <p>Create a QR code for one link or bring all your socials together.</p>
            <a className="qh-btn qh-btn-primary" href="/create-qr">Start creating <Arrow /></a>
          </div>
          <div className="qh-cta-visual" aria-hidden="true">
            <div className="qh-mini-phone">
              <div className="qh-phone-dots"><i /><i /><i /></div><div className="qh-mini-avatar">Q</div>
              <div className="qh-mini-line" /><div className="qh-mini-line short" />
              <div className="qh-mini-row" /><div className="qh-mini-row" /><div className="qh-mini-row" />
            </div>
            <div className="qh-mini-qr"><div className="qh-qr-inner"><QRCodeSVG className="qh-user-qr" value="https://www.atmarekha.in" size={220} level="H" bgColor="#ffffff" fgColor="#111111" marginSize={2} title="QR code for atmarekha.in" /></div><div className="qh-qr-caption">SCAN TO OPEN</div></div>
          </div>
        </div>
        <div className="qh-note-row">
          <div className="qh-note"><strong>Start without an account</strong><span>Standard QR creation is available without signing in.</span></div>
          <div className="qh-note"><strong>Your links, your choice</strong><span>Only add public information you are comfortable sharing.</span></div>
          <div className="qh-note"><strong>Check before you share</strong><span>Scan your downloaded code and verify each destination.</span></div>
        </div>
      </section>
    </main>

    <footer className="qh-footer">
      <div className="qh-shell">
        <div className="qh-footer-main">
          <div className="qh-footer-brand">
            <Brand />
            <p>Create QR codes for everyday use and share all your social links from one page.</p>
          </div>
          <nav className="qh-footer-group" aria-label="Create links">
            <h3>Create</h3>
            <a href="/create-qr">QR code generator</a>
            <a href="/upi-qr-code-generator">UPI QR code</a>
            <a href="/hosted">Social QR profiles</a>
            <a href="/business-social-qr-code">For businesses</a>
          </nav>
          <nav className="qh-footer-group" aria-label="Learn links">
            <h3>Explore</h3>
            <a href="/qr-code-guide">QR code guide</a>
            <a href="/about">About QRrekha</a>
            <a href="/help">Help center</a>
          </nav>
          <nav className="qh-footer-group" aria-label="Support links">
            <h3>Support</h3>
            <a href="/contact">Contact</a>
            <a href="/report">Report a profile</a>
            <a href="/privacy">Privacy</a>
            <a href="/terms">Terms of service</a>
          </nav>
        </div>
        <div className="qh-footer-bottom">
          <span>© {new Date().getFullYear()} QRrekha. All rights reserved.</span>
          <div className="qh-footer-legal"><a href="/disclaimer">Disclaimer</a><a href="/privacy">Privacy policy</a><a href="/terms">Terms of service</a></div>
        </div>
      </div>
    </footer>
  </div>;
}
