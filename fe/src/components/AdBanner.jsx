import { useEffect, useRef } from "react";

export default function AdBanner({ zoneId, className, desktopOnly = false }) {
  const adRef = useRef(null);

  useEffect(() => {
    const container = adRef.current;
    if (!container) return;

    const desktopMedia = desktopOnly
      ? window.matchMedia("(min-width: 768px)")
      : null;
    const renderAd = () => {
      container.replaceChildren();
      if (desktopMedia && !desktopMedia.matches) return;

      const providerScript = document.createElement("script");
      providerScript.async = true;
      providerScript.type = "application/javascript";
      providerScript.src = "https://a.magsrv.com/ad-provider.js";

      const ad = document.createElement("ins");
      ad.className = "eas6a97888e2";
      ad.dataset.zoneid = zoneId;

      const serveScript = document.createElement("script");
      serveScript.textContent =
        '(AdProvider = window.AdProvider || []).push({"serve": {}});';

      container.append(providerScript, ad, serveScript);
    };

    renderAd();
    desktopMedia?.addEventListener("change", renderAd);

    return () => {
      desktopMedia?.removeEventListener("change", renderAd);
      container.replaceChildren();
    };
  }, [desktopOnly, zoneId]);

  return <div ref={adRef} className={className} />;
}
