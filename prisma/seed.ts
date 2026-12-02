import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { addDays, addHours, setHours, setMinutes, startOfDay } from "date-fns";

const prisma = new PrismaClient();

async function main() {
  await prisma.checkIn.deleteMany();
  await prisma.waitlistEntry.deleteMany();
  await prisma.clinicalScore.deleteMany();
  await prisma.patientMessage.deleteMany();
  await prisma.painLog.deleteMany();
  await prisma.message.deleteMany();
  await prisma.noemieReturn.deleteMany();
  await prisma.scorDocument.deleteMany();
  await prisma.fse.deleteMany();
  await prisma.transmissionLot.deleteMany();
  await prisma.vitaleReading.deleteMany();
  await prisma.cpsSession.deleteMany();
  await prisma.cndaAuditLog.deleteMany();
  await prisma.bodyChart.deleteMany();
  await prisma.exercisePrescription.deleteMany();
  await prisma.consent.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.session.deleteMany();
  await prisma.appointment.deleteMany();
  await prisma.exercise.deleteMany();
  await prisma.room.deleteMany();
  await prisma.patient.deleteMany();
  await prisma.user.deleteMany();
  await prisma.organization.deleteMany();

  const passwordHash = await bcrypt.hash("demo1234", 10);
  const hermannHash = await bcrypt.hash("Hermann2026!", 10);
  const trialEndsAt = addDays(new Date(), 14);

  const org = await prisma.organization.create({
    data: {
      name: "Cabinet Mouvement",
      slug: "cabinet-mouvement",
      email: "contact@cabinet-mouvement.fr",
      phone: "01 42 00 00 00",
      address: "12 rue de la Santé",
      city: "Paris",
      postalCode: "75013",
      siret: "12345678900012",
      rpps: "10003123456",
      adeli: "759312345",
      finess: "750012345",
      plan: "CABINET",
      trialEndsAt,
      sessionPrice: 55,
      sessionDuration: 30,
      smsEnabled: true,
      whatsappEnabled: true,
      reminderHours: 24,
      nie: null,
      nil: null,
      softwareVersion: "1.0.0-cnda",
      cndaMaturity: "SIMULATION",
      reseauDistant: true,
      scorEnabled: true,
      apcvEnabled: true,
      adrEnabled: true,
      facturationEngine: "kineopolos-sim",
    },
  });

  const owner = await prisma.user.create({
    data: {
      email: "demo@kineopolos.fr",
      passwordHash,
      firstName: "Camille",
      lastName: "Martin",
      role: "OWNER",
      color: "#0D7377",
      organizationId: org.id,
    },
  });

  await prisma.user.create({
    data: {
      email: "hermann@kineopolos.fr",
      passwordHash: hermannHash,
      firstName: "Hermann",
      lastName: "Alain",
      role: "OWNER",
      color: "#E9B44C",
      organizationId: org.id,
    },
  });

  const collab = await prisma.user.create({
    data: {
      email: "julie@cabinet-mouvement.fr",
      passwordHash,
      firstName: "Julie",
      lastName: "Nguyen",
      role: "PRACTITIONER",
      color: "#2A9D8F",
      organizationId: org.id,
    },
  });

  const room = await prisma.room.create({
    data: { name: "Salle 1", organizationId: org.id },
  });

  await prisma.room.create({
    data: { name: "Salle 2", organizationId: org.id },
  });

  const patients = await Promise.all(
    [
      {
        firstName: "Lucas",
        lastName: "Bernard",
        email: "lucas.bernard@email.fr",
        phone: "0612345678",
        gender: "H",
        profession: "Ingénieur",
        doctor: "Dr. Moreau",
        insurance: "MGEN",
        history: "Entorse cheville droite 2023. Lombalgie chronique.",
        allergies: "Aucune",
        nir: "1850375123456",
        portalPin: "1234",
      },
      {
        firstName: "Sophie",
        lastName: "Petit",
        email: "sophie.petit@email.fr",
        phone: "0698765432",
        gender: "F",
        profession: "Enseignante",
        doctor: "Dr. Lemaire",
        insurance: "Harmonie Mutuelle",
        history: "Tendinopathie épaule gauche. Post-op LCA 2024.",
        allergies: "Pénicilline",
        nir: "2750875123456",
        portalPin: "5678",
      },
      {
        firstName: "Karim",
        lastName: "Benali",
        email: "karim.benali@email.fr",
        phone: "0711223344",
        gender: "H",
        profession: "Sportif amateur",
        doctor: "Dr. Rossi",
        insurance: "Alan",
        history: "Pubalgie. Syndrome fémoro-patellaire bilatéral.",
        allergies: "Aucune",
        nir: "1900575123456",
        portalPin: "1111",
      },
      {
        firstName: "Émilie",
        lastName: "Roux",
        email: "emilie.roux@email.fr",
        phone: "0655443322",
        gender: "F",
        profession: "Architecte",
        doctor: "Dr. Moreau",
        insurance: "AXA",
        history: "Cervicalgie avec irradiations. Céphalées de tension.",
        allergies: "Latex",
        nir: "2800975123456",
        portalPin: "2222",
      },
      {
        firstName: "Thomas",
        lastName: "Durand",
        email: "thomas.durand@email.fr",
        phone: "0677889900",
        gender: "H",
        profession: "Comptable",
        doctor: "Dr. Lemaire",
        insurance: "MGEN",
        history: "Hernie discale L4-L5. Sciatique droite.",
        allergies: "Aucune",
        nir: "1780675123456",
        portalPin: "3333",
      },
    ].map((p) =>
      prisma.patient.create({
        data: {
          ...p,
          portalEnabled: true,
          birthDate: new Date(1988 + Math.floor(Math.random() * 20), 3, 12),
          address: "8 avenue des Lilas",
          city: "Paris",
          postalCode: "75013",
          organizationId: org.id,
        },
      }),
    ),
  );

  const today = startOfDay(new Date());
  const slots = [
    { day: 0, hour: 9, patient: 0, pract: owner },
    { day: 0, hour: 10, patient: 1, pract: owner },
    { day: 0, hour: 11, patient: 2, pract: collab },
    { day: 0, hour: 14, patient: 3, pract: owner },
    { day: 0, hour: 15, patient: 4, pract: collab },
    { day: 1, hour: 9, patient: 1, pract: owner },
    { day: 1, hour: 10, patient: 0, pract: collab },
    { day: 1, hour: 16, patient: 3, pract: owner },
    { day: 2, hour: 9, patient: 4, pract: owner },
    { day: 2, hour: 11, patient: 2, pract: collab },
  ];

  for (const s of slots) {
    const startAt = setMinutes(setHours(addDays(today, s.day), s.hour), 0);
    const patient = patients[s.patient];
    await prisma.appointment.create({
      data: {
        title: `${patient.firstName} ${patient.lastName}`,
        startAt,
        endAt: addHours(startAt, 0.5),
        status: s.day === 0 && s.hour < new Date().getHours() ? "COMPLETED" : "CONFIRMED",
        type: "Séance kiné",
        organizationId: org.id,
        patientId: patient.id,
        practitionerId: s.pract.id,
        roomId: room.id,
      },
    });
  }

  await prisma.session.create({
    data: {
      date: addDays(today, -3),
      duration: 30,
      motif: "Lombalgie mécanique",
      anamnese: "Douleur lombaire basse depuis 3 semaines, déclenchée après déménagement.",
      assessment: "Schober +2cm. Lasègue négatif. Raideur paravertébrale L4-L5.",
      treatment: "Mobilisations lombaires, massage décontracturant, éducation gestuelle.",
      techniques: "Mobilisation articulaire, trigger points, TENS",
      evolution: "Douleur EVA 6 → 4. Meilleure mobilité.",
      painScore: 4,
      goals: "Reprendre activité physique progressive",
      nextSteps: "Renforcement transverse + gainage",
      organizationId: org.id,
      patientId: patients[0].id,
      practitionerId: owner.id,
    },
  });

  await prisma.session.create({
    data: {
      date: addDays(today, -1),
      duration: 45,
      motif: "Rééducation post-LCA",
      anamnese: "J+90 post-op LCA. Objectif reprise course.",
      assessment: "Flexion 130°, extension complète. Force Q 80% vs controlatéral.",
      treatment: "Proprioception, plyométrie légère, renforcement ischio.",
      techniques: "Exercices actifs, bandage proprioceptif",
      evolution: "Bonne progression. Confiance en hausse.",
      painScore: 2,
      goals: "Course progressive à J+120",
      nextSteps: "Augmenter charges excentriques",
      organizationId: org.id,
      patientId: patients[1].id,
      practitionerId: owner.id,
    },
  });

  const exercises = await Promise.all(
    [
      {
        title: "Pont fessier",
        category: "Renforcement",
        description: "Activation des fessiers et chaîne postérieure",
        instructions: "Allongé, genoux fléchis. Soulever le bassin en contractant les fessiers. Tenir 3s.",
        duration: "3×12",
        difficulty: "Débutant",
        isGlobal: true,
      },
      {
        title: "Bird-dog",
        category: "Stabilisation",
        description: "Contrôle du tronc et coordination",
        instructions: "À quatre pattes, tendre bras opposé + jambe opposée. Garder le bassin stable.",
        duration: "3×10/côté",
        difficulty: "Intermédiaire",
        isGlobal: true,
      },
      {
        title: "Gainage latéral",
        category: "Core",
        description: "Renforcement des obliques et stabilisateurs",
        instructions: "Sur le côté, avant-bras au sol. Corps aligné. Tenir la position.",
        duration: "3×30s",
        difficulty: "Intermédiaire",
        isGlobal: true,
      },
      {
        title: "Étirement piriforme",
        category: "Souplesse",
        description: "Relâchement fessier profond",
        instructions: "Assis ou allongé, croiser la cheville sur le genou opposé et tirer.",
        duration: "3×45s/côté",
        difficulty: "Débutant",
        isGlobal: true,
      },
      {
        title: "Squat assisté",
        category: "Fonctionnel",
        description: "Rééducation du squat avec appui",
        instructions: "Debout face à un support. Descendre en contrôlant genoux/hanches.",
        duration: "3×10",
        difficulty: "Débutant",
        organizationId: org.id,
      },
      {
        title: "Rotations cervicales contrôlées",
        category: "Mobilité",
        description: "Mobilité cervicale indolore",
        instructions: "Assis, dos droit. Rotation lente gauche/droite dans amplitude confortable.",
        duration: "2×10",
        difficulty: "Débutant",
        organizationId: org.id,
      },
    ].map((e) => prisma.exercise.create({ data: e })),
  );

  await prisma.exercisePrescription.create({
    data: {
      sets: 3,
      reps: "12",
      frequency: "2x/jour",
      notes: "Sans douleur. Stop si EVA > 4.",
      organizationId: org.id,
      patientId: patients[0].id,
      exerciseId: exercises[0].id,
    },
  });

  await prisma.exercisePrescription.create({
    data: {
      sets: 3,
      reps: "10/côté",
      frequency: "1x/jour",
      organizationId: org.id,
      patientId: patients[0].id,
      exerciseId: exercises[1].id,
    },
  });

  await prisma.invoice.createMany({
    data: [
      {
        number: "FAC-2026-001",
        date: addDays(today, -10),
        amount: 55,
        status: "PAID",
        description: "Séance de kinésithérapie",
        paymentMethod: "CB",
        paidAt: addDays(today, -10),
        organizationId: org.id,
        patientId: patients[0].id,
        practitionerId: owner.id,
      },
      {
        number: "FAC-2026-002",
        date: addDays(today, -5),
        amount: 110,
        status: "PAID",
        description: "2 séances de rééducation",
        paymentMethod: "Espèces",
        paidAt: addDays(today, -5),
        organizationId: org.id,
        patientId: patients[1].id,
        practitionerId: owner.id,
      },
      {
        number: "FAC-2026-003",
        date: today,
        amount: 55,
        status: "SENT",
        description: "Séance de kinésithérapie",
        organizationId: org.id,
        patientId: patients[2].id,
        practitionerId: collab.id,
      },
      {
        number: "FAC-2026-004",
        date: today,
        amount: 55,
        status: "DRAFT",
        description: "Séance de kinésithérapie",
        organizationId: org.id,
        patientId: patients[3].id,
        practitionerId: owner.id,
      },
    ],
  });

  await prisma.consent.create({
    data: {
      type: "RGPD / Confidentialité",
      status: "SIGNED",
      content:
        "Je consens au traitement de mes données de santé dans le cadre de ma prise en charge kinésithérapique, conformément au RGPD.",
      signedAt: addDays(today, -20),
      signatureName: "Lucas Bernard",
      organizationId: org.id,
      patientId: patients[0].id,
    },
  });

  await prisma.consent.create({
    data: {
      type: "Consentement éclairé",
      status: "PENDING",
      content:
        "Je reconnais avoir été informé(e) des bénéfices et risques du traitement proposé et donne mon consentement libre et éclairé.",
      organizationId: org.id,
      patientId: patients[1].id,
    },
  });

  const cps = await prisma.cpsSession.create({
    data: {
      serial: "CPS-SIM-SEED01",
      holderName: "Camille Martin",
      rpps: org.rpps,
      adeli: org.adeli,
      specialty: "Masseur-kinésithérapeute",
      active: false,
      organizationId: org.id,
      userId: owner.id,
      disconnectedAt: new Date(),
    },
  });

  const vitale = await prisma.vitaleReading.create({
    data: {
      source: "CARTE",
      nir: patients[0].nir!,
      regime: "01",
      caisse: "751",
      droitsOuverts: true,
      amcPresent: true,
      amcName: "MGEN",
      amcContract: "AMC-SEED01",
      rawJson: JSON.stringify({ simulated: true, seed: true }),
      organizationId: org.id,
      patientId: patients[0].id,
    },
  });

  await prisma.fse.create({
    data: {
      number: "FSE-2026-0001",
      status: "READY",
      mode: "NORMAL",
      actsJson: JSON.stringify([
        {
          code: "AMK",
          label: "Rééducation du rachis",
          coefficient: 7.5,
          unitPrice: 2.15,
          quantity: 1,
          amount: 16.13,
        },
      ]),
      amountAmo: 9.68,
      amountAmc: 4.84,
      amountPatient: 1.61,
      totalAmount: 16.13,
      nir: patients[0].nir,
      prescriptionRef: "ORD-2026-441",
      cpsSerial: cps.serial,
      signedAt: addDays(today, -1),
      signatureHash: "seed-signature-hash",
      vitaleReadingId: vitale.id,
      softwareVersion: org.softwareVersion,
      organizationId: org.id,
      patientId: patients[0].id,
      practitionerId: owner.id,
    },
  });

  await prisma.cndaAuditLog.create({
    data: {
      action: "SEED",
      entityType: "Organization",
      entityId: org.id,
      detail: "Jeu de données CNDA simulation initialisé",
      organizationId: org.id,
      userId: owner.id,
    },
  });

  await prisma.message.create({
    data: {
      channel: "WHATSAPP",
      status: "SENT",
      direction: "OUTBOUND",
      toAddress: patients[0].phone!,
      body: "Bonjour Lucas, rappel de votre RDV demain à 09:00 chez Cabinet Mouvement.",
      providerId: "sim_seed_1",
      sentAt: addDays(today, -1),
      organizationId: org.id,
      patientId: patients[0].id,
    },
  });

  await prisma.painLog.createMany({
    data: [
      {
        score: 6,
        location: "Lombaires",
        note: "Après longue position assise",
        loggedAt: addDays(today, -4),
        organizationId: org.id,
        patientId: patients[0].id,
      },
      {
        score: 4,
        location: "Lombaires",
        note: "Mieux après les exercices",
        loggedAt: addDays(today, -1),
        organizationId: org.id,
        patientId: patients[0].id,
      },
    ],
  });

  await prisma.patientMessage.createMany({
    data: [
      {
        body: "Bonjour, j'ai une question sur les exercices bird-dog, je sens une gêne à gauche.",
        direction: "INBOUND",
        organizationId: org.id,
        patientId: patients[0].id,
        createdAt: addDays(today, -2),
      },
      {
        body: "Merci pour votre message. Réduisez l'amplitude et restez sous EVA 3. On ajuste en séance.",
        direction: "OUTBOUND",
        organizationId: org.id,
        patientId: patients[0].id,
        createdAt: addDays(today, -2),
      },
    ],
  });

  await prisma.clinicalScore.createMany({
    data: [
      {
        instrument: "ODI",
        score: 28,
        maxScore: 50,
        percent: 56,
        note: "Bilan initial lombalgie",
        recordedAt: addDays(today, -21),
        organizationId: org.id,
        patientId: patients[0].id,
      },
      {
        instrument: "ODI",
        score: 18,
        maxScore: 50,
        percent: 36,
        note: "Réévaluation S3",
        recordedAt: addDays(today, -7),
        organizationId: org.id,
        patientId: patients[0].id,
      },
      {
        instrument: "EVA",
        score: 6,
        maxScore: 10,
        percent: 60,
        recordedAt: addDays(today, -14),
        organizationId: org.id,
        patientId: patients[0].id,
      },
      {
        instrument: "EVA",
        score: 3,
        maxScore: 10,
        percent: 30,
        recordedAt: addDays(today, -2),
        organizationId: org.id,
        patientId: patients[0].id,
      },
      {
        instrument: "QuickDASH",
        score: 42.5,
        maxScore: 100,
        percent: 42.5,
        note: "Épaule G",
        recordedAt: addDays(today, -10),
        organizationId: org.id,
        patientId: patients[1].id,
      },
      {
        instrument: "NDI",
        score: 22,
        maxScore: 50,
        percent: 44,
        recordedAt: addDays(today, -5),
        organizationId: org.id,
        patientId: patients[3].id,
      },
    ],
  });

  await prisma.waitlistEntry.createMany({
    data: [
      {
        organizationId: org.id,
        patientId: patients[2].id,
        motif: "Suivi pubalgie",
        preferredDays: "Mar, Jeu",
        preferredSlots: "Matin",
        priority: 8,
        status: "WAITING",
      },
      {
        organizationId: org.id,
        patientId: patients[4].id,
        motif: "Sciatique — créneau urgent",
        preferredDays: "Dès que possible",
        preferredSlots: "Tous",
        priority: 9,
        status: "WAITING",
      },
    ],
  });

  console.log("Seed OK");
  console.log("Kiné démo : demo@kineopolos.fr / demo1234");
  console.log("Ton compte : hermann@kineopolos.fr / Hermann2026!");
  console.log("Patient app : lucas.bernard@email.fr / PIN 1234");
  console.log("Booking: /rdv/cabinet-mouvement");
  console.log("Check-in: /salle/cabinet-mouvement");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
