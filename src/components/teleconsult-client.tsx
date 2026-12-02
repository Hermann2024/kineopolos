"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Copy, Mic, MicOff, PhoneOff, Video, VideoOff } from "lucide-react";
import { Button, Field, Select } from "./ui";

export function TeleconsultClient({
  roomId,
  practitionerName,
  patients,
}: {
  roomId: string;
  practitionerName: string;
  patients: { id: string; label: string; email: string | null }[];
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [patientId, setPatientId] = useState(patients[0]?.id || "");
  const [live, setLive] = useState(false);
  const [hasStream, setHasStream] = useState(false);
  const [camOn, setCamOn] = useState(true);
  const [micOn, setMicOn] = useState(true);
  const [joinUrl, setJoinUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const patient = patients.find((p) => p.id === patientId);

  useEffect(() => {
    setJoinUrl(
      `${window.location.origin}/teleconsultation/join?room=${encodeURIComponent(roomId)}`,
    );
  }, [roomId]);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, []);

  async function start() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: true,
      });
      streamRef.current = stream;
      setHasStream(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => undefined);
      }
      setCamOn(true);
      setMicOn(true);
      setLive(true);
    } catch {
      setHasStream(false);
      setLive(true);
      setError(
        "Caméra/micro non disponibles — salle démarrée en mode démo (lien patient OK).",
      );
    }
  }

  function stop() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setHasStream(false);
    if (videoRef.current) videoRef.current.srcObject = null;
    setLive(false);
    setError(null);
  }

  function toggleCam() {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track) return;
    track.enabled = !track.enabled;
    setCamOn(track.enabled);
  }

  function toggleMic() {
    const track = streamRef.current?.getAudioTracks()[0];
    if (!track) return;
    track.enabled = !track.enabled;
    setMicOn(track.enabled);
  }

  async function copyLink() {
    if (!joinUrl) return;
    try {
      await navigator.clipboard.writeText(joinUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Impossible de copier — sélectionnez le lien manuellement.");
    }
  }

  return (
    <div className="space-y-4">
      <div className="relative aspect-video overflow-hidden rounded-2xl bg-[linear-gradient(145deg,#053c3e_0%,#085456_55%,#0f3f3c_100%)]">
        <video
          ref={videoRef}
          muted
          playsInline
          className={`absolute inset-0 h-full w-full object-cover transition-opacity ${
            live && hasStream && camOn ? "opacity-100" : "opacity-0"
          }`}
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, rgba(255,255,255,0.2) 0, transparent 40%), radial-gradient(circle at 80% 60%, rgba(201,146,46,0.28) 0, transparent 35%)",
          }}
        />
        {!(live && hasStream && camOn) ? (
          <div className="relative flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-white">
            {live ? (
              <>
                <div className="h-3 w-3 animate-pulse rounded-full bg-rose-400" />
                <p className="text-lg font-semibold">En direct — {practitionerName}</p>
                <p className="text-sm text-white/75">
                  Patient : {patient?.label || "—"} · salle {roomId}
                </p>
              </>
            ) : (
              <>
                <Video className="h-8 w-8 text-white/70" />
                <p className="text-lg font-semibold">Salle en attente</p>
                <p className="max-w-md text-sm text-white/75">
                  Démarrez la téléconsultation (caméra locale), puis envoyez le lien au patient.
                </p>
              </>
            )}
          </div>
        ) : (
          <div className="absolute bottom-4 left-4 rounded-lg bg-black/45 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
            ● LIVE · {practitionerName}
            {patient ? ` · ${patient.label}` : ""}
          </div>
        )}
      </div>

      {patients.length > 0 ? (
        <Field label="Patient">
          <Select value={patientId} onChange={(e) => setPatientId(e.target.value)}>
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </Select>
        </Field>
      ) : (
        <p className="text-sm text-[var(--muted)]">Aucun patient — créez un dossier d’abord.</p>
      )}

      <div className="flex flex-wrap gap-2">
        {!live ? (
          <Button
            type="button"
            disabled={pending}
            onClick={() => startTransition(() => void start())}
          >
            Démarrer
          </Button>
        ) : (
          <>
            <Button type="button" variant="secondary" onClick={toggleCam} disabled={!hasStream}>
              {camOn ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
              Caméra
            </Button>
            <Button type="button" variant="secondary" onClick={toggleMic} disabled={!hasStream}>
              {micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
              Micro
            </Button>
            <Button type="button" variant="danger" onClick={stop}>
              <PhoneOff className="h-4 w-4" />
              Terminer
            </Button>
          </>
        )}
        <Button type="button" variant="ghost" onClick={() => void copyLink()} disabled={!joinUrl}>
          <Copy className="h-4 w-4" />
          {copied ? "Lien copié" : "Copier le lien patient"}
        </Button>
      </div>

      {error ? (
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">{error}</p>
      ) : null}

      <div className="rounded-xl border border-[var(--line)] bg-[var(--mist)] p-3 text-xs break-all">
        Lien patient : {joinUrl || "Chargement…"}
        {patient?.email ? (
          <p className="mt-2 text-[var(--muted)]">Email patient : {patient.email}</p>
        ) : null}
      </div>
    </div>
  );
}
