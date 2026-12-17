import { useEffect, useRef } from "react";

export default function AdBanner({
  zoneId,
  className,
  adClassName = "eas6a97888e2",
  desktopOnly = false,
  mobileOnly = false,
  desktopMinWidth = 768,
}) {
  const adRef = useRef(null);

  useEffect(() => {
    const container = adRef.current;
    if (!container) return;

    const visibilityMedia = desktopOnly || mobileOnly
      ? window.matchMedia(
          desktopOnly
            ? `(min-width: ${desktopMinWidth}px)`
            : `(max-width: ${desktopMinWidth - 1}px)`,
        )
      : null;
    const renderAd = () => {
      container.replaceChildren();
      if (visibilityMedia && !visibilityMedia.matches) return;

      const providerScript = document.createElement("script");
      providerScript.async = true;
      providerScript.type = "application/javascript";
      providerScript.src = "https://a.magsrv.com/ad-provider.js";

      const ad = document.createElement("ins");
      ad.className = adClassName;
      ad.dataset.zoneid = zoneId;

      const serveScript = document.createElement("script");
      serveScript.textContent =
        '(AdProvider = window.AdProvider || []).push({"serve": {}});';

      container.append(providerScript, ad, serveScript);
    };

    renderAd();
    visibilityMedia?.addEventListener("change", renderAd);

    return () => {
      visibilityMedia?.removeEventListener("change", renderAd);
      container.replaceChildren();
    };
  }, [adClassName, desktopMinWidth, desktopOnly, mobileOnly, zoneId]);

  return <div ref={adRef} className={className} />;
}
