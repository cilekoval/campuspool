"use client";

import { useEffect, useState } from "react";

export default function InstallButton() {
  const [promptEvent, setPromptEvent] = useState<any>(null);
  const [isIos, setIsIos] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(display-mode: standalone)").matches) {
      setInstalled(true);
    }
    setIsIos(/iphone|ipad|ipod/i.test(navigator.userAgent));
    const handler = (e: Event) => {
      e.preventDefault();
      setPromptEvent(e);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  if (installed) return null;

  if (promptEvent) {
    return (
      <button
        className="btn btn-gold btn-block"
        onClick={async () => {
          promptEvent.prompt();
          await promptEvent.userChoice;
          setPromptEvent(null);
        }}
      >
        Install CampusPool app
      </button>
    );
  }

  if (isIos) {
    return (
      <p className="muted" style={{ textAlign: "center" }}>
        Install: tap Share, then "Add to Home Screen"
      </p>
    );
  }

  return null;
}