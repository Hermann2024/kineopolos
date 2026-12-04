import {
  addMonths,
  endOfMonth,
  endOfWeek,
  format,
  startOfDay,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { fr } from "date-fns/locale";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Button, Field, Input, PageHeader, Panel, Select } from "@/components/ui";
import { createAppointmentAction } from "@/lib/actions/appointments";
import { predictNoshow } from "@/lib/noshow";
import {
  ModernCalendar,
  type CalendarEvent,
} from "@/components/modern-calendar";

export default async function AgendaPage({
  searchParams,
}: {
  searchParams: Promise<{ day?: string; view?: string }>;
}) {
  const session = await requireSession();
  const { day, view } = await searchParams;
  const base = day
    ? startOfDay(
        /^\d{4}-\d{2}-\d{2}$/.test(day)
          ? new Date(`${day}T12:00:00`)
          : new Date(day),
      )
    : startOfDay(new Date());
  const initialView =
    view === "day" || view === "month" || view === "week" ? view : "week";

  // Charge assez large pour basculer jour/semaine/mois sans recharger
  const rangeStart = startOfWeek(startOfMonth(subMonths(base, 1)), {
    weekStartsOn: 1,
  });
  const rangeEnd = endOfWeek(endOfMonth(addMonths(base, 1)), { weekStartsOn: 1 });

  const [appointments, patients, practitioners, noshowStats, completedStats] =
    await Promise.all([
      prisma.appointment.findMany({
        where: {
          organizationId: session.organizationId,
          startAt: { gte: rangeStart, lte: rangeEnd },
        },
        include: { patient: true, practitioner: true, room: true },
        orderBy: { startAt: "asc" },
      }),
      prisma.patient.findMany({
        where: { organizationId: session.organizationId },
        orderBy: { lastName: "asc" },
      }),
      prisma.user.findMany({
        where: {
          organizationId: session.organizationId,
          role: { in: ["OWNER", "PRACTITIONER"] },
        },
      }),
      prisma.appointment.groupBy({
        by: ["patientId"],
        where: { organizationId: session.organizationId, status: "NOSHOW" },
        _count: true,
      }),
      prisma.appointment.groupBy({
        by: ["patientId"],
        where: { organizationId: session.organizationId, status: "COMPLETED" },
        _count: true,
      }),
    ]);

  const noshowMap = new Map(
    noshowStats.filter((s) => s.patientId).map((s) => [s.patientId!, s._count]),
  );
  const completedMap = new Map(
    completedStats.filter((s) => s.patientId).map((s) => [s.patientId!, s._count]),
  );

  const events: CalendarEvent[] = appointments.map((a) => {
    const prediction = predictNoshow({
      startAt: a.startAt,
      status: a.status,
      reminderSent: a.reminderSent,
      patient: a.patient
        ? {
            phone: a.patient.phone,
            email: a.patient.email,
            noshowCount: noshowMap.get(a.patientId!) || 0,
            completedCount: completedMap.get(a.patientId!) || 0,
          }
        : null,
    });
    return {
      id: a.id,
      title: a.title,
      startAt: a.startAt.toISOString(),
      endAt: a.endAt.toISOString(),
      status: a.status,
      type: a.type,
      color: a.practitioner?.color || "#0D7377",
      practitioner: a.practitioner
        ? `${a.practitioner.firstName} ${a.practitioner.lastName}`
        : null,
      room: a.room?.name || null,
      noshowRisk: prediction.risk,
      noshowLevel: prediction.level,
      noshowReason: prediction.reasons[0] || null,
    };
  });

  const dayValue = format(base, "yyyy-MM-dd");
  const todayCount = appointments.filter((a) => {
    const d = format(a.startAt, "yyyy-MM-dd");
    return d === format(new Date(), "yyyy-MM-dd") && a.status !== "CANCELLED";
  }).length;

  return (
    <div>
      <PageHeader
        title="Agenda"
        subtitle={`${format(base, "MMMM yyyy", { locale: fr })} · ${todayCount} RDV aujourd’hui · calendrier moderne`}
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {practitioners.map((p) => (
          <span
            key={p.id}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-white px-3 py-1 text-xs font-semibold"
          >
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: p.color }}
            />
            {p.firstName} {p.lastName}
          </span>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-5">
        <div className="xl:col-span-4">
          <ModernCalendar
            initialDate={dayValue}
            initialView={initialView}
            events={events}
          />
        </div>

        <Panel className="h-fit xl:col-span-1">
          <h2 className="mb-4 text-lg font-semibold">Nouveau RDV</h2>
          <form action={createAppointmentAction} className="space-y-3">
            <Field label="Patient">
              <Select name="patientId" required defaultValue="">
                <option value="" disabled>
                  Choisir…
                </option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.lastName} {p.firstName}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Praticien">
              <Select name="practitionerId" defaultValue={session.id}>
                {practitioners.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.firstName} {p.lastName}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Date">
              <Input name="date" type="date" required defaultValue={dayValue} />
            </Field>
            <Field label="Heure">
              <Input name="time" type="time" required defaultValue="09:00" />
            </Field>
            <Field label="Type">
              <Input name="type" defaultValue="Séance kiné" />
            </Field>
            <Field label="Notes">
              <Input name="notes" />
            </Field>
            <Button type="submit" className="w-full">
              Planifier
            </Button>
          </form>
        </Panel>
      </div>
    </div>
  );
}
