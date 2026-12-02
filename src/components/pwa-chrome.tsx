"use client";

import { useEffect, useState } from "react";
import { Download, WifiOff } from "lucide-react";
import { Button } from "./ui";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export function PwaChrome() {
  const [offline, setOffline] = useState(false);
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const sync = () => setOffline(!navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);

    const onBip = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onBip);

    if (window.matchMedia("(display-mode: standalone)").matches) {
      setInstalled(true);
    }

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }

    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
      window.removeEventListener("beforeinstallprompt", onBip);
    };
  }, []);

  async function install() {
    if (!deferred) return;
    await deferred.prompt();
    const choice = await deferred.userChoice;
    if (choice.outcome === "accepted") setInstalled(true);
    setDeferred(null);
  }

  return (
    <>
      {offline ? (
        <div className="fixed inset-x-0 top-0 z-50 flex items-center justify-center gap-2 bg-amber-600 px-3 py-2 text-sm font-medium text-white">
          <WifiOff className="h-4 w-4" />
          Mode hors-ligne — agenda & notes locales disponibles
        </div>
      ) : null}
      {!installed && deferred ? (
        <div className="fixed bottom-4 right-4 z-40 max-w-xs rounded-2xl border border-[var(--line)] bg-white p-4 shadow-xl">
          <p className="text-sm font-semibold">Installer Kinéopolos</p>
          <p className="mt-1 text-xs text-[var(--muted)]">
            App cabinet (PWA) — accès rapide, écran d’accueil, mode offline.
          </p>
          <Button type="button" className="mt-3 w-full" onClick={install}>
            <Download className="h-4 w-4" />
            Installer
          </Button>
        </div>
      ) : null}
    </>
  );
}
