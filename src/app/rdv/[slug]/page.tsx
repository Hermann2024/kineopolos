import { notFound } from "next/navigation";
import { addDays, startOfDay } from "date-fns";
import { prisma } from "@/lib/db";
import { Button, Callout, Field, Input, Panel, TextLink } from "@/components/ui";
import { bookPublicAppointmentAction } from "@/lib/actions/appointments";
import { formatCurrency } from "@/lib/utils";
import { BookingCalendar } from "@/components/booking-calendar";

export default async function PublicBookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ ok?: string }>;
}) {
  const { slug } = await params;
  const { ok } = await searchParams;
  const org = await prisma.organization.findUnique({ where: { slug } });
  if (!org || !org.bookingOpen) notFound();

  const from = startOfDay(new Date());
  const to = addDays(from, 42);
  const initialDate = [
    from.getFullYear(),
    String(from.getMonth() + 1).padStart(2, "0"),
    String(from.getDate()).padStart(2, "0"),
  ].join("-");
  const busy = await prisma.appointment.findMany({
    where: {
      organizationId: org.id,
      startAt: { gte: from, lte: to },
      status: { notIn: ["CANCELLED"] },
    },
    select: { startAt: true },
  });

  async function book(formData: FormData) {
    "use server";
    await bookPublicAppointmentAction(slug, formData);
    const { redirect } = await import("next/navigation");
    redirect(`/rdv/${slug}?ok=1`);
  }

  return (
    <div className="auth-canvas min-h-screen px-4 py-10">
      <div className="mx-auto max-w-xl">
        <TextLink href="/" className="text-sm">
          ← Kinéopolos
        </TextLink>
        <Panel className="mt-4">
          <p className="public-kicker">Réservation en ligne</p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl tracking-tight">
            {org.name}
          </h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Séance de {org.sessionDuration} min · {formatCurrency(org.sessionPrice)}
            {org.city ? ` · ${org.city}` : ""}
          </p>

          {ok ? (
            <Callout tone="success" className="mt-6">
              Votre rendez-vous est enregistré. Le cabinet vous confirmera le créneau.
            </Callout>
          ) : (
            <form action={book} className="mt-6 grid gap-3 sm:grid-cols-2">
              <Field label="Prénom">
                <Input name="firstName" required />
              </Field>
              <Field label="Nom">
                <Input name="lastName" required />
              </Field>
              <Field label="Email">
                <Input name="email" type="email" />
              </Field>
              <Field label="Téléphone">
                <Input name="phone" />
              </Field>
              <BookingCalendar
                initialDate={initialDate}
                busySlots={busy.map((b) => b.startAt.toISOString())}
              />
              <div className="sm:col-span-2">
                <Button type="submit" className="w-full">
                  Réserver ma séance
                </Button>
              </div>
            </form>
          )}
        </Panel>
      </div>
    </div>
  );
}
