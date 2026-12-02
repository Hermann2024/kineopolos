# Kinéopolos

SaaS complète pour kinésithérapeutes : agenda, dossiers patients, bilans, schéma corporel, facturation Sesam-Vitale (parcours CNDA), exercices, consentements RGPD, statistiques et réservation en ligne.

**Éditeur :** [TECH-CONSULTING](https://tech-consult-ing.fr) — Alain Nana Tchoubo · SIRET 13110512400013 · Wattrelos

## Démarrage

```bash
npm install
npx prisma db push
npm run db:seed
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000).

### Comptes test

| Rôle | Identifiants |
|------|----------------|
| **Ton compte kiné** | `hermann@kineopolos.fr` / `Hermann2026!` |
| Démo kiné | `demo@kineopolos.fr` / `demo1234` |
| App patient | `lucas.bernard@email.fr` / PIN `1234` |
| RDV public | `/rdv/cabinet-mouvement` |

## Modules

- Landing + tarifs SaaS (Solo / Cabinet / Centre)
- Auth multi-tenant (cabinet + rôles)
- Tableau de bord, agenda, patients, séances, body chart
- Factures + **paiement Stripe** (réel ou simulation)
- **Sesam-Vitale** FSE / NGAP / télétransmission simulée
- **SMS & WhatsApp** (Twilio ou simulation) + rappels RDV
- **App patient** : exercices, EVA, messagerie
- Consentements, statistiques, réservation en ligne

## Config optionnelle (`.env`)

```bash
STRIPE_SECRET_KEY=sk_test_...
TWILIO_ACCOUNT_SID=...
TWILIO_AUTH_TOKEN=...
TWILIO_FROM_NUMBER=+33...
TWILIO_WHATSAPP_FROM=whatsapp:+33...
```

## Stack

Next.js 16 · React 19 · Prisma · SQLite · Stripe · Tailwind CSS 4
