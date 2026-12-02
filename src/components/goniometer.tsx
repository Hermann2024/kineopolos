"use client";

import { useEffect, useState } from "react";
import { Button } from "./ui";

/** Goniomètre smartphone via DeviceOrientation (inclinomètre clinique) */
export function Goniometer() {
  const [beta, setBeta] = useState(0);
  const [zero, setZero] = useState(0);
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(true);
  const [saved, setSaved] = useState<number[]>([]);

  useEffect(() => {
    if (typeof window === "undefined" || !("DeviceOrientationEvent" in window)) {
      setSupported(false);
    }
  }, []);

  useEffect(() => {
    if (!listening) return;
    const handler = (e: DeviceOrientationEvent) => {
      if (e.beta != null) setBeta(e.beta);
    };
    window.addEventListener("deviceorientation", handler);
    return () => window.removeEventListener("deviceorientation", handler);
  }, [listening]);

  const angle = Math.round((((beta - zero) % 360) + 360) % 360);
  const display = angle > 180 ? angle - 360 : angle;

  async function start() {
    const DOE = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<PermissionState>;
    };
    if (typeof DOE.requestPermission === "function") {
      const state = await DOE.requestPermission();
      if (state !== "granted") {
        setSupported(false);
        return;
      }
    }
    setListening(true);
  }

  return (
    <div className="space-y-5">
      <div className="relative mx-auto flex h-56 w-56 items-center justify-center rounded-full border-4 border-[var(--brand)] bg-white shadow-inner">
        <div
          className="absolute h-1 w-[42%] origin-left rounded bg-[var(--accent)] transition-transform"
          style={{
            left: "50%",
            top: "50%",
            transform: `rotate(${display}deg)`,
          }}
        />
        <div className="z-10 rounded-full bg-[var(--ink)] px-3 py-1 text-lg font-bold text-white">
          {display}°
        </div>
      </div>

      <p className="text-center text-sm text-[var(--muted)]">
        Alignez le téléphone sur le segment proximal, zérotez, puis mesurez l’amplitude.
      </p>

      {!supported ? (
        <p className="text-sm text-amber-700">
          Capteur d’orientation non disponible sur cet appareil / navigateur.
          Utilisez un smartphone (Safari iOS / Chrome Android).
        </p>
      ) : null}

      <div className="flex flex-wrap justify-center gap-2">
        {!listening ? (
          <Button type="button" onClick={start}>
            Activer le capteur
          </Button>
        ) : (
          <>
            <Button type="button" variant="secondary" onClick={() => setZero(beta)}>
              Zéro / référence
            </Button>
            <Button
              type="button"
              onClick={() => setSaved((s) => [display, ...s].slice(0, 8))}
            >
              Sauver mesure
            </Button>
          </>
        )}
      </div>

      {saved.length ? (
        <div className="rounded-xl border border-[var(--line)] bg-white p-4">
          <p className="mb-2 text-sm font-semibold">Mesures ROM</p>
          <div className="flex flex-wrap gap-2">
            {saved.map((a, i) => (
              <span
                key={`${a}-${i}`}
                className="rounded-lg bg-[var(--brand-soft)] px-3 py-1 text-sm font-semibold text-[var(--brand-dark)]"
              >
                {a}°
              </span>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
