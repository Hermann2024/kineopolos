"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import {
  addDays,
  addMonths,
  addWeeks,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { fr } from "date-fns/locale";
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  CalendarRange,
  LayoutGrid,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { updateAppointmentStatusAction } from "@/lib/actions/appointments";
import { Button } from "./ui";

/** Parse yyyy-MM-dd en date locale (évite le décalage UTC de `new Date('yyyy-MM-dd')`). */
function parseLocalDate(value: string) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return parseISO(`${value}T12:00:00`);
  }
  return new Date(value);
}

export type CalendarEvent = {
  id: string;
  title: string;
  startAt: string;
  endAt: string;
  status: string;
  type: string;
  color: string;
  practitioner?: string | null;
  room?: string | null;
  noshowRisk?: number | null;
  noshowLevel?: "low" | "medium" | "high" | null;
  noshowReason?: string | null;
};

type View = "day" | "week" | "month";

const HOUR_START = 7;
const HOUR_END = 20;
const HOURS = Array.from({ length: HOUR_END - HOUR_START }, (_, i) => HOUR_START + i);
const PX_PER_MIN = 1.15;

function parse(iso: string) {
  return new Date(iso);
}

function minutesFromStart(d: Date) {
  return (d.getHours() - HOUR_START) * 60 + d.getMinutes();
}

function statusTone(status: string) {
  if (status === "COMPLETED") return "opacity-70";
  if (status === "CANCELLED" || status === "NOSHOW") return "opacity-45 line-through";
  return "";
}

export function ModernCalendar({
  initialDate,
  initialView = "week",
  events,
}: {
  initialDate: string;
  initialView?: View;
  events: CalendarEvent[];
}) {
  const [anchor, setAnchor] = useState(() => startOfDay(parseLocalDate(initialDate)));
  const [view, setView] = useState<View>(initialView);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  /** Evite mismatch SSR/client sur isToday() et la ligne « maintenant ». */
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const weekStart = startOfWeek(anchor, { weekStartsOn: 1 });
  const weekDays = eachDayOfInterval({
    start: weekStart,
    end: endOfWeek(anchor, { weekStartsOn: 1 }),
  });

  const monthStart = startOfMonth(anchor);
  const monthGridStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const monthGridEnd = endOfWeek(endOfMonth(anchor), { weekStartsOn: 1 });
  const monthDays = eachDayOfInterval({ start: monthGridStart, end: monthGridEnd });

  const eventsByDay = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const e of events) {
      const key = format(parse(e.startAt), "yyyy-MM-dd");
      const list = map.get(key) || [];
      list.push(e);
      map.set(key, list);
    }
    for (const list of map.values()) {
      list.sort((a, b) => +parse(a.startAt) - +parse(b.startAt));
    }
    return map;
  }, [events]);

  const selected = events.find((e) => e.id === selectedId) || null;

  const title =
    view === "day"
      ? format(anchor, "EEEE d MMMM yyyy", { locale: fr })
      : view === "week"
        ? `${format(weekDays[0], "d MMM", { locale: fr })} – ${format(weekDays[6], "d MMM yyyy", { locale: fr })}`
        : format(anchor, "MMMM yyyy", { locale: fr });

  function go(delta: number) {
    if (view === "day") setAnchor((d) => addDays(d, delta));
    else if (view === "week") setAnchor((d) => addWeeks(d, delta));
    else setAnchor((d) => addMonths(d, delta));
  }

  function setStatus(id: string, status: "CONFIRMED" | "COMPLETED" | "CANCELLED" | "NOSHOW") {
    startTransition(async () => {
      await updateAppointmentStatusAction(id, status);
    });
  }

  const gridHeight = (HOUR_END - HOUR_START) * 60 * PX_PER_MIN;

  function DayColumn({ day, compact }: { day: Date; compact?: boolean }) {
    const key = format(day, "yyyy-MM-dd");
    const dayEvents = eventsByDay.get(key) || [];
    const today = now ? isSameDay(day, now) : false;
    const showNow =
      !!now &&
      today &&
      now.getHours() >= HOUR_START &&
      now.getHours() < HOUR_END;
    const nowTop = now ? minutesFromStart(now) * PX_PER_MIN : 0;

    return (
      <div
        className={cn(
          "relative min-w-[4.75rem] flex-1 border-l border-[var(--line)] first:border-l-0 sm:min-w-0",
          compact && "min-w-0",
        )}
      >
        {!compact ? (
          <button
            type="button"
            onClick={() => {
              setAnchor(day);
              setView("day");
            }}
            className={cn(
              "sticky top-0 z-10 flex w-full flex-col items-center border-b border-[var(--line)] bg-white/95 px-1 py-2 backdrop-blur",
              today && "bg-[var(--brand-soft)]/85 cal-today-pulse",
            )}
          >
            <span className="text-[10px] font-semibold uppercase tracking-wide text-[var(--muted)]">
              {format(day, "EEE", { locale: fr })}
            </span>
            <span
              className={cn(
                "mt-0.5 flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold",
                today && "bg-[var(--brand)] text-white shadow-sm",
              )}
            >
              {format(day, "d")}
            </span>
          </button>
        ) : null}

        <div className="relative" style={{ height: gridHeight }}>
          {HOURS.map((h) => (
            <div
              key={h}
              className="absolute inset-x-0 border-t border-[var(--line)]/70"
              style={{ top: (h - HOUR_START) * 60 * PX_PER_MIN }}
            />
          ))}
          {showNow ? (
            <div
              className="pointer-events-none absolute inset-x-0 z-20 flex items-center"
              style={{ top: nowTop }}
            >
              <span className="h-2.5 w-2.5 -translate-x-1 rounded-full bg-rose-500" />
              <span className="h-px flex-1 bg-rose-500" />
            </div>
          ) : null}
          {dayEvents.map((e) => {
            const start = parse(e.startAt);
            const end = parse(e.endAt);
            const top = Math.max(0, minutesFromStart(start) * PX_PER_MIN);
            const height = Math.max(28, ((+end - +start) / 60000) * PX_PER_MIN);
            const risk =
              e.noshowLevel === "high"
                ? "ring-1 ring-rose-400"
                : e.noshowLevel === "medium"
                  ? "ring-1 ring-amber-300"
                  : "";
            return (
              <button
                key={e.id}
                type="button"
                onClick={() => setSelectedId(e.id)}
                className={cn(
                  "absolute inset-x-1 z-10 overflow-hidden rounded-lg px-1.5 py-1 text-left text-[11px] text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md",
                  statusTone(e.status),
                  selectedId === e.id && "ring-2 ring-[var(--ink)] ring-offset-1",
                  risk,
                )}
                style={{
                  top,
                  height,
                  background: `linear-gradient(135deg, ${e.color}, ${e.color}cc)`,
                }}
                title={`${e.title} · ${format(start, "HH:mm")}–${format(end, "HH:mm")}`}
              >
                <p className="truncate font-semibold leading-tight">{e.title}</p>
                <p className="truncate opacity-90">
                  {format(start, "HH:mm")}
                  {e.noshowRisk != null && (e.status === "SCHEDULED" || e.status === "CONFIRMED")
                    ? ` · ${e.noshowRisk}%`
                    : ""}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="cal-shell overflow-hidden rounded-2xl border border-[var(--line)] bg-white/90 shadow-[var(--shadow-sm)] backdrop-blur">
      <div className="cal-toolbar flex flex-col gap-3 border-b border-[var(--line)] px-3 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:px-4">
        <div className="flex items-center justify-between gap-2 sm:justify-start">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => go(-1)}
              className="rounded-xl border border-[var(--line)] bg-white p-2 hover:bg-[var(--mist)]"
              aria-label="Précédent"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setAnchor(startOfDay(now || new Date()))}
              className="rounded-xl border border-[var(--line)] bg-white px-3 py-2 text-sm font-semibold hover:bg-[var(--mist)]"
            >
              Aujourd&apos;hui
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              className="rounded-xl border border-[var(--line)] bg-white p-2 hover:bg-[var(--mist)]"
              aria-label="Suivant"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="flex rounded-xl border border-[var(--line)] bg-[var(--mist)]/70 p-1 sm:hidden">
            {(
              [
                { id: "day", label: "Jour", icon: CalendarDays },
                { id: "week", label: "Semaine", icon: CalendarRange },
                { id: "month", label: "Mois", icon: LayoutGrid },
              ] as const
            ).map((v) => {
              const Icon = v.icon;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setView(v.id)}
                  className={cn(
                    "inline-flex items-center justify-center rounded-lg p-2 text-sm font-semibold transition",
                    view === v.id
                      ? "bg-white text-[var(--ink)] shadow-sm"
                      : "text-[var(--muted)] hover:text-[var(--ink)]",
                  )}
                  aria-label={v.label}
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              );
            })}
          </div>
        </div>

        <h2 className="min-w-0 font-[family-name:var(--font-display)] text-lg capitalize tracking-tight text-[var(--ink)] sm:flex-1 sm:text-xl">
          {title}
        </h2>

        <div className="hidden rounded-xl border border-[var(--line)] bg-[var(--mist)]/70 p-1 sm:flex">
          {(
            [
              { id: "day", label: "Jour", icon: CalendarDays },
              { id: "week", label: "Semaine", icon: CalendarRange },
              { id: "month", label: "Mois", icon: LayoutGrid },
            ] as const
          ).map((v) => {
            const Icon = v.icon;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => setView(v.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition",
                  view === v.id
                    ? "bg-white text-[var(--ink)] shadow-sm"
                    : "text-[var(--muted)] hover:text-[var(--ink)]",
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{v.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {view === "month" ? (
        <div className="p-3 sm:p-4">
          <div className="mb-2 grid grid-cols-7 gap-1 text-center text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)]">
            {["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {monthDays.map((day) => {
              const key = format(day, "yyyy-MM-dd");
              const dayEvents = eventsByDay.get(key) || [];
              const inMonth = isSameMonth(day, anchor);
              const todayCell = now ? isSameDay(day, now) : false;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setAnchor(day);
                    setView("day");
                  }}
                  className={cn(
                    "min-h-[88px] rounded-xl border border-transparent p-1.5 text-left transition hover:border-[var(--brand)] hover:bg-[var(--brand-soft)]/40 sm:min-h-[110px]",
                    inMonth ? "bg-[var(--mist)]/40" : "bg-transparent opacity-45",
                    todayCell && "border-[var(--brand)] bg-[var(--brand-soft)]/50",
                  )}
                >
                  <span
                    className={cn(
                      "mb-1 inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold",
                      todayCell && "bg-[var(--brand)] text-white",
                    )}
                  >
                    {format(day, "d")}
                  </span>
                  <div className="space-y-0.5">
                    {dayEvents.slice(0, 3).map((e) => (
                      <div
                        key={e.id}
                        className="truncate rounded-md px-1 py-0.5 text-[10px] font-semibold text-white"
                        style={{ backgroundColor: e.color }}
                        onClick={(ev) => {
                          ev.stopPropagation();
                          setSelectedId(e.id);
                        }}
                      >
                        {format(parse(e.startAt), "HH:mm")} {e.title.split(" ")[0]}
                      </div>
                    ))}
                    {dayEvents.length > 3 ? (
                      <p className="text-[10px] font-medium text-[var(--muted)]">
                        +{dayEvents.length - 3}
                      </p>
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="cal-grid-scroll flex max-h-[min(72vh,820px)] overflow-auto">
          <div className="sticky left-0 z-20 w-12 shrink-0 border-r border-[var(--line)] bg-white/98 sm:w-14">
            <div className={view === "week" ? "h-[61px]" : "h-0"} />
            <div className="relative" style={{ height: gridHeight }}>
              {HOURS.map((h) => (
                <div
                  key={h}
                  className="absolute right-1.5 -translate-y-1/2 text-[10px] font-medium tabular-nums text-[var(--muted)] sm:right-2 sm:text-[11px]"
                  style={{ top: (h - HOUR_START) * 60 * PX_PER_MIN }}
                >
                  {String(h).padStart(2, "0")}:00
                </div>
              ))}
            </div>
          </div>

          <div className={cn("flex flex-1", view === "week" ? "min-w-[34rem] sm:min-w-0" : "min-w-0")}>
            {view === "day" ? (
              <DayColumn day={anchor} compact />
            ) : (
              weekDays.map((day) => <DayColumn key={day.toISOString()} day={day} />)
            )}
          </div>
        </div>
      )}

      {selected ? (
        <div className="animate-rise border-t border-[var(--line)] bg-gradient-to-r from-white to-[var(--mist)]/80 px-4 py-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--brand)]">
                {selected.type}
              </p>
              <h3 className="mt-1 text-lg font-semibold">{selected.title}</h3>
              <p className="mt-1 text-sm text-[var(--muted)]">
                {format(parse(selected.startAt), "EEEE d MMMM · HH:mm", { locale: fr })} –{" "}
                {format(parse(selected.endAt), "HH:mm")}
                {selected.practitioner ? ` · ${selected.practitioner}` : ""}
                {selected.room ? ` · ${selected.room}` : ""}
              </p>
              {selected.noshowRisk != null &&
              (selected.status === "SCHEDULED" || selected.status === "CONFIRMED") ? (
                <p className="mt-1 text-xs">
                  Risque absence{" "}
                  <strong
                    className={
                      selected.noshowLevel === "high"
                        ? "text-rose-600"
                        : selected.noshowLevel === "medium"
                          ? "text-amber-600"
                          : "text-emerald-700"
                    }
                  >
                    {selected.noshowRisk}%
                  </strong>
                  {selected.noshowReason ? ` — ${selected.noshowReason}` : ""}
                </p>
              ) : null}
              <p className="mt-2 inline-flex rounded-full bg-[var(--mist)] px-2.5 py-0.5 text-xs font-semibold">
                {selected.status}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="secondary"
                disabled={pending}
                onClick={() => setStatus(selected.id, "CONFIRMED")}
              >
                Confirmer
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={pending}
                onClick={() => setStatus(selected.id, "COMPLETED")}
              >
                Terminé
              </Button>
              <Button
                type="button"
                variant="ghost"
                disabled={pending}
                onClick={() => setStatus(selected.id, "NOSHOW")}
              >
                Absent
              </Button>
              <Button
                type="button"
                variant="ghost"
                disabled={pending}
                onClick={() => setStatus(selected.id, "CANCELLED")}
              >
                Annuler
              </Button>
              <Button type="button" variant="ghost" onClick={() => setSelectedId(null)}>
                Fermer
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="border-t border-[var(--line)] px-4 py-2 text-xs text-[var(--muted)]">
          Cliquez un créneau pour le détail · vues Jour / Semaine / Mois · ligne rouge = maintenant
          {view === "week" || view === "day"
            ? ` · ${events.filter((e) => {
                const d = parse(e.startAt);
                if (view === "day") return isSameDay(d, anchor);
                return d >= weekDays[0] && d <= addDays(weekDays[6], 1);
              }).length} RDV visibles`
            : ""}
        </div>
      )}
    </div>
  );
}
