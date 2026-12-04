const fs = require("node:fs");
const path = "qrivora/src/main.tsx";
let source = fs.readFileSync(path, "utf8");
if (!source.includes("HostedProfileCreator")) {
  const imports = [
    'import { useEffect } from "react";',
    'import QrivoraHome from "./QrivoraHome";',
    'import HostedProfile from "./HostedProfile";',
    'import HostedProfileCreator from "./HostedProfileCreator";',
    'import StandardQrCreator from "./StandardQrCreator";',
    'import HostedProfileEditor from "./HostedProfileEditor";',
    'import AuthPage from "./AuthPage";',
    'import AccountDashboard from "./AccountDashboard";',
    'import SiteFooter from "./SiteFooter";',
    'import InfoPage from "./InfoPage";',
    'import AdminDashboard from "./AdminDashboard";',
    'import AccountMenu from "./AccountMenu";\n    import AccountProfileSettings from "./AccountProfileSettings";\n    import PublicAccountProfile from "./PublicAccountProfile";'
  ].join("\n") + "\n";
  const importApp = /import\s+App\s+from\s+["'][^"']+["'];?\s*/;
  if (!importApp.test(source)) throw new Error("Could not find the App import in main.tsx.");
  source = source.replace(importApp, match => match + imports);

  // Redirect only the original application mount; the wrapper itself still renders <App />.
  const appMount = /<App\s*\/>/;
  if (!appMount.test(source)) throw new Error("Could not find the original App mount in main.tsx.");
  source = source.replace(appMount, "<QrivoraRoot />");

  const marker = /ReactDOM\.createRoot\s*\(/;
  if (!marker.test(source)) throw new Error("Could not find ReactDOM.createRoot in main.tsx.");
  const socialCreatorRouting = String.raw`
(function () {
  if (window.__qrivoraSocialCreatorRouting) return;
  window.__qrivoraSocialCreatorRouting = true;
  const canonicalPath = "/hosted";
  const isSocialCreator = (el) => {
    if (!el || el.closest("[data-qrivora-controls='true']")) return false;
    const label = (el.innerText || el.textContent || "").replace(/\s+/g, " ").trim().toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();
    const href = (el.getAttribute && el.getAttribute("href") || "").toLowerCase();
    const socialProfile = /social\s*qr|qr\s*profile|social\s*profile/.test(label) || ["create your qrivora", "build your profile", "make it easy to find you"].some(phrase => label.includes(phrase));
    const createAction = /create|make|build|generate|start/.test(label);
    const legacyCreatorPath = /\/(create-social-qr|social-qr-creator|social-profile-creator)(\/|$)/.test(href);
    return (socialProfile && createAction) || legacyCreatorPath;
  };
  const normalizeLinks = () => {
    document.querySelectorAll("a[href]").forEach((link) => {
      if (isSocialCreator(link)) link.setAttribute("href", canonicalPath);
    });
  };
  document.addEventListener("click", (event) => {
    const origin = event.target instanceof Element ? event.target : null;
    const control = origin && origin.closest("a, button, [role=button], [role=link]");
    if (!control || !isSocialCreator(control)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    window.location.assign(canonicalPath);
  }, true);
  normalizeLinks();
  const observer = new MutationObserver(normalizeLinks);
  observer.observe(document.documentElement, { childList: true, subtree: true });
})();
`;
  const standardQrRouting = String.raw`
(function () {
  const canonicalPath = "/create-qr";
  const isStandardQr = (el) => {
    if (!el || el.closest("[data-qrivora-controls='true']")) return false;
    const label = (el.innerText || el.textContent || el.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim().toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();
    const href = (el.getAttribute && el.getAttribute("href") || "").toLowerCase();
    return ["create a qr", "create qr", "create qr code", "qr generator", "generate qr code"].includes(label) ||
      /\/(qr-generator|create-qr-code)(\/|$)/.test(href);
  };
  const normalize = () => document.querySelectorAll("a[href]").forEach(link => { if (isStandardQr(link)) link.setAttribute("href", canonicalPath); });
  document.addEventListener("click", event => {
    const origin = event.target instanceof Element ? event.target : null;
    const control = origin && origin.closest("a,button,[role=button],[role=link]");
    if (!isStandardQr(control)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    window.location.assign(canonicalPath);
  }, true);
  normalize();
  new MutationObserver(normalize).observe(document.documentElement,{childList:true,subtree:true});
})();
`;
  const sitePageRouting = String.raw`
(function () {
  const routes = new Map([
    ["for businesses", "/business-social-qr-code"],
    ["how it works", "/how-it-works"],
    ["qr code guide", "/qr-code-guide"],
    ["upi qr code", "/upi-qr-code-generator"],
    ["upi qr code generator", "/upi-qr-code-generator"],
    ["faqs", "/faq"],
    ["faq", "/faq"],
    ["about", "/about"],
    ["about us", "/about"],
    ["help", "/help"],
    ["help center", "/help"],
    ["support", "/help"],
    ["support center", "/help"],
    ["contact", "/contact"],
    ["contact us", "/contact"],
    ["privacy", "/privacy"],
    ["privacy policy", "/privacy"],
    ["terms", "/terms"],
    ["terms of service", "/terms"],
    ["disclaimer", "/disclaimer"],
    ["report", "/report"],
    ["report a profile", "/report"],
    ["report profile", "/report"]
  ]);
  const routeFor = (el) => {
    if (!el || el.closest("[data-qrivora-controls='true']")) return null;
        const label = (el.innerText || el.textContent || el.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim().toLowerCase();
    return routes.get(label) || null;
  };
  const normalize = () => {
    document.querySelectorAll("a[href]").forEach((link) => {
      const route = routeFor(link);
      if (route) link.setAttribute("href", route);
    });
  };
  document.addEventListener("click", (event) => {
    const origin = event.target instanceof Element ? event.target : null;
    const control = origin && origin.closest("a, button, [role=link], [role=button]");
    const route = routeFor(control);
    if (!route) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    window.location.assign(route);
  }, true);
  normalize();
  new MutationObserver(normalize).observe(document.documentElement, { childList: true, subtree: true });
})();
`;
  const homepagePolish = String.raw`
(function () {
  if (window.location.pathname !== "/" && window.location.pathname !== "") return;
  document.body.classList.add("qrivora-home");
  const normalize = (value) => (value || "").replace(/\s+/g, " ").trim().toLowerCase().replace(/[.!?]+$/, "");
  const removeUnneededHeadings = () => {
    const unwanted = new Set([
      "your links, in one place",
      "make it easy to find you",
      "simple by design",
      "three easy steps",
      "your next introduction"
    ]);
    document.querySelectorAll("body *").forEach(node => {
      if (unwanted.has(normalize(node.innerText || node.textContent)) && ![...node.children].some(child => normalize(child.innerText || child.textContent) === normalize(node.innerText || node.textContent))) {
        node.style.setProperty("display", "none", "important");
      }
    });
    document.querySelectorAll("a,button,[role=button],[role=link]").forEach(node => {
      const label = normalize(node.textContent || node.getAttribute("aria-label"));
      if (["create your qrivora", "build your profile", "make it easy to find you"].includes(label)) {
        if (node.tagName === "A") node.setAttribute("href", "/hosted");
        node.setAttribute("data-qrivora-social-cta", "true");
      }
    });

    const featureHeading = [...document.querySelectorAll("h1,h2,h3,h4,h5")].find(node => normalize(node.innerText || node.textContent) === "make it easy to find you");
    const featureSection = featureHeading && (featureHeading.closest("section") || featureHeading.parentElement?.parentElement);
    if (featureSection) {
      featureSection.style.setProperty("min-height", "0", "important");
      featureSection.style.setProperty("padding-block", "1rem", "important");
      const cards = [...featureSection.querySelectorAll("article,[class*=card]")];
      cards.forEach(card => {
        const rect = card.getBoundingClientRect();
        if (rect.width < 140 || rect.height < 70) return;
        card.classList.add("qrivora-feature-card");
        card.setAttribute("data-qrivora-compact-card", "true");
        card.style.setProperty("height", "auto", "important");
        card.style.setProperty("min-height", "0", "important");
        card.style.setProperty("padding-block", "1rem", "important");
        const title = card.querySelector("h3,h4,h5,strong");
        const graphic = card.querySelector("img,svg,[role=img]");
        if (!title || !graphic || graphic.contains(title)) return;
        const ancestors = new Set();
        for (let node = graphic; node && node !== card; node = node.parentElement) ancestors.add(node);
        let row = title;
        while (row && row !== card && !ancestors.has(row)) row = row.parentElement;
        if (row && row !== card) {
          row.classList.add("qrivora-feature-title-row");
          row.style.setProperty("display", "flex", "important");
          row.style.setProperty("flex-direction", "row", "important");
          row.style.setProperty("align-items", "center", "important");
          row.style.setProperty("gap", ".9rem", "important");
          row.style.setProperty("text-align", "left", "important");
          const graphicWrap = graphic.parentElement;
          if (graphicWrap && graphicWrap !== row) {
            graphicWrap.style.setProperty("width", "60px", "important");
            graphicWrap.style.setProperty("height", "60px", "important");
            graphicWrap.style.setProperty("flex", "0 0 60px", "important");
            graphicWrap.style.setProperty("margin", "0", "important");
          }
          title.style.setProperty("text-align", "left", "important");
          title.style.setProperty("margin", "0", "important");
        }
      });
      if (featureHeading) featureHeading.style.setProperty("display", "none", "important");
      featureSection.setAttribute("data-qrivora-feature-section", "true");
      featureSection.style.setProperty("overflow", "visible", "important");
      featureSection.querySelectorAll("span,small,p,div").forEach(node => {
        if (node.children.length) return;
        const value = (node.textContent || "").trim().toLowerCase();
        if (/^(?:0[1-9]|[1-9]|p[1-9])$/.test(value)) node.style.setProperty("display", "none", "important");
      });
      featureSection.querySelectorAll("span,small,p,div").forEach(node => {
        if (node.children.length > 0) return;
        const number = (node.textContent || "").trim().toLowerCase().replace(/\s+/g, "");
        if (!/^(?:0[1-9]|[1-9]|p[1-9])$/.test(number)) return;
        const rect = node.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) node.style.setProperty("display", "none", "important");
      });
    }

    const numberNodes = document.querySelectorAll("span,small,p,div");
    numberNodes.forEach(node => {
      if (node.closest("section") && normalize(node.closest("section").textContent).includes("make it easy to find you")) return;
      if (node.children.length > 0) return;
      const number = (node.textContent || "").trim().toLowerCase().replace(/\s+/g, "");
      if (!/^(?:0[1-9]|[1-9]|p[1-9])$/.test(number)) return;
      const rect = node.getBoundingClientRect();
      if (rect.width > 0 && rect.width <= 58 && rect.height <= 58) node.style.setProperty("display", "none", "important");
    });
  };
  const polishReadySection = () => {
    const heading = [...document.querySelectorAll("h1,h2,h3,h4")].find(node => normalize(node.innerText || node.textContent) === "ready in a few moments");
    if (!heading) return;
    const section = heading.closest("section") || heading.parentElement?.parentElement;
    if (!section) return;
    section.setAttribute("data-qrivora-ready-section", "true");
    const styleId = "qrivora-ready-section-styles";
    if (!document.getElementById(styleId)) {
      const style = document.createElement("style");
      style.id = styleId;
      style.textContent = \`
        [data-qrivora-ready-section] {
          width: min(1120px, calc(100% - 48px)) !important;
          max-width: 1120px !important;
          min-height: 0 !important;
          height: auto !important;
          margin: clamp(44px, 6vw, 76px) auto !important;
          padding: clamp(30px, 5vw, 56px) !important;
          box-sizing: border-box !important;
          border-radius: 28px !important;
          overflow: visible !important;
          text-align: center !important;
        }
        [data-qrivora-ready-section] h1,
        [data-qrivora-ready-section] h2,
        [data-qrivora-ready-section] h3,
        [data-qrivora-ready-section] h4 {
          max-width: 760px !important;
          margin: 0 auto 16px !important;
          font-size: clamp(30px, 4.2vw, 48px) !important;
          line-height: 1.08 !important;
          letter-spacing: -.045em !important;
          font-weight: 780 !important;
          text-wrap: balance !important;
          overflow-wrap: normal !important;
          word-break: normal !important;
          text-align: center !important;
        }
        [data-qrivora-ready-section] p {
          max-width: 650px !important;
          margin: 0 auto 24px !important;
          font-size: clamp(15px, 1.5vw, 17px) !important;
          line-height: 1.7 !important;
          text-align: center !important;
          text-wrap: pretty !important;
        }
        [data-qrivora-ready-section] [data-qrivora-ready-cta] {
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          min-height: 50px !important;
          padding: 13px 25px !important;
          margin: 0 auto 34px !important;
          border-radius: 14px !important;
          font-weight: 700 !important;
          line-height: 1.2 !important;
          text-decoration: none !important;
          cursor: pointer !important;
        }
        [data-qrivora-ready-section] [data-qrivora-ready-grid] {
          display: grid !important;
          grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
          gap: 18px !important;
          align-items: stretch !important;
          width: 100% !important;
          margin: 10px auto 0 !important;
          text-align: left !important;
        }
        [data-qrivora-ready-section] [data-qrivora-ready-card] {
          display: flex !important;
          flex-direction: column !important;
          justify-content: flex-start !important;
          align-items: flex-start !important;
          gap: 10px !important;
          min-width: 0 !important;
          min-height: 156px !important;
          height: auto !important;
          padding: 24px !important;
          box-sizing: border-box !important;
          border-radius: 20px !important;
          text-align: left !important;
        }
        [data-qrivora-ready-section] [data-qrivora-ready-card] h3,
        [data-qrivora-ready-section] [data-qrivora-ready-card] h4,
        [data-qrivora-ready-section] [data-qrivora-ready-card] strong {
          width: 100% !important;
          margin: 0 !important;
          font-size: 17px !important;
          line-height: 1.35 !important;
          letter-spacing: -.02em !important;
          text-align: left !important;
        }
        [data-qrivora-ready-section] [data-qrivora-ready-card] p {
          margin: 0 !important;
          font-size: 14px !important;
          line-height: 1.6 !important;
          text-align: left !important;
        }
        @media (max-width: 760px) {
          [data-qrivora-ready-section] { width: calc(100% - 32px) !important; padding: 28px 22px !important; margin: 38px auto !important; border-radius: 22px !important; }
          [data-qrivora-ready-section] [data-qrivora-ready-grid] { grid-template-columns: 1fr !important; gap: 12px !important; }
          [data-qrivora-ready-section] [data-qrivora-ready-card] { min-height: 0 !important; padding: 19px 20px !important; }
          [data-qrivora-ready-section] [data-qrivora-ready-cta] { margin-bottom: 26px !important; }
        }
        @media (max-width: 420px) {
          [data-qrivora-ready-section] { width: calc(100% - 24px) !important; padding: 25px 17px !important; }
          [data-qrivora-ready-section] h1,
          [data-qrivora-ready-section] h2,
          [data-qrivora-ready-section] h3:not([data-qrivora-ready-card] h3) { font-size: 30px !important; }
        }
      \`;
      document.head.appendChild(style);
    }
    heading.style.setProperty("max-width", "760px", "important");
    heading.style.setProperty("margin", "0 auto 16px", "important");
    heading.style.setProperty("text-align", "center", "important");
    const cards = [...section.querySelectorAll("article,[class*=card]")].filter(card => {
      const value = normalize(card.textContent);
      return value.includes("add your links") || value.includes("make it yours") || value.includes("download your qr");
    });
    const uniqueCards = [...new Set(cards)].filter(card => !cards.some(other => other !== card && other.contains(card)));
    if (uniqueCards.length >= 3) {
      const grid = uniqueCards[0].parentElement;
      if (grid && uniqueCards.every(card => card.parentElement === grid)) {
        grid.setAttribute("data-qrivora-ready-grid", "true");
        uniqueCards.slice(0, 3).forEach(card => card.setAttribute("data-qrivora-ready-card", "true"));
      }
    }
    section.querySelectorAll("a,button,[role=button]").forEach(control => {
      if (!normalize(control.textContent || control.getAttribute("aria-label")).includes("build your profile")) return;
      if (control.tagName === "A") control.setAttribute("href", "/hosted");
      control.setAttribute("aria-label", "Build your profile");
      control.setAttribute("data-qrivora-ready-cta", "true");
    });
  };
  const removeOverlappedDesktopAction = () => {
    if (!window.matchMedia("(min-width: 768px)").matches) return;
    const controls = document.querySelector("[data-qrivora-controls='true']");
    if (!controls) return;
    const box = controls.getBoundingClientRect();
    document.querySelectorAll("a,button,[role=button],[role=link]").forEach(node => {
      if (node.closest("[data-qrivora-controls='true']") || node.hasAttribute("data-qrivora-overlap-hidden")) return;
      const r = node.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0 || r.width > 280 || r.height > 76 || r.top > 110) return;
      const overlaps = r.left < box.right && r.right > box.left && r.top < box.bottom && r.bottom > box.top;
      if (!overlaps) return;
      node.setAttribute("data-qrivora-overlap-hidden", "true");
      node.style.setProperty("display", "none", "important");
    });
  };
  const ensureThreeSteps = () => {
    if (document.querySelector("[data-qrivora-three-steps]")) return;
    const main = document.querySelector("main") || document.body;
    const section = document.createElement("section");
    section.setAttribute("data-qrivora-three-steps", "true");
    section.setAttribute("aria-labelledby", "qrivora-steps-title");
    section.style.cssText = "width:min(1120px,calc(100% - 40px));margin:clamp(32px,5vw,56px) auto;padding:0;color:var(--qr-text, inherit);box-sizing:border-box;";
    const heading = document.createElement("h2");
    heading.id = "qrivora-steps-title";
    heading.textContent = "How it works";
    heading.style.cssText = "margin:0 0 12px;text-align:center;font-size:clamp(26px,3vw,34px);line-height:1.15;font-weight:750;letter-spacing:-.04em;color:var(--qr-text, inherit)!important;";
    const intro = document.createElement("p");
    intro.textContent = "Add your links, shape your page, and download a QR that takes people exactly where you want.";
    intro.style.cssText = "max-width:680px;margin:0 auto 20px;text-align:center;font-size:15px;line-height:1.7;color:var(--qr-text-secondary, #46536a)!important;";
    const cta = document.createElement("a");
    cta.href = "/hosted";
    cta.textContent = "Build your profile";
    cta.setAttribute("aria-label", "Build your profile");
    cta.style.cssText = "display:flex;width:max-content;max-width:100%;min-height:48px;align-items:center;justify-content:center;margin:0 auto 28px;padding:12px 24px;border-radius:14px;background:var(--qr-accent, #5145cd);color:#fff!important;font-size:15px;font-weight:700;line-height:1.2;text-decoration:none;box-sizing:border-box;";
    const grid = document.createElement("div");
    grid.style.cssText = "display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:16px!important;align-items:stretch!important;width:100%!important;";
    const steps = [
      { number:"01", title:"Add your links", description:"Choose the profiles you want to share", icon:"<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='M10 13a5 5 0 0 0 7.07 0l3-3A5 5 0 0 0 13 2.93l-1.72 1.72'/><path d='M14 11a5 5 0 0 0-7.07 0l-3 3A5 5 0 0 0 11 21.07l1.72-1.72'/></svg>" },
      { number:"02", title:"Make it yours", description:"Add your name and a short introduction", icon:"<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><circle cx='12' cy='8' r='4'/><path d='M5 21v-2a7 7 0 0 1 14 0v2'/></svg>" },
      { number:"03", title:"Download your QR", description:"Save it as a PNG or SVG file", icon:"<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><rect x='3' y='3' width='7' height='7' rx='1'/><rect x='14' y='3' width='7' height='7' rx='1'/><rect x='3' y='14' width='7' height='7' rx='1'/><path d='M14 14h3v3h-3zM20 14v2M14 20h2M20 19v2'/></svg>" }
    ];
    steps.forEach(step => {
      const card = document.createElement("article");
      card.style.cssText = "position:relative!important;display:flex!important;flex-direction:column!important;align-items:stretch!important;justify-content:flex-start!important;gap:0!important;min-width:0!important;min-height:170px!important;width:100%!important;box-sizing:border-box!important;padding:22px!important;border:1px solid var(--qr-border, #e3e8f0)!important;border-radius:20px!important;background:var(--qr-surface, #fff)!important;box-shadow:var(--qr-shadow, 0 8px 28px rgba(0,0,0,.045))!important;text-align:left!important;";
      const top = document.createElement("div");
      top.style.cssText = "width:100%;display:flex;align-items:center;justify-content:flex-start;margin-bottom:18px;";
      const icon = document.createElement("div");
      icon.innerHTML = step.icon;
      icon.style.cssText = "width:52px;height:52px;display:grid;place-items:center;border-radius:15px;background:var(--qr-accent-soft, #eeedff)!important;color:var(--qr-accent, #5145cd)!important;";
      icon.firstElementChild.style.cssText = "width:25px;height:25px;";
      top.append(icon);
      const title = document.createElement("h3");
      title.textContent = step.title;
      title.style.cssText = "display:block!important;position:static!important;width:100%!important;margin:0 0 10px!important;padding:0!important;font-size:19px!important;line-height:1.35!important;font-weight:700!important;letter-spacing:-.025em!important;color:var(--qr-text, #172033)!important;text-align:left!important;white-space:normal!important;";
      const description = document.createElement("p");
      description.textContent = step.description;
      description.style.cssText = "display:block!important;position:static!important;width:100%!important;margin:0!important;padding:0!important;font-size:14px!important;line-height:1.7!important;font-weight:400!important;color:var(--qr-text-secondary, #46536a)!important;text-align:left!important;white-space:normal!important;";
      card.append(top,title,description);
      grid.appendChild(card);
    });
    const responsive = document.createElement("style");
    responsive.textContent = "@media(max-width:900px){[data-qrivora-three-steps]>div{grid-template-columns:repeat(2,minmax(0,1fr))!important}}@media(max-width:620px){[data-qrivora-three-steps]>div{grid-template-columns:1fr!important;gap:14px!important}[data-qrivora-three-steps] article{min-height:0!important;padding:18px!important}[data-qrivora-three-steps] article>div:first-child{margin-bottom:14px!important}}";
    section.append(heading,intro,cta,grid,responsive);
    const hero = main.querySelector(":scope > section");
    if (hero && hero.parentElement === main) hero.insertAdjacentElement("afterend",section);
    else main.appendChild(section);
  };
  const removeReadySection = () => {
    const heading = [...document.querySelectorAll("h1,h2,h3,h4,h5")].find(node => normalize(node.innerText || node.textContent) === "ready in a few moments");
    if (!heading) return;
    const section = heading.closest("section") || heading.parentElement?.parentElement;
    if (section) section.remove();
  };
  const run = () => { removeUnneededHeadings(); removeReadySection(); ensureThreeSteps(); removeOverlappedDesktopAction(); };
  run();
  const observer = new MutationObserver(run);
  observer.observe(document.documentElement, {childList:true,subtree:true});
  window.addEventListener("resize", removeOverlappedDesktopAction, {passive:true});
})();
`;
  const footerCleanup = String.raw`
(function () {
  if (window.__qrivoraFooterCleanup) return;
  window.__qrivoraFooterCleanup = true;
  const removeFooterItems = () => {
    document.querySelectorAll("footer, [class*=footer], [id*=footer]").forEach((footer) => {
      footer.querySelectorAll("a, button, [role=link]").forEach((item) => {
        const label = (item.innerText || item.textContent || item.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim().toLowerCase();
        if (!["qr generator", "social qr"].includes(label)) return;
        (item.closest("li") || item).remove();
      });
      footer.querySelectorAll("h1,h2,h3,h4,h5,h6,p,span,strong").forEach((item) => {
        const label = (item.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
        if (label === "create" || label === "for businesses") item.remove();
      });
    });
  };
  removeFooterItems();
  new MutationObserver(removeFooterItems).observe(document.documentElement, {childList:true,subtree:true});
})();
`;
  const desktopHeaderCleanup = String.raw`
(function () {
  const labels = new Set(["create a qr", "qr generator"]);
  const selector = "a, button, [role=link], [role=button]";
  const cleanHeader = () => {
    const desktop = window.matchMedia("(min-width: 768px)").matches;
    document.querySelectorAll(selector).forEach((el) => {
      if (el.closest("[data-qrivora-controls='true']")) return;
      const label = (el.innerText || el.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
      const target = el.closest("li") || el;
      if (!labels.has(label) || target.closest("[data-qrivora-controls='true']")) return;
      const rect = target.getBoundingClientRect();
      const isHeaderItem = !!target.closest("header, nav, [role=navigation], [class*=header], [class*=navbar]") || (rect.top >= -10 && rect.top < 180);
      if (!isHeaderItem) return;
      if (desktop) {
        target.style.setProperty("display", "none", "important");
        target.setAttribute("data-qrivora-desktop-hidden", "true");
      } else if (target.getAttribute("data-qrivora-desktop-hidden") === "true") {
        target.style.removeProperty("display");
        target.removeAttribute("data-qrivora-desktop-hidden");
      }
    });
    if (desktop) {
      const controls = document.querySelector("[data-qrivora-controls='true']");
      if (controls) {
        const box = controls.getBoundingClientRect();
        document.querySelectorAll(selector).forEach((el) => {
          if (el.closest("[data-qrivora-controls='true']") || el.hasAttribute("data-qrivora-overlap-hidden")) return;
          const rect = el.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0 || rect.width > 300 || rect.height > 80 || rect.top < -10 || rect.top > 120) return;
          if (rect.left < box.right && rect.right > box.left && rect.top < box.bottom && rect.bottom > box.top) {
            const target = el.closest("li") || el;
            target.style.setProperty("display", "none", "important");
            target.setAttribute("data-qrivora-overlap-hidden", "true");
          }
        });
      }
    } else {
      document.querySelectorAll("[data-qrivora-overlap-hidden='true']").forEach((el) => {
        el.style.removeProperty("display");
        el.removeAttribute("data-qrivora-overlap-hidden");
      });
    }
  };
  cleanHeader();
  window.addEventListener("resize", cleanHeader, { passive: true });
  const observer = new MutationObserver(cleanHeader);
  observer.observe(document.documentElement, { childList: true, subtree: true });
})();
`;
  const brandNavigationCleanup = String.raw`
(function () {
  if (window.__qrivoraBrandNavigationCleanup) return;
  window.__qrivoraBrandNavigationCleanup = true;
  const normalize = value => (value || "").replace(/\s+/g, " ").trim().toLowerCase().replace(/[.!?]+$/, "");
  const clean = () => {
    document.querySelectorAll("header, [role='banner']").forEach(region => {
      region.querySelectorAll("h1,h2,h3,h4,h5,h6,p,small,span").forEach(node => {
        if (normalize(node.textContent) === "qrivora" && !node.querySelector("img,svg")) {
          node.style.setProperty("display", "none", "important");
        }
      });
      const walker = document.createTreeWalker(region, NodeFilter.SHOW_TEXT);
      const remove = [];
      while (walker.nextNode()) {
        if (normalize(walker.currentNode.nodeValue) === "qrivora") remove.push(walker.currentNode);
      }
      remove.forEach(node => node.remove());
    });
    document.querySelectorAll("header, [role='banner'], footer, [class*=footer], [id*=footer]").forEach(region => {
      region.querySelectorAll("h1,h2,h3,h4,h5,h6,p,small,span").forEach(node => {
        if (normalize(node.textContent) === "one simple page for all your links") {
          node.style.setProperty("display", "none", "important");
        }
      });
    });
    document.querySelectorAll("footer .footer-brand-block a.brand > span:not(.brand-mark)").forEach(node => {
      if (normalize(node.textContent) === "qrivora") node.style.setProperty("display", "none", "important");
    });
  };
  clean();
  new MutationObserver(clean).observe(document.documentElement, {childList:true,subtree:true});
})();
`;
  const logoRefresh = String.raw`
(function () {
  if (window.__qrivoraLogoRefresh) return;
  window.__qrivoraLogoRefresh = true;
  const logoUrl = "/qrivora-logo.svg?v=2";
  const refreshLogo = () => {
    document.querySelectorAll("header img, nav img, [role='banner'] img").forEach((img) => {
      const hint = [img.getAttribute("alt"), img.getAttribute("title"), img.getAttribute("aria-label"), img.getAttribute("src")].join(" ").toLowerCase();
      if (!/logo|qrivora|brand/.test(hint)) return;
      if (!img.src.includes("/qrivora-logo.svg")) img.src = logoUrl;
      img.setAttribute("alt", "Qrivora");
      img.style.setProperty("object-fit", "contain");
    });
    document.querySelectorAll("link[rel~='icon'], link[rel='apple-touch-icon']").forEach((link) => { link.href = logoUrl; });
  };
  refreshLogo();
  const observer = new MutationObserver(refreshLogo);
  observer.observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener("pageshow", refreshLogo);
})();
`;
  const homepagePolishCode = homepagePolish.split("\\`").join("`");
  source = source.replace(marker, homepagePolishCode + footerCleanup + desktopHeaderCleanup + brandNavigationCleanup + standardQrRouting + sitePageRouting + socialCreatorRouting + logoRefresh + "\nReactDOM.createRoot(");

  const root = String.raw`
function QrivoraRoot() {
  const rawPath = window.location.pathname;
  const path = rawPath.replace(/\/+$/, "") || "/";
  useEffect(() => {
    const seo = path === "/create-qr"
      ? { title: "Free QR Code Generator | Qrivora", description: "Create a free QR code for a website or supported destination. Customize your design, download the code and scan-test it before sharing." }
      : path === "/upi-qr-code-generator"
        ? { title: "UPI QR Code Generator | Free Payment QR | Qrivora", description: "Create a UPI payment QR code with a UPI ID, payee name and optional amount. Download and test it with Qrivora before sharing." }
        : null;
    if (!seo) return;
    const title = seo.title;
    const description = seo.description;
    const canonicalUrl = window.location.origin + path;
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
    setMeta("property", "og:url", canonicalUrl);
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);
    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;
    let structuredData = document.getElementById("qrivora-create-qr-structured-data") as HTMLScriptElement | null;
    if (!structuredData) {
      structuredData = document.createElement("script");
      structuredData.id = "qrivora-create-qr-structured-data";
      structuredData.type = "application/ld+json";
      document.head.appendChild(structuredData);
    }
    structuredData.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: path === "/upi-qr-code-generator" ? "Qrivora UPI QR Code Generator" : "Qrivora Free QR Code Generator",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any",
      url: canonicalUrl,
      description
    });
  }, [path]);
  const legacyRoutes = {
    "/create": "/create-qr",
    "/faq": "/help",
    "/faqs": "/help",
    "/qr-generator": "/create-qr",
    "/create-qr-code": "/create-qr",
    "/social-qr-creator": "/hosted",
    "/create-social-qr": "/hosted",
    "/social-profile-creator": "/hosted",
    "/dashboard": "/account",
    "/my-social-qrs": "/account",
  };
  if (legacyRoutes[path]) {
    window.location.replace(legacyRoutes[path] + window.location.search + window.location.hash);
    return null;
  }
  if (path === "/index.html") {
    window.location.replace("/" + window.location.search + window.location.hash);
    return null;
  }
  if (window.location.hash.includes("type=recovery") || window.location.hash.includes("type=signup") || new URLSearchParams(window.location.search).has("code")) return <><AccountMenu /><AuthPage /><SiteFooter /></>;
  const profileMatch = path.match(/^\/p\/([a-z0-9-]+)$/);
  if (profileMatch) return <><AccountMenu /><HostedProfile slug={profileMatch[1]} /><SiteFooter /></>;
  const accountProfileMatch = path.match(/^\/u\/([a-z0-9_-]+)$/);
  if (accountProfileMatch) return <><AccountMenu /><PublicAccountProfile username={accountProfileMatch[1]} /><SiteFooter /></>;
  if (path === "/profile-settings") return <><AccountMenu /><AccountProfileSettings /><SiteFooter /></>;
  if (["/login", "/signup", "/forgot-password", "/reset-password"].includes(path)) return <><AccountMenu /><AuthPage /><SiteFooter /></>;
  if (path === "/business-social-qr-code") return <><AccountMenu /><InfoPage page="business" /><SiteFooter /></>;
  if (["/about", "/help", "/contact", "/privacy", "/terms", "/disclaimer", "/report", "/how-it-works", "/qr-code-guide"].includes(path)) return <><AccountMenu /><InfoPage page={path.slice(1) as "about" | "help" | "contact" | "privacy" | "terms" | "disclaimer" | "report" | "how-it-works" | "qr-code-guide"} /><SiteFooter /></>;
  if (path === "/admin") return <><AccountMenu /><AdminDashboard /><SiteFooter /></>;
  if (path === "/account") return <><AccountMenu /><AccountDashboard /><SiteFooter /></>;
  if (path === "/upi-qr-code-generator") return <><AccountMenu /><StandardQrCreator initialKind="upi" /><SiteFooter /></>;
  if (path === "/create-qr") return <><AccountMenu /><StandardQrCreator /><SiteFooter /></>;
  if (path === "/hosted") return <><AccountMenu /><HostedProfileCreator /><SiteFooter /></>;
  if (path === "/edit-profile") return <><AccountMenu /><HostedProfileEditor /><SiteFooter /></>;
  if (path === "/legacy-home") return <><App /><AccountMenu /></>;
  if (path === "/") return <QrivoraHome />;
  return <><AccountMenu /><main className="mx-auto flex min-h-[65vh] max-w-3xl flex-col items-center justify-center px-6 py-20 text-center"><p className="text-xs font-bold uppercase tracking-[.18em] text-slate-500">404 · PAGE NOT FOUND</p><h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">This page isn’t here</h1><p className="mt-3 max-w-md text-sm leading-7 text-slate-600">The link may be outdated, or the page may have moved. Use one of the links below to continue.</p><div className="mt-7 flex flex-wrap justify-center gap-3"><a href="/" className="rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white">Go to Qrivora</a><a href="/create-qr" className="rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700">Create a QR code</a></div></main><SiteFooter /></>;
}

`;
  source = source.replace(marker, root + "ReactDOM.createRoot(");
  fs.writeFileSync(path, source);
  console.log("Integrated hosted profile routes and creator/editor entry points.");
} else {
  console.log("Hosted profile routes already integrated.");
}


// Keep static trust, support and search-discovery resources available after each Pages build.
const publicDir = "qrivora/public";
fs.mkdirSync(publicDir, { recursive: true });
fs.copyFileSync("qrivora-overlay/public/qrivora-logo.svg", publicDir + "/qrivora-logo.svg");
fs.writeFileSync(
  publicDir + "/robots.txt",
  [
    "User-agent: *",
    "Allow: /",
    "Sitemap: https://qrivora.pages.dev/sitemap.xml",
    "",
  ].join("\n")
);

fs.writeFileSync(
  publicDir + "/_redirects",
  [
    "/create /create-qr 301",
    "/faq /help 301",
    "/faqs /help 301",
    "/qr-generator /create-qr 301",
    "/create-qr-code /create-qr 301",
    "/social-qr-creator /hosted 301",
    "/create-social-qr /hosted 301",
    "/social-profile-creator /hosted 301",
    "/dashboard /account 301",
    "/my-social-qrs /account 301",
    "/index.html / 301",
    "",
  ].join("\n")
);

fs.writeFileSync(
  publicDir + "/_headers",
  [
    "/*",
    "  X-Content-Type-Options: nosniff",
    "  X-Frame-Options: DENY",
    "  Referrer-Policy: strict-origin-when-cross-origin",
    "  Permissions-Policy: microphone=(), geolocation=()",
    "  Strict-Transport-Security: max-age=31536000; includeSubDomains",
    "",
    "/account",
    "  Cache-Control: no-store",
    "  X-Robots-Tag: noindex, nofollow",
    "/account/*",
    "  Cache-Control: no-store",
    "  X-Robots-Tag: noindex, nofollow",
    "/admin",
    "  Cache-Control: no-store",
    "  X-Robots-Tag: noindex, nofollow",
    "/hosted",
    "  Cache-Control: no-store",
    "  X-Robots-Tag: noindex, nofollow",
    "/edit-profile",
    "  Cache-Control: no-store",
    "  X-Robots-Tag: noindex, nofollow",
    "/profile-settings",
    "  Cache-Control: no-store",
    "  X-Robots-Tag: noindex, nofollow",
    "/login",
    "  Cache-Control: no-store",
    "  X-Robots-Tag: noindex, nofollow",
    "/signup",
    "  Cache-Control: no-store",
    "  X-Robots-Tag: noindex, nofollow",
    "/forgot-password",
    "  Cache-Control: no-store",
    "  X-Robots-Tag: noindex, nofollow",
    "/reset-password",
    "  Cache-Control: no-store",
    "  X-Robots-Tag: noindex, nofollow",
    "",
  ].join("\n")
);

const publicSeoUrls = [
  "/",
  "/create-qr",
  "/upi-qr-code-generator",
  "/business-social-qr-code",
  "/how-it-works",
  "/qr-code-guide",
  "/about",
  "/help",
  "/contact",
  "/privacy",
  "/terms",
  "/disclaimer",
  "/report",
];
fs.writeFileSync(
  publicDir + "/sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  publicSeoUrls.map((route) => '  <url><loc>https://qrivora.pages.dev' + route + '</loc></url>').join('\n') +
  '\n</urlset>\n'
);

const htmlPath = "qrivora/index.html";
if (fs.existsSync(htmlPath)) {
  let html = fs.readFileSync(htmlPath, "utf8");
  html = html.replace(/<title>[\s\S]*?<\/title>/i, "<title>Qrivora — One QR. Every destination.</title>");
  const fontLinks = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet">';
  if (!html.includes("family=Plus+Jakarta+Sans")) html = html.replace("</head>", "    " + fontLinks + "\n</head>");
  const headTags = [
    '<meta name="description" content="Create free QR codes for links, contact details, Wi-Fi and UPI, or bring all your social links together with a shareable Social QR profile.">',
    '<meta name="theme-color" content="#050505">',
    '<meta property="og:title" content="Qrivora — One QR. Every destination.">',
    '<meta property="og:description" content="Create a QR code for the things you share every day, or bring all your socials together on one page.">',
    '<meta property="og:type" content="website">',
    '<meta property="og:url" content="https://qrivora.pages.dev/">',
    '<meta property="og:site_name" content="Qrivora">',
    '<link rel="icon" type="image/svg+xml" href="/qrivora-logo.svg">',
    '<meta property="og:image" content="https://qrivora.pages.dev/qrivora-logo.svg">',
    '<meta name="twitter:card" content="summary">',
    '<link rel="canonical" href="https://qrivora.pages.dev/">',
  ];
  for (const tag of headTags) {
    const attr = tag.match(/\b(name|property|rel)="([^"]+)"/);
    if (!attr) continue;
    const key = attr[1] + '="' + attr[2] + '"';
    if (!html.includes(key)) html = html.replace(/<\/head>/i, "    " + tag + "\n</head>");
  }
  fs.writeFileSync(htmlPath, html);
}