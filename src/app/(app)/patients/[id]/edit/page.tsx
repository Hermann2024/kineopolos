import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PageHeader, Panel, SecondaryLink } from "@/components/ui";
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
          <SecondaryLink href={`/patients/${patient.id}`}>Retour fiche</SecondaryLink>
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
              ? [
                  patient.birthDate.getFullYear(),
                  String(patient.birthDate.getMonth() + 1).padStart(2, "0"),
                  String(patient.birthDate.getDate()).padStart(2, "0"),
                ].join("-")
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
