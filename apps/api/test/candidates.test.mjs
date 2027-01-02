import assert from "node:assert/strict";
import test from "node:test";
import { CandidatesService } from "../dist/candidates/candidates.service.js";

const allConsents = () => [
  { kind: "PROCESSING", version: "v2" },
  { kind: "CONTACT", version: "v2" },
  { kind: "ACCURACY", version: "v1" },
  { kind: "NON_SALARY", version: "v1" },
  { kind: "COLLABORATION_TERMS", version: "v1" },
  { kind: "AI_POLICY", version: "v1" },
];

test("candidate creation stores the public application contract", async () => {
  let createdData;
  const prisma = {
    candidate: {
      findUnique: async () => null,
      findFirst: async () => null,
      create: async ({ data }) => {
        createdData = data;
        return {
          reference: "MC-2026-TEST1234",
          status: "RECEIVED",
          createdAt: new Date(),
        };
      },
    },
  };
  const service = new CandidatesService(prisma);

  const result = await service.create({
    firstName: "Amina",
    lastName: "Test",
    email: " AMINA@EXAMPLE.COM ",
    primaryDomain: "Développement logiciel",
    nonSalaryAcknowledged: true,
    summary:
      "Une présentation suffisamment longue pour respecter la validation.",
    secondaryDomains: ["Qualité"],
    portfolioUrls: ["https://example.com/portfolio"],
    consents: allConsents(),
  });

  assert.equal(result.status, "RECEIVED");
  assert.equal(createdData.email, "amina@example.com");
  assert.equal(createdData.applications.create.type, "SPONTANEOUS");
  assert.deepEqual(createdData.applications.create.secondaryDomains, [
    "Qualité",
  ]);
  assert.equal(createdData.consents.create[0].kind, "PROCESSING");
  assert.equal(
    createdData.auditEvents.create.eventType,
    "CANDIDATURE_RECEIVED",
  );
});

test("candidate creation rejects an incomplete consent register", async () => {
  const prisma = {
    candidate: {
      findUnique: async () => null,
      findFirst: async () => null,
      create: async () => {
        throw new Error("create must not be reached");
      },
    },
  };
  const service = new CandidatesService(prisma);

  await assert.rejects(
    () =>
      service.create({
        firstName: "Amina",
        lastName: "Incomplete",
        email: "incomplete-consent@example.com",
        primaryDomain: "Développement logiciel",
        nonSalaryAcknowledged: true,
        summary:
          "Une présentation suffisamment longue pour respecter la validation.",
        consents: allConsents().filter((consent) => consent.kind !== "CONTACT"),
      }),
    /CONTACT est requis/,
  );
});

test("candidate creation rejects an obsolete consent version", async () => {
  const prisma = {
    candidate: {
      findUnique: async () => null,
      findFirst: async () => null,
      create: async () => {
        throw new Error("create must not be reached");
      },
    },
  };
  const service = new CandidatesService(prisma);
  const consents = allConsents().map((consent) =>
    consent.kind === "PROCESSING" ? { ...consent, version: "v1" } : consent,
  );

  await assert.rejects(
    () =>
      service.create({
        firstName: "Amina",
        lastName: "Obsolete",
        email: "obsolete-consent@example.com",
        primaryDomain: "Développement logiciel",
        nonSalaryAcknowledged: true,
        summary:
          "Une présentation suffisamment longue pour respecter la validation.",
        consents,
      }),
    /version du consentement PROCESSING est invalide/,
  );
});

test("candidate creation preserves a targeted application type and referral data", async () => {
  let createdData;
  const prisma = {
    candidate: {
      findUnique: async () => null,
      findFirst: async () => null,
      create: async ({ data }) => {
        createdData = data;
        return {
          reference: "MC-2026-TARGET123",
          status: "RECEIVED",
          createdAt: new Date(),
        };
      },
    },
  };
  const service = new CandidatesService(prisma);

  await service.create({
    firstName: "Amina",
    lastName: "Target",
    email: "amina.target@example.com",
    applicationType: "TARGETED",
    nonSalaryAcknowledged: true,
    primaryDomain: "Qualité et tests",
    summary:
      "Une présentation suffisamment longue pour respecter la validation.",
    referralName: "Membre référent",
    referralEmail: "referrer@example.com",
    consents: allConsents(),
  });

  assert.equal(createdData.applications.create.type, "TARGETED");
  assert.equal(createdData.applications.create.referralName, "Membre référent");
  assert.equal(
    createdData.applications.create.referralEmail,
    "referrer@example.com",
  );
});

test("candidate creation persists the applicant profile type and collaboration mode", async () => {
  let createdData;
  const prisma = {
    candidate: {
      findUnique: async () => null,
      findFirst: async () => null,
      create: async ({ data }) => {
        createdData = data;
        return {
          reference: "MC-2026-ORGTYPE1",
          status: "RECEIVED",
          createdAt: new Date(),
        };
      },
    },
  };
  const service = new CandidatesService(prisma);

  await service.create({
    firstName: "Amina",
    lastName: "Kabasele",
    email: "organisation@example.com",
    profileType: "ORGANIZATION",
    collaborationMode: "HYBRID",
    primaryDomain: "Ventes & opérations",
    nonSalaryAcknowledged: true,
    summary:
      "Une présentation suffisamment longue pour respecter la validation.",
    profileData: JSON.stringify({
      organization: "MonarQue Group",
      representativeRole: "Directrice des opérations",
    }),
    consents: allConsents(),
  });

  assert.equal(createdData.profileType, "ORGANIZATION");
  assert.equal(createdData.applications.create.collaborationMode, "HYBRID");
  assert.equal(
    JSON.parse(createdData.applications.create.profileData).organization,
    "MonarQue Group",
  );
});

test("candidate creation stores the proposal title as a first-class application field", async () => {
  let createdData;
  const prisma = {
    candidate: {
      findUnique: async () => null,
      findFirst: async () => null,
      create: async ({ data }) => {
        createdData = data;
        return {
          reference: "MC-2026-TITLE001",
          status: "RECEIVED",
          createdAt: new Date(),
        };
      },
    },
  };
  const service = new CandidatesService(prisma);

  await service.create({
    firstName: "Amina",
    lastName: "Title",
    email: "title@example.com",
    proposalTitle: "Accompagnement commercial structuré",
    primaryDomain: "Ventes & opérations",
    nonSalaryAcknowledged: true,
    summary:
      "Une présentation suffisamment longue pour respecter la validation.",
    consents: allConsents(),
  });

  assert.equal(
    createdData.applications.create.proposalTitle,
    "Accompagnement commercial structuré",
  );
});

test("candidate creation preserves the submitted display name for entity labels", async () => {
  let createdData;
  const prisma = {
    candidate: {
      findUnique: async () => null,
      findFirst: async () => null,
      create: async ({ data }) => {
        createdData = data;
        return {
          reference: "MC-2026-DISPLAY01",
          status: "RECEIVED",
          createdAt: new Date(),
        };
      },
    },
  };
  const service = new CandidatesService(prisma);

  await service.create({
    firstName: "MonarQue",
    lastName: "Contact",
    displayName: "MonarQue",
    email: "display-name@example.com",
    profileType: "ORGANIZATION",
    primaryDomain: "Produit",
    nonSalaryAcknowledged: true,
    summary:
      "Une présentation suffisamment longue pour respecter la validation.",
    profileData: JSON.stringify({
      organization: "MonarQue",
      representativeRole: "Responsable",
    }),
    consents: allConsents(),
  });

  assert.equal(createdData.displayName, "MonarQue");
});

test("candidate creation records the targeted need separately from the expertise family", async () => {
  let createdData;
  const prisma = {
    candidate: {
      findUnique: async () => null,
      findFirst: async () => null,
      create: async ({ data }) => {
        createdData = data;
        return {
          reference: "MC-2026-NEED001",
          status: "RECEIVED",
          createdAt: new Date(),
        };
      },
    },
  };
  const service = new CandidatesService(prisma);

  await service.create({
    firstName: "Amina",
    lastName: "Need",
    email: "targeted-need@example.com",
    applicationType: "TARGETED",
    targetNeedId: "developpement_logiciel",
    expertiseFamily: "developpement_logiciel",
    primaryDomain: "developpement_logiciel",
    nonSalaryAcknowledged: true,
    summary:
      "Une présentation suffisamment longue pour respecter la validation.",
    consents: allConsents(),
  });

  assert.equal(
    createdData.applications.create.targetNeedId,
    "developpement_logiciel",
  );
  assert.equal(
    createdData.applications.create.expertiseFamily,
    "developpement_logiciel",
  );
});

test("candidate creation records a spontaneous expertise outside the published targeted domains", async () => {
  let createdData;
  const prisma = {
    candidate: {
      findUnique: async () => null,
      findFirst: async () => null,
      create: async ({ data }) => {
        createdData = data;
        return {
          reference: "MC-2026-HR001",
          status: "RECEIVED",
          createdAt: new Date(),
        };
      },
    },
  };
  const service = new CandidatesService(prisma);

  await service.create({
    firstName: "Amina",
    lastName: "Ressources",
    email: "spontaneous-hr@example.com",
    applicationType: "SPONTANEOUS",
    expertiseFamily: "ressources_humaines",
    primaryDomain: "ressources_humaines",
    nonSalaryAcknowledged: true,
    summary:
      "Une présentation suffisamment longue pour respecter la validation.",
    consents: allConsents(),
  });

  assert.equal(createdData.applications.create.targetNeedId, undefined);
  assert.equal(
    createdData.applications.create.expertiseFamily,
    "ressources_humaines",
  );
});

test("candidate creation stores explicit context fields for a transversal expertise", async () => {
  let createdData;
  const prisma = {
    candidate: {
      findUnique: async () => null,
      findFirst: async () => null,
      create: async ({ data }) => {
        createdData = data;
        return {
          reference: "MC-2026-OTHER001",
          status: "RECEIVED",
          createdAt: new Date(),
        };
      },
    },
  };
  const service = new CandidatesService(prisma);

  await service.create({
    firstName: "Amina",
    lastName: "Transversale",
    email: "transversal@example.com",
    applicationType: "SPONTANEOUS",
    expertiseFamily: "autre_transversal",
    expertiseDetails:
      "Je peux structurer des processus administratifs et accompagner leur appropriation par les équipes.",
    currentRole: "Consultante en organisation",
    telegramHandle: "@amina_transversale",
    city: "Kolwezi",
    presentation:
      "Une présentation distincte et structurée du parcours de la candidate.",
    expectations: "Contribuer sur des missions de structuration ponctuelles.",
    workLanguages: "Français, Swahili",
    availability: "Disponible prochainement",
    availabilityDetails: "Deux jours par semaine à partir du mois prochain.",
    summary:
      "Une présentation suffisamment longue pour respecter la validation.",
    consents: allConsents(),
    nonSalaryAcknowledged: true,
  });

  assert.equal(createdData.currentRole, "Consultante en organisation");
  assert.equal(createdData.telegramHandle, "@amina_transversale");
  assert.equal(createdData.city, "Kolwezi");
  assert.equal(
    createdData.applications.create.expertiseDetails,
    "Je peux structurer des processus administratifs et accompagner leur appropriation par les équipes.",
  );
  assert.equal(
    createdData.applications.create.presentation,
    "Une présentation distincte et structurée du parcours de la candidate.",
  );
  assert.equal(
    createdData.applications.create.availabilityDetails,
    "Deux jours par semaine à partir du mois prochain.",
  );
});

test("candidate creation requires details for an other transversal expertise", async () => {
  const prisma = {
    candidate: {
      findUnique: async () => null,
      findFirst: async () => null,
      create: async () => ({
        reference: "MC-2026-OTHERBAD",
        status: "RECEIVED",
        createdAt: new Date(),
      }),
    },
  };
  const service = new CandidatesService(prisma);

  await assert.rejects(
    service.create({
      firstName: "Amina",
      lastName: "Sans précision",
      email: "transversal-missing-details@example.com",
      applicationType: "SPONTANEOUS",
      expertiseFamily: "autre_transversal",
      nonSalaryAcknowledged: true,
      summary:
        "Une présentation suffisamment longue pour respecter la validation.",
      consents: allConsents(),
    }),
    /précisions sur l’expertise transversale/i,
  );
});

test("candidate creation rejects an unknown targeted need", async () => {
  const prisma = {
    candidate: {
      findUnique: async () => null,
      findFirst: async () => null,
      create: async () => ({
        reference: "MC-2026-BADNEED",
        status: "RECEIVED",
        createdAt: new Date(),
      }),
    },
  };
  const service = new CandidatesService(prisma);

  await assert.rejects(
    service.create({
      firstName: "Amina",
      lastName: "Unknown",
      email: "unknown-target@example.com",
      applicationType: "TARGETED",
      targetNeedId: "ressources_humaines",
      primaryDomain: "ressources_humaines",
      nonSalaryAcknowledged: true,
      summary:
        "Une présentation suffisamment longue pour respecter la validation.",
      consents: allConsents(),
    }),
    /besoin ciblé/i,
  );
});

test("candidate creation rejects an ambiguous orientation", async () => {
  const prisma = {
    candidate: {
      findUnique: async () => null,
      findFirst: async () => null,
      create: async () => ({
        reference: "MC-2026-AMBIGUOUS",
        status: "RECEIVED",
        createdAt: new Date(),
      }),
    },
  };
  const service = new CandidatesService(prisma);

  await assert.rejects(
    service.create({
      firstName: "Amina",
      lastName: "Ambiguë",
      email: "ambiguous-orientation@example.com",
      applicationType: "SPONTANEOUS",
      targetNeedId: "developpement_logiciel",
      expertiseFamily: "ressources_humaines",
      nonSalaryAcknowledged: true,
      summary:
        "Une présentation suffisamment longue pour respecter la validation.",
      consents: allConsents(),
    }),
    /candidature spontanée/i,
  );
});

test("candidate creation enforces the selected contact channel", async () => {
  const prisma = {
    candidate: {
      findUnique: async () => null,
      findFirst: async () => null,
      create: async () => ({
        reference: "MC-2026-CONTACTBAD",
        status: "RECEIVED",
        createdAt: new Date(),
      }),
    },
  };
  const service = new CandidatesService(prisma);

  await assert.rejects(
    service.create({
      firstName: "Amina",
      lastName: "Contact",
      email: "contact-channel@example.com",
      preferredCommunication: "TELEGRAM",
      applicationType: "TARGETED",
      targetNeedId: "developpement_logiciel",
      nonSalaryAcknowledged: true,
      summary:
        "Une présentation suffisamment longue pour respecter la validation.",
      consents: allConsents(),
    }),
    /identifiant Telegram/i,
  );
});

test("candidate creation rejects a structured profile without entity context", async () => {
  const prisma = {
    candidate: {
      findUnique: async () => null,
      findFirst: async () => null,
      create: async () => ({
        reference: "MC-2026-STRUCT001",
        status: "RECEIVED",
        createdAt: new Date(),
      }),
    },
  };
  const service = new CandidatesService(prisma);

  await assert.rejects(
    service.create({
      firstName: "Amina",
      lastName: "Representative",
      email: "structured-profile@example.com",
      profileType: "ORGANIZATION",
      primaryDomain: "Produit",
      nonSalaryAcknowledged: true,
      summary:
        "Une présentation suffisamment longue pour respecter la validation.",
      profileData: JSON.stringify({
        organization: "",
        representativeRole: "",
      }),
      consents: allConsents(),
    }),
    /organisation|représentant/i,
  );
});

test("candidate creation rejects a duplicate active email", async () => {
  const prisma = {
    candidate: {
      findFirst: async () => ({ id: "existing-candidate" }),
    },
  };
  const service = new CandidatesService(prisma);

  await assert.rejects(
    service.create({
      firstName: "Amina",
      lastName: "Duplicate",
      email: " AMINA.DUPLICATE@EXAMPLE.COM ",
      primaryDomain: "Développement logiciel",
      nonSalaryAcknowledged: true,
      summary:
        "Une présentation suffisamment longue pour respecter la validation.",
      consents: allConsents(),
    }),
    /candidature existe déjà/i,
  );
});

test("candidate creation sends a receipt when an email sender is configured", async () => {
  const messages = [];
  const prisma = {
    candidate: {
      findUnique: async () => null,
      findFirst: async () => null,
      create: async () => ({
        reference: "MC-2026-RECEIPT1",
        status: "RECEIVED",
        createdAt: new Date("2026-12-25T00:00:00.000Z"),
      }),
    },
  };
  const email = {
    sendApplicationReceived: async (message) => messages.push(message),
  };
  const service = new CandidatesService(prisma, email);

  await service.create({
    firstName: "Amina",
    lastName: "Receipt",
    email: "receipt@example.com",
    primaryDomain: "Produit",
    nonSalaryAcknowledged: true,
    summary:
      "Une présentation suffisamment longue pour respecter la validation.",
    consents: allConsents(),
  });

  assert.deepEqual(messages, [
    {
      recipient: "receipt@example.com",
      candidateReference: "MC-2026-RECEIPT1",
      receivedAt: new Date("2026-12-25T00:00:00.000Z"),
    },
  ]);
});

test("candidate creation queues candidate and internal notifications without SMTP in the request", async () => {
  const jobs = [];
  const prisma = {
    candidate: {
      findUnique: async () => null,
      findFirst: async () => null,
      create: async () => ({
        id: "candidate-outbox",
        reference: "MC-2026-OUTBOX1",
        status: "RECEIVED",
        createdAt: new Date("2026-12-25T00:00:00.000Z"),
      }),
    },
  };
  const email = {
    getInternalNotificationRecipients: () => ["ops@example.com"],
  };
  const outbox = {
    enqueue: async (job) => {
      jobs.push(job);
      return { id: `job-${jobs.length}` };
    },
  };
  const service = new CandidatesService(prisma, email, undefined, outbox);

  await service.create({
    firstName: "Amina",
    lastName: "Outbox",
    email: "outbox@example.com",
    applicationType: "TARGETED",
    targetNeedId: "developpement_logiciel",
    summary:
      "Une présentation suffisamment longue pour respecter la validation.",
    consents: allConsents(),
    nonSalaryAcknowledged: true,
  });

  assert.equal(jobs.length, 2);
  assert.equal(jobs[0].idempotencyKey, "candidate:candidate-outbox:received");
  assert.equal(jobs[0].templateKey, "application-received");
  assert.equal(jobs[1].recipient, "ops@example.com");
  assert.equal(jobs[1].templateKey, "application-internal");
});

test("candidate creation sends an operational notification with triage details", async () => {
  const receipts = [];
  const notifications = [];
  const prisma = {
    candidate: {
      findUnique: async () => null,
      findFirst: async () => null,
      create: async () => ({
        id: "candidate-notification",
        reference: "MC-2026-NOTIFY1",
        status: "RECEIVED",
        createdAt: new Date("2026-12-25T00:00:00.000Z"),
      }),
    },
  };
  const email = {
    sendApplicationReceived: async (message) => receipts.push(message),
    sendApplicationNotification: async (message) => notifications.push(message),
  };
  const service = new CandidatesService(prisma, email);

  await service.create({
    firstName: "Amina",
    lastName: "Notification",
    email: "notification@example.com",
    profileType: "ORGANIZATION",
    profileData: JSON.stringify({
      organization: "MonarQue Labs",
      representativeRole: "Directrice technique",
    }),
    applicationType: "TARGETED",
    targetNeedId: "developpement_logiciel",
    secondaryNeedIds: ["design_ui_ux"],
    expertiseDetails: "Applications web et mobiles pour des services publics.",
    city: "Lubumbashi",
    currentRole: "Ingénieure logiciel",
    declaredLevel: "Senior",
    availability: "Temps partiel",
    collaborationMode: "HYBRID",
    collaborationType: "Mission de collaboration",
    summary:
      "Une présentation suffisamment longue pour respecter la validation.",
    consents: allConsents(),
    nonSalaryAcknowledged: true,
  });

  assert.equal(receipts.length, 1);
  assert.equal(notifications.length, 1);
  assert.deepEqual(notifications[0], {
    candidateReference: "MC-2026-NOTIFY1",
    receivedAt: new Date("2026-12-25T00:00:00.000Z"),
    applicantName: "Amina Notification",
    applicantEmail: "notification@example.com",
    profileType: "ORGANIZATION",
    applicationType: "Candidature ciblée",
    orientation: "Développement frontend, backend et mobile",
    expertiseDetails: "Applications web et mobiles pour des services publics.",
    secondaryOrientations: ["Design UI/UX"],
    city: "Lubumbashi",
    currentRole: "Ingénieure logiciel",
    declaredLevel: "Senior",
    availability: "Temps partiel",
    collaborationMode: "HYBRID",
    collaborationType: "Mission de collaboration",
    summary:
      "Une présentation suffisamment longue pour respecter la validation.",
    portalUrl: undefined,
  });
});

test("candidate creation remains successful when the internal notification fails", async () => {
  const audits = [];
  const prisma = {
    candidate: {
      findUnique: async () => null,
      findFirst: async () => null,
      create: async () => ({
        id: "candidate-internal-email-failure",
        reference: "MC-2026-INTERNALFAIL",
        status: "RECEIVED",
        createdAt: new Date("2026-12-25T00:00:00.000Z"),
      }),
    },
    auditEvent: {
      create: async ({ data }) => audits.push(data),
    },
  };
  const email = {
    sendApplicationReceived: async () => {},
    sendApplicationNotification: async () => {
      throw new Error("SMTP unavailable");
    },
  };
  const service = new CandidatesService(prisma, email);

  const result = await service.create({
    firstName: "Amina",
    lastName: "InternalFailure",
    email: "internal-failure@example.com",
    primaryDomain: "Produit",
    nonSalaryAcknowledged: true,
    summary:
      "Une présentation suffisamment longue pour respecter la validation.",
    consents: allConsents(),
  });

  assert.equal(result.reference, "MC-2026-INTERNALFAIL");
  assert.equal(audits[0].eventType, "INTERNAL_APPLICATION_NOTIFICATION_FAILED");
});

test("candidate creation remains successful when the receipt email fails", async () => {
  const audits = [];
  const prisma = {
    candidate: {
      findUnique: async () => null,
      findFirst: async () => null,
      create: async () => ({
        id: "candidate-email-failure",
        reference: "MC-2026-EMAILFAIL",
        status: "RECEIVED",
        createdAt: new Date("2026-12-25T00:00:00.000Z"),
      }),
    },
    auditEvent: {
      create: async ({ data }) => audits.push(data),
    },
  };
  const email = {
    sendApplicationReceived: async () => {
      throw new Error("SMTP unavailable");
    },
  };
  const service = new CandidatesService(prisma, email);

  const result = await service.create({
    firstName: "Amina",
    lastName: "EmailFailure",
    email: "email-failure@example.com",
    primaryDomain: "Produit",
    nonSalaryAcknowledged: true,
    summary:
      "Une présentation suffisamment longue pour respecter la validation.",
    consents: allConsents(),
  });

  assert.equal(result.reference, "MC-2026-EMAILFAIL");
  assert.equal(audits[0].eventType, "CANDIDATE_RECEIPT_EMAIL_FAILED");
});

test("candidate creation rejects an unacknowledged non-salary model", async () => {
  const prisma = {
    candidate: {
      findFirst: async () => null,
      findUnique: async () => null,
      create: async () => ({
        reference: "MC-2026-UNACK1",
        status: "RECEIVED",
        createdAt: new Date(),
      }),
    },
  };
  const service = new CandidatesService(prisma);

  await assert.rejects(
    service.create({
      firstName: "Amina",
      lastName: "Unacknowledged",
      email: "unacknowledged@example.com",
      primaryDomain: "Produit",
      summary:
        "Une présentation suffisamment longue pour respecter la validation.",
      consents: allConsents(),
    }),
    /modèle non salarié/i,
  );
});

test("public status never returns private candidate fields", async () => {
  const prisma = {
    candidate: {
      findUnique: async () => ({
        reference: "MC-2026-ABCDEF12",
        status: "IN_REVIEW",
        createdAt: new Date("2026-12-25T00:00:00.000Z"),
        updatedAt: new Date("2026-12-25T00:01:00.000Z"),
      }),
    },
  };
  const service = new CandidatesService(prisma);

  const result = await service.getPublicStatus("MC-2026-ABCDEF12");

  assert.deepEqual(Object.keys(result).sort(), [
    "receivedAt",
    "reference",
    "status",
    "updatedAt",
  ]);
  assert.equal(result.status, "IN_REVIEW");
});
