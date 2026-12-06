import { useEffect, useRef, useState } from "react";

export type AdsterraBannerFormat =
  | "160x300"
  | "468x60"
  | "160x600"
  | "300x250"
  | "320x50"
  | "728x90"
  | "native";

const bannerConfig: Record<Exclude<AdsterraBannerFormat, "native">, { key: string; src: string; width: number; height: number }> = {
  "160x300": { key: "fe3178d47443b90a9b237f9a5ce85682", src: "https://bicea.org/22/fe3178d47443b90a9b237f9a5ce85682", width: 160, height: 300 },
  "468x60": { key: "7ba812c43787bf008be3292426ff27e0", src: "https://bicea.org/22/7ba812c43787bf008be3292426ff27e0", width: 468, height: 60 },
  "160x600": { key: "a2788f60d508b1ab1b8b5cd03442cb03", src: "https://bicea.org/22/a2788f60d508b1ab1b8b5cd03442cb03", width: 160, height: 600 },
  "300x250": { key: "b593d84e1de3fddafff0051304c8f85f", src: "https://bicea.org/22/b593d84e1de3fddafff0051304c8f85f", width: 300, height: 250 },
  "320x50": { key: "a37772cc790ccc1ea18eed62a57eee1e", src: "https://bicea.org/22/a37772cc790ccc1ea18eed62a57eee1e", width: 320, height: 50 },
  "728x90": { key: "bcda76df9ae9d523a929633a21a91316", src: "https://bicea.org/22/bcda76df9ae9d523a929633a21a91316", width: 728, height: 90 },
};

const NATIVE_SCRIPT = "https://bicea.org/21/d86bb80b929746bc5858738d13d37803";
const NATIVE_CONTAINER = "container-d86bb80b929746bc5858738d13d37803";
const POPUNDER_SCRIPT = "https://afders.org/1/fcad74f13702f505e0993e35f09e9113";
const SOCIAL_BAR_SCRIPT = "https://bicea.org/14/16e277b490f529062ffeaf2966a58bba";
export const SMARTLINK_URL = "https://arwf.org/4/d490d9c705295c98fd22ee80d833db17";

export function PublicAdScripts() {
  useEffect(() => {
    const popunder = document.createElement("script");
    popunder.dataset.cfasync = "false";
    popunder.dataset.qrrekhaAd = "popunder";
    popunder.src = POPUNDER_SCRIPT;
    document.head.appendChild(popunder);

    const socialBar = document.createElement("script");
    socialBar.dataset.cfasync = "false";
    socialBar.dataset.qrrekhaAd = "social-bar";
    socialBar.src = SOCIAL_BAR_SCRIPT;
    document.body.appendChild(socialBar);

    return () => {
      popunder.remove();
      socialBar.remove();
    };
  }, []);

  return null;
}

export function AdsterraBanner({ format }: { format: AdsterraBannerFormat }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches
  );
  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  const activeFormat = (format === "728x90" || format === "468x60") && isMobile ? "320x50" : format;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    if (activeFormat === "native") {
      const script = document.createElement("script");
      script.async = true;
      script.setAttribute("fetchpriority", "high");
      script.dataset.cfasync = "false";
      script.src = NATIVE_SCRIPT;

      const container = document.createElement("div");
      container.id = NATIVE_CONTAINER;

      host.replaceChildren(script, container);
      return () => host.replaceChildren();
    }

    const config = bannerConfig[activeFormat];
    const adWindow = window as Window & { atOptions?: Record<string, unknown> };
    adWindow.atOptions = {
      key: config.key,
      format: "iframe",
      height: config.height,
      width: config.width,
      params: {},
    };

    const loader = document.createElement("script");
    loader.async = false;
    loader.dataset.cfasync = "false";
    loader.src = config.src;

    host.replaceChildren(loader);
    return () => {
      loader.remove();
      host.replaceChildren();
      if (adWindow.atOptions?.key === config.key) delete adWindow.atOptions;
    };
  }, [activeFormat]);

  const sizeClass = activeFormat === "native"
    ? "w-full"
    : activeFormat === "160x300" || activeFormat === "160x600"
      ? "w-[160px] max-w-full"
      : activeFormat === "300x250"
        ? "w-[300px] max-w-full"
        : activeFormat === "320x50"
          ? "w-[320px] max-w-full"
          : activeFormat === "468x60"
            ? "w-[468px] max-w-full"
            : "w-full max-w-[728px]";

  return (
    <aside aria-label="Advertisement" className="qrrekha-ad-slot mx-auto flex w-full flex-col items-center gap-2 overflow-hidden">
      <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-slate-400">Advertisement</span>
      <div ref={hostRef} className={sizeClass + " flex min-h-0 items-center justify-center overflow-hidden"} />
    </aside>
  );
}

export function AdsterraSmartlink() {
  return (
    <div className="flex flex-col items-center gap-1 border-t border-slate-200 pt-4 text-center">
      <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-slate-400">Advertisement</span>
      <a
        href={SMARTLINK_URL}
        target="_blank"
        rel="nofollow sponsored noopener noreferrer"
        className="text-xs font-medium text-slate-500 underline underline-offset-4 hover:text-slate-900"
      >
        Sponsored link
      </a>
    </div>
  );
}
