import { PageHeader, Panel } from "@/components/ui";
import { PatientForm } from "@/components/patient-form";

export default function NouveauPatientPage() {
  return (
    <div>
      <PageHeader title="Nouveau patient" subtitle="Créer un dossier clinique" />
      <Panel>
        <PatientForm mode="create" />
      </Panel>
    </div>
  );
}
