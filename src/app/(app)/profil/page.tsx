import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/ui";
import { ProfileForm } from "@/components/profile-form";

export default async function ProfilPage() {
  const session = await requireSession();
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: session.id },
    include: { organization: true },
  });

  return (
    <div>
      <PageHeader
        title="Mon profil"
        subtitle="Identité praticien, couleur agenda et sécurité du compte"
      />
      <ProfileForm
        initial={{
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          color: user.color,
          role: user.role,
          organizationName: user.organization.name,
          plan: user.organization.plan,
        }}
      />
    </div>
  );
}
