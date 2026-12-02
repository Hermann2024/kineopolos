import { prisma } from "./db";
import type { MessageChannel } from "@prisma/client";

type SendInput = {
  organizationId: string;
  patientId?: string | null;
  channel: MessageChannel;
  toAddress: string;
  body: string;
};

/**
 * Envoi SMS/WhatsApp.
 * - Sans clés Twilio : simulation (statut SENT, journalisé).
 * - Avec TWILIO_* : tentative d'envoi réel.
 */
export async function sendMessage(input: SendInput) {
  const message = await prisma.message.create({
    data: {
      organizationId: input.organizationId,
      patientId: input.patientId || null,
      channel: input.channel,
      toAddress: input.toAddress,
      body: input.body,
      status: "QUEUED",
      direction: "OUTBOUND",
    },
  });

  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const fromSms = process.env.TWILIO_FROM_NUMBER;
  const fromWa = process.env.TWILIO_WHATSAPP_FROM;

  if (sid && token && (fromSms || fromWa)) {
    try {
      const from =
        input.channel === "WHATSAPP"
          ? fromWa || `whatsapp:${fromSms}`
          : fromSms!;
      const to =
        input.channel === "WHATSAPP" && !input.toAddress.startsWith("whatsapp:")
          ? `whatsapp:${input.toAddress}`
          : input.toAddress;

      const auth = Buffer.from(`${sid}:${token}`).toString("base64");
      const res = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`,
        {
          method: "POST",
          headers: {
            Authorization: `Basic ${auth}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({ To: to, From: from, Body: input.body }),
        },
      );
      const data = (await res.json()) as { sid?: string; message?: string };
      if (!res.ok) {
        await prisma.message.update({
          where: { id: message.id },
          data: { status: "FAILED", error: data.message || "Twilio error" },
        });
        return { id: message.id, simulated: false, ok: false };
      }
      await prisma.message.update({
        where: { id: message.id },
        data: {
          status: "SENT",
          sentAt: new Date(),
          providerId: data.sid || null,
        },
      });
      return { id: message.id, simulated: false, ok: true };
    } catch (e) {
      await prisma.message.update({
        where: { id: message.id },
        data: {
          status: "FAILED",
          error: e instanceof Error ? e.message : "Erreur envoi",
        },
      });
      return { id: message.id, simulated: false, ok: false };
    }
  }

  await prisma.message.update({
    where: { id: message.id },
    data: {
      status: "SENT",
      sentAt: new Date(),
      providerId: `sim_${Date.now()}`,
    },
  });
  return { id: message.id, simulated: true, ok: true };
}

export function reminderBody(
  patientFirstName: string,
  orgName: string,
  when: string,
) {
  return `Bonjour ${patientFirstName}, rappel de votre RDV kiné chez ${orgName} le ${when}. Répondez ANNULER si besoin. — Kinéopolos`;
}
