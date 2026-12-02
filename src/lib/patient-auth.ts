import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { redirect } from "next/navigation";
import { prisma } from "./db";

const COOKIE = "kineopolos_patient";

export type PatientSession = {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  organizationId: string;
  organizationName: string;
};

function secret() {
  const value = process.env.AUTH_SECRET;
  if (!value) throw new Error("AUTH_SECRET manquant");
  return new TextEncoder().encode(value);
}

export async function createPatientSession(patientId: string) {
  const token = await new SignJWT({ sub: patientId, typ: "patient" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("14d")
    .sign(secret());

  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function destroyPatientSession() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function getPatientSession(): Promise<PatientSession | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    if (payload.typ !== "patient" || !payload.sub) return null;
    const patient = await prisma.patient.findUnique({
      where: { id: payload.sub },
      include: { organization: true },
    });
    if (!patient || !patient.portalEnabled) return null;
    return {
      id: patient.id,
      firstName: patient.firstName,
      lastName: patient.lastName,
      email: patient.email,
      organizationId: patient.organizationId,
      organizationName: patient.organization.name,
    };
  } catch {
    return null;
  }
}

export async function requirePatientSession() {
  const session = await getPatientSession();
  if (!session) redirect("/patient/login");
  return session;
}
