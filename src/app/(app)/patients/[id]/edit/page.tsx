import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PageHeader, Panel } from "@/components/ui";
import { PatientForm } from "@/components/patient-form";

export default async function EditPatientPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireSession();
  const { id } = await params;
  const patient = await prisma.patient.findFirst({
    where: { id, organizationId: session.organizationId },
  });
  if (!patient) notFound();

  return (
    <div>
      <PageHeader
        title={`Modifier · ${patient.firstName} ${patient.lastName}`}
        subtitle="Mettre à jour la fiche administrative et clinique"
        actions={
          <Link
            href={`/patients/${patient.id}`}
            className="rounded-xl border border-[var(--line)] bg-white px-4 py-2.5 text-sm font-semibold"
          >
            Retour fiche
          </Link>
        }
      />
      <Panel>
        <PatientForm
          mode="edit"
          initial={{
            id: patient.id,
            firstName: patient.firstName,
            lastName: patient.lastName,
            email: patient.email,
            phone: patient.phone,
            birthDate: patient.birthDate
              ? patient.birthDate.toISOString().slice(0, 10)
              : "",
            gender: patient.gender,
            address: patient.address,
            city: patient.city,
            postalCode: patient.postalCode,
            profession: patient.profession,
            doctor: patient.doctor,
            insurance: patient.insurance,
            notes: patient.notes,
            allergies: patient.allergies,
            history: patient.history,
            nir: patient.nir,
            portalPin: patient.portalPin,
            portalEnabled: patient.portalEnabled,
          }}
        />
      </Panel>
    </div>
  );
}
