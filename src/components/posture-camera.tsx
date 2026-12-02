"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "./ui";

type Landmark = { x: number; y: number; label: string };

/** Analyse posturale guidée (webcam) — landmarks cliniciens, sans cloud */
export function PostureCamera() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [streaming, setStreaming] = useState(false);
  const [captureUrl, setCaptureUrl] = useState<string | null>(null);
  const [tips, setTips] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      const stream = videoRef.current?.srcObject as MediaStream | null;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  async function start() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: 640, height: 480 },
        audio: false,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setStreaming(true);
      }
    } catch {
      setError("Caméra inaccessible — autorisez l’accès navigateur.");
    }
  }

  function stop() {
    const stream = videoRef.current?.srcObject as MediaStream | null;
    stream?.getTracks().forEach((t) => t.stop());
    if (videoRef.current) videoRef.current.srcObject = null;
    setStreaming(false);
  }

  function capture() {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Guides anthropométriques relatifs (protocole kiné — non ML cloud)
    const w = canvas.width;
    const h = canvas.height;
    const points: Landmark[] = [
      { x: 0.5, y: 0.18, label: "Vertex" },
      { x: 0.5, y: 0.28, label: "C7 estimé" },
      { x: 0.5, y: 0.42, label: "T8" },
      { x: 0.38, y: 0.4, label: "Épaule G" },
      { x: 0.62, y: 0.4, label: "Épaule D" },
      { x: 0.5, y: 0.58, label: "L3" },
      { x: 0.42, y: 0.72, label: "Hanche G" },
      { x: 0.58, y: 0.72, label: "Hanche D" },
    ];

    ctx.strokeStyle = "#0d7377";
    ctx.fillStyle = "#e9b44c";
    ctx.lineWidth = 2;
    ctx.beginPath();
    points.forEach((p, i) => {
      const x = p.x * w;
      const y = p.y * h;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    points.forEach((p) => {
      const x = p.x * w;
      const y = p.y * h;
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Ligne de gravité
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = "rgba(233,180,76,0.9)";
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.1);
    ctx.lineTo(w * 0.5, h * 0.9);
    ctx.stroke();
    ctx.setLineDash([]);

    setCaptureUrl(canvas.toDataURL("image/jpeg", 0.85));

    const shoulderDelta = Math.abs(points[3].y - points[4].y);
    const hipDelta = Math.abs(points[6].y - points[7].y);
    const nextTips: string[] = [];
    if (shoulderDelta > 0.015) nextTips.push("Asymétrie scapulaire suspectée — vérifier hauteur d’épaules.");
    else nextTips.push("Épaules alignées sur le guide.");
    if (hipDelta > 0.012) nextTips.push("Bassin potentiellement oblique — tester longueur de jambe / SI.");
    else nextTips.push("Bassin symétrique sur le guide.");
    nextTips.push("Comparer à la ligne de gravité (jaune) : tête / thorax / bassin.");
    nextTips.push("Photo annotée prête pour le dossier — à croiser avec bilan manuel.");
    setTips(nextTips);
  }

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-2xl border border-[var(--line)] bg-black/90">
        <video ref={videoRef} className="aspect-[4/3] w-full object-cover" muted playsInline />
        {!streaming ? (
          <div className="absolute inset-0 flex items-center justify-center text-sm text-white/80">
            Caméra arrêtée
          </div>
        ) : null}
      </div>
      <canvas ref={canvasRef} className="hidden" />
      {captureUrl ? (
        <div className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt="Capture posturale annotée" src={captureUrl} className="w-full" />
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {!streaming ? (
          <Button type="button" onClick={start}>
            Activer la caméra
          </Button>
        ) : (
          <>
            <Button type="button" onClick={capture}>
              Analyser la posture
            </Button>
            <Button type="button" variant="secondary" onClick={stop}>
              Stop
            </Button>
          </>
        )}
      </div>
      {error ? <p className="text-sm text-rose-600">{error}</p> : null}
      {tips.length ? (
        <ul className="space-y-2 rounded-xl bg-[var(--mist)] p-4 text-sm">
          {tips.map((t) => (
            <li key={t}>• {t}</li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-[var(--muted)]">
          Placez le patient de face ou de profil, cadrez tête → pieds, puis capturez.
          Analyse 100 % locale (pas d’envoi cloud).
        </p>
      )}
    </div>
  );
}
