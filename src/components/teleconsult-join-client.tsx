"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Mic, MicOff, Video, VideoOff } from "lucide-react";
import { Button, Panel } from "./ui";

export function TeleconsultJoinClient({ room }: { room: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [joined, setJoined] = useState(false);
  const [hasStream, setHasStream] = useState(false);
  const [camOn, setCamOn] = useState(true);
  const [micOn, setMicOn] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  async function join() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      streamRef.current = stream;
      setHasStream(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => undefined);
      }
      setJoined(true);
    } catch {
      setJoined(true);
      setHasStream(false);
      setError("Caméra refusée — vous êtes tout de même dans la salle (mode démo).");
    }
  }

  function leave() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setHasStream(false);
    if (videoRef.current) videoRef.current.srcObject = null;
    setJoined(false);
  }

  return (
    <Panel className="w-full max-w-lg">
      <p className="text-center text-sm font-semibold uppercase tracking-wide text-[var(--brand)]">
        Téléconsultation Kinéopolos
      </p>
      <h1 className="mt-2 text-center font-[family-name:var(--font-display)] text-3xl">
        Salle patient
      </h1>
      <p className="mt-2 text-center text-sm text-[var(--muted)]">
        Salle : <strong>{room || "non spécifiée"}</strong>
      </p>

      <div className="relative mt-6 aspect-video overflow-hidden rounded-2xl bg-[linear-gradient(145deg,#053c3e,#085456)]">
        <video
          ref={videoRef}
          muted
          playsInline
          className={`absolute inset-0 h-full w-full object-cover ${
            joined && hasStream && camOn ? "opacity-100" : "opacity-0"
          }`}
        />
        {!(joined && hasStream && camOn) ? (
          <div className="relative flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-white">
            <p className="text-lg font-semibold">
              {joined ? "Connecté à la salle" : "En attente"}
            </p>
            <p className="text-sm text-white/75">
              {joined
                ? "Votre kiné a démarré la séance."
                : "Autorisez caméra et micro pour rejoindre."}
            </p>
          </div>
        ) : null}
      </div>

      {error ? (
        <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">{error}</p>
      ) : null}

      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {!joined ? (
          <Button type="button" onClick={() => void join()} disabled={!room}>
            Rejoindre la salle
          </Button>
        ) : (
          <>
            <Button
              type="button"
              variant="secondary"
              disabled={!hasStream}
              onClick={() => {
                const track = streamRef.current?.getVideoTracks()[0];
                if (!track) return;
                track.enabled = !track.enabled;
                setCamOn(track.enabled);
              }}
            >
              {camOn ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
              Caméra
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={!hasStream}
              onClick={() => {
                const track = streamRef.current?.getAudioTracks()[0];
                if (!track) return;
                track.enabled = !track.enabled;
                setMicOn(track.enabled);
              }}
            >
              {micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
              Micro
            </Button>
            <Button type="button" variant="danger" onClick={leave}>
              Quitter
            </Button>
          </>
        )}
      </div>

      <div className="mt-5 text-center">
        <Link href="/patient/login" className="text-sm font-semibold text-[var(--brand)] hover:underline">
          Accéder aussi à mon espace patient →
        </Link>
      </div>
    </Panel>
  );
}
