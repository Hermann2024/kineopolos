"use client";

import { useMemo, useState } from "react";
import { Button } from "./ui";
import { cn } from "@/lib/utils";

type Marker = { x: number; y: number; label: string; intensity: number; side?: string };

const ZONES = [
  "Douleur",
  "Raideur",
  "Paresthésie",
  "Faiblesse",
  "Trigger point",
  "Œdème",
];

function BodyCanvas({
  side,
  markers,
  onAdd,
  onRemove,
  heightClass = "h-[460px]",
}: {
  side: "front" | "back";
  markers: Marker[];
  onAdd?: (x: number, y: number) => void;
  onRemove?: (index: number) => void;
  heightClass?: string;
}) {
  const visible = markers.filter((m) => (m.side || "front") === side);
  const src = side === "front" ? "/body-front.svg" : "/body-back.svg";

  return (
    <div
      className={cn(
        "relative mx-auto w-[200px] cursor-crosshair select-none overflow-hidden rounded-2xl border border-[var(--line)] bg-[#f7fbf9]",
        heightClass,
        !onAdd && "cursor-default",
      )}
      onClick={
        onAdd
          ? (e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = ((e.clientX - rect.left) / rect.width) * 100;
              const y = ((e.clientY - rect.top) / rect.height) * 100;
              onAdd(x, y);
            }
          : undefined
      }
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={side === "front" ? "Schéma corporel face" : "Schéma corporel dos"}
        className="pointer-events-none absolute inset-0 h-full w-full object-contain p-1"
        draggable={false}
      />
      {visible.map((m) => {
        const globalIndex = markers.indexOf(m);
        const size = 11 + m.intensity;
        return (
          <button
            key={`${m.side}-${m.x}-${m.y}-${globalIndex}`}
            type="button"
            className="absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-md"
            style={{
              left: `${m.x}%`,
              top: `${m.y}%`,
              width: size,
              height: size,
              backgroundColor: `rgba(225, 29, 72, ${0.4 + m.intensity / 16})`,
            }}
            title={`${m.label} · EVA ${m.intensity}`}
            onClick={(e) => {
              e.stopPropagation();
              onRemove?.(globalIndex);
            }}
          />
        );
      })}
    </div>
  );
}

export function BodyChartEditor({
  name = "markers",
  initial = "[]",
}: {
  name?: string;
  initial?: string;
}) {
  const [side, setSide] = useState<"front" | "back">("front");
  const [markers, setMarkers] = useState<Marker[]>(() => {
    try {
      return JSON.parse(initial) as Marker[];
    } catch {
      return [];
    }
  });
  const [label, setLabel] = useState("Douleur");
  const [intensity, setIntensity] = useState(5);

  const serialized = useMemo(() => JSON.stringify(markers), [markers]);

  return (
    <div className="space-y-3">
      <input type="hidden" name={name} value={serialized} />
      <input type="hidden" name="side" value={side} />

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex rounded-xl border border-[var(--line)] bg-[var(--mist)]/50 p-1">
          <button
            type="button"
            className={cn(
              "rounded-lg px-3 py-1.5 text-sm font-semibold",
              side === "front" ? "bg-white shadow-sm" : "text-[var(--muted)]",
            )}
            onClick={() => setSide("front")}
          >
            Face
          </button>
          <button
            type="button"
            className={cn(
              "rounded-lg px-3 py-1.5 text-sm font-semibold",
              side === "back" ? "bg-white shadow-sm" : "text-[var(--muted)]",
            )}
            onClick={() => setSide("back")}
          >
            Dos
          </button>
        </div>
        <select
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          className="rounded-lg border border-[var(--line)] px-3 py-2 text-sm"
        >
          {ZONES.map((z) => (
            <option key={z} value={z}>
              {z}
            </option>
          ))}
        </select>
        <input
          type="range"
          min={1}
          max={10}
          value={intensity}
          onChange={(e) => setIntensity(Number(e.target.value))}
        />
        <span className="text-sm font-medium text-[var(--muted)]">EVA {intensity}</span>
        <Button type="button" variant="secondary" onClick={() => setMarkers([])}>
          Effacer
        </Button>
      </div>

      <BodyCanvas
        side={side}
        markers={markers}
        onAdd={(x, y) =>
          setMarkers((prev) => [...prev, { x, y, label, intensity, side }])
        }
        onRemove={(index) =>
          setMarkers((prev) => prev.filter((_, i) => i !== index))
        }
      />

      {markers.length > 0 ? (
        <ul className="space-y-1 text-xs text-[var(--muted)]">
          {markers.map((m, i) => (
            <li key={i}>
              • {m.side === "back" ? "Dos" : "Face"} — {m.label} EVA {m.intensity}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-[var(--muted)]">
          Cliquez sur la zone anatomique pour marquer (épaule, genou, lombaires…). Recliquez un
          point pour retirer.
        </p>
      )}
    </div>
  );
}

export function BodyChartView({ markersJson }: { markersJson: string }) {
  let markers: Marker[] = [];
  try {
    markers = JSON.parse(markersJson) as Marker[];
  } catch {
    markers = [];
  }

  const hasBack = markers.some((m) => m.side === "back");
  const [side, setSide] = useState<"front" | "back">(
    hasBack && !markers.some((m) => (m.side || "front") === "front") ? "back" : "front",
  );

  return (
    <div className="space-y-2">
      {hasBack ? (
        <div className="flex gap-1">
          <button
            type="button"
            className={cn(
              "rounded-md px-2 py-0.5 text-[10px] font-semibold",
              side === "front" ? "bg-[var(--brand)] text-white" : "bg-[var(--mist)]",
            )}
            onClick={() => setSide("front")}
          >
            Face
          </button>
          <button
            type="button"
            className={cn(
              "rounded-md px-2 py-0.5 text-[10px] font-semibold",
              side === "back" ? "bg-[var(--brand)] text-white" : "bg-[var(--mist)]",
            )}
            onClick={() => setSide("back")}
          >
            Dos
          </button>
        </div>
      ) : null}
      <BodyCanvas side={side} markers={markers} heightClass="h-72" />
    </div>
  );
}
