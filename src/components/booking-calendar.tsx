"use client";

import { useEffect, useMemo, useState } from "react";
import {
  addDays,
  format,
  isBefore,
  isSameDay,
  parseISO,
  startOfDay,
  startOfWeek,
} from "date-fns";
import { fr } from "date-fns/locale";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const SLOTS = [
  "08:00",
  "08:30",
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
  "17:30",
];

export function BookingCalendar({
  busySlots,
  initialDate,
}: {
  /** ISO datetimes already taken */
  busySlots: string[];
  /** Date locale serveur yyyy-MM-dd pour éviter mismatch SSR */
  initialDate?: string;
}) {
  const [ready, setReady] = useState(false);
  const [weekAnchor, setWeekAnchor] = useState<Date | null>(null);
  const [date, setDate] = useState(initialDate || "");
  const [time, setTime] = useState("09:00");

  useEffect(() => {
    const today = startOfDay(
      initialDate && /^\d{4}-\d{2}-\d{2}$/.test(initialDate)
        ? parseISO(`${initialDate}T12:00:00`)
        : new Date(),
    );
    setWeekAnchor(startOfWeek(today, { weekStartsOn: 1 }));
    setDate((prev) => prev || format(today, "yyyy-MM-dd"));
    setReady(true);
  }, [initialDate]);

  const today = useMemo(() => {
    if (initialDate && /^\d{4}-\d{2}-\d{2}$/.test(initialDate)) {
      return startOfDay(parseISO(`${initialDate}T12:00:00`));
    }
    return startOfDay(new Date());
  }, [initialDate]);

  const days = useMemo(() => {
    if (!weekAnchor) return [];
    return Array.from({ length: 7 }, (_, i) => addDays(weekAnchor, i));
  }, [weekAnchor]);

  const busySet = useMemo(() => {
    const set = new Set<string>();
    for (const iso of busySlots) {
      const d = new Date(iso);
      set.add(`${format(d, "yyyy-MM-dd")}|${format(d, "HH:mm")}`);
    }
    return set;
  }, [busySlots]);

  if (!ready || !weekAnchor) {
    return (
      <div className="sm:col-span-2">
        <div className="skeleton h-40 w-full rounded-xl" />
        <input type="hidden" name="date" value={date} />
        <input type="hidden" name="time" value={time} />
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:col-span-2">
      <input type="hidden" name="date" value={date} />
      <input type="hidden" name="time" value={time} />

      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold">Choisir un créneau</p>
        <div className="flex gap-1">
          <button
            type="button"
            className="toolbar-icon-btn"
            onClick={() => setWeekAnchor((d) => addDays(d!, -7))}
            aria-label="Semaine précédente"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            className="toolbar-icon-btn"
            onClick={() => setWeekAnchor((d) => addDays(d!, 7))}
            aria-label="Semaine suivante"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {days.map((day) => {
          const key = format(day, "yyyy-MM-dd");
          const past = isBefore(day, today);
          const selected = key === date;
          return (
            <button
              key={key}
              type="button"
              disabled={past}
              onClick={() => setDate(key)}
              className={cn(
                "rounded-xl px-1 py-2 text-center transition",
                past && "cursor-not-allowed opacity-35",
                selected
                  ? "bg-[var(--brand)] text-white shadow-sm"
                  : "bg-[var(--mist)] hover:bg-[var(--brand-soft)]",
                isSameDay(day, today) && !selected && "ring-1 ring-[var(--brand)]",
              )}
            >
              <span className="block text-[10px] font-semibold uppercase opacity-80">
                {format(day, "EEE", { locale: fr })}
              </span>
              <span className="mt-0.5 block text-sm font-bold">{format(day, "d")}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-4 gap-2 sm:grid-cols-4">
        {SLOTS.map((slot) => {
          const taken = busySet.has(`${date}|${slot}`);
          const selected = time === slot;
          return (
            <button
              key={slot}
              type="button"
              disabled={taken}
              onClick={() => setTime(slot)}
              className={cn(
                "rounded-xl border px-2 py-2 text-sm font-semibold transition",
                taken &&
                  "cursor-not-allowed border-transparent bg-slate-100 text-slate-400 line-through",
                !taken && selected && "border-[var(--brand)] bg-[var(--brand)] text-white",
                !taken &&
                  !selected &&
                  "border-[var(--line)] bg-white hover:border-[var(--brand)] hover:bg-[var(--brand-soft)]",
              )}
            >
              {slot}
            </button>
          );
        })}
      </div>

      <p className="text-xs text-[var(--muted)]">
        Sélection :{" "}
        <strong>
          {format(parseISO(`${date}T12:00:00`), "EEEE d MMMM", { locale: fr })} à {time}
        </strong>
      </p>
    </div>
  );
}
