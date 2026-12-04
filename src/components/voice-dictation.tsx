"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, MicOff } from "lucide-react";
import { Button } from "./ui";

type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
};

export function VoiceDictation({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState<boolean | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    const SpeechRecognition =
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSupported(false);
      return;
    }
    setSupported(true);
    const recognition = new SpeechRecognition() as SpeechRecognitionLike;
    recognition.lang = "fr-FR";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      try {
        const chunks: string[] = [];
        for (let i = 0; i < event.results.length; i++) {
          const alt = event.results[i]?.[0];
          if (alt?.transcript) chunks.push(alt.transcript);
        }
        if (chunks.length) onChange(chunks.join(" ").trim());
      } catch {
        setListening(false);
      }
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
  }, [onChange]);

  if (supported === null) {
    return <div className="h-10" aria-hidden />;
  }

  if (!supported) {
    return (
      <p className="text-xs text-[var(--muted)]">
        Dictée vocale non supportée sur ce navigateur (utilisez Chrome / Edge).
      </p>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        variant={listening ? "danger" : "secondary"}
        onClick={() => {
          const rec = recognitionRef.current;
          if (!rec) return;
          if (listening) {
            rec.stop();
            setListening(false);
          } else {
            rec.start();
            setListening(true);
          }
        }}
      >
        {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
        {listening ? "Stop dictée" : "Dicter"}
      </Button>
      {value ? (
        <span className="text-xs text-[var(--muted)]">{value.slice(0, 80)}…</span>
      ) : null}
    </div>
  );
}
