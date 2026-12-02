export type NoshowSignal = {
  risk: number; // 0–100
  level: "low" | "medium" | "high";
  reasons: string[];
};

type AppointmentLike = {
  startAt: Date;
  status: string;
  reminderSent?: boolean;
  patient?: {
    phone?: string | null;
    email?: string | null;
    _count?: { appointments?: number };
    noshowCount?: number;
    completedCount?: number;
  } | null;
};

/** Heuristique locale « IA » — prédiction no-show sans modèle cloud */
export function predictNoshow(appt: AppointmentLike, now = new Date()): NoshowSignal {
  const reasons: string[] = [];
  let risk = 12;

  const hour = appt.startAt.getHours();
  if (hour < 9 || hour >= 18) {
    risk += 18;
    reasons.push("Créneau extrême (tôt / tard)");
  }

  const daysAhead =
    (appt.startAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
  if (daysAhead > 14) {
    risk += 15;
    reasons.push("RDV réservé il y a longtemps");
  }

  if (!appt.reminderSent) {
    risk += 12;
    reasons.push("Rappel non envoyé");
  }

  const phone = appt.patient?.phone;
  const email = appt.patient?.email;
  if (!phone && !email) {
    risk += 22;
    reasons.push("Aucun canal de contact");
  } else if (!phone) {
    risk += 8;
    reasons.push("Pas de mobile");
  }

  const noshow = appt.patient?.noshowCount ?? 0;
  const completed = appt.patient?.completedCount ?? 0;
  if (noshow > 0) {
    const rate = noshow / Math.max(1, noshow + completed);
    risk += Math.round(rate * 40);
    reasons.push(`Historique no-show (${noshow})`);
  }

  if (appt.status === "CONFIRMED") {
    risk = Math.max(5, risk - 20);
    reasons.push("Patient a confirmé");
  }

  risk = Math.min(95, Math.max(3, risk));
  const level = risk >= 55 ? "high" : risk >= 30 ? "medium" : "low";
  if (reasons.length === 0) reasons.push("Profil standard");

  return { risk, level, reasons };
}
