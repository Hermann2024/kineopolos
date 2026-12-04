import Link from "next/link";
import { notFound } from "next/navigation";
import { addDays, startOfDay } from "date-fns";
import { prisma } from "@/lib/db";
import { Button, Callout, Field, Input } from "@/components/ui";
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

  const meta = [
    `${org.sessionDuration} min`,
    formatCurrency(org.sessionPrice),
    org.city || null,
  ].filter(Boolean) as string[];

  return (
    <div className="public-shell">
      <div className="public-stage public-stage-wide">
        <div className="public-topbar">
          <Link href="/" className="public-brand-mark">
            Kiné<span>opolos</span>
          </Link>
        </div>

        <header className="public-hero">
          <p className="public-kicker">Réservation en ligne</p>
          <h1 className="public-hero-title">{org.name}</h1>
          <p className="public-hero-lead">
            Choisissez un créneau disponible. Le cabinet confirmera votre rendez-vous.
          </p>
          {meta.length ? (
            <p className="public-meta">
              {meta.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </p>
          ) : null}
        </header>

        <div className="public-card">
          {ok ? (
            <Callout tone="success">
              Votre rendez-vous est enregistré. Le cabinet vous confirmera le créneau.
            </Callout>
          ) : (
            <>
              <h2 className="public-card-title">Vos informations</h2>
              <p className="public-card-sub">Puis sélectionnez le jour et l’heure.</p>
              <form action={book} className="mt-5 grid gap-3 sm:grid-cols-2">
                <Field label="Prénom">
                  <Input name="firstName" required autoComplete="given-name" />
                </Field>
                <Field label="Nom">
                  <Input name="lastName" required autoComplete="family-name" />
                </Field>
                <Field label="Email">
                  <Input name="email" type="email" autoComplete="email" />
                </Field>
                <Field label="Téléphone">
                  <Input name="phone" type="tel" autoComplete="tel" />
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
            </>
          )}
        </div>
      </div>
    </div>
  );
}
