import crypto from "node:crypto";
import { Router, type IRouter } from "express";
import { and, count, desc, eq, ilike, or, sql } from "drizzle-orm";
import {
  db,
  applicantsTable,
  emergencyContactsTable,
  cohortsTable,
  sponsorBatchesTable,
  sponsorCodesTable,
  summitNotificationsTable,
} from "@workspace/db";
import {
  ListSummitApplicantsQueryParams,
  GetSummitApplicantParams,
  UpdateApplicantStatusParams,
  UpdateApplicantStatusBody,
  AssignApplicantCohortParams,
  AssignApplicantCohortBody,
  CreateCohortBody,
  UpdateCohortParams,
  UpdateCohortBody,
  CreateSponsorBatchBody,
  UpdateSponsorBatchParams,
  UpdateSponsorBatchBody,
  ListSponsorBatchCodesParams,
} from "@workspace/api-zod";
import { requireAdmin } from "../lib/auth";

const router: IRouter = Router();

router.use("/admin", requireAdmin);

type ApplicantRow = {
  applicant: typeof applicantsTable.$inferSelect;
  sponsorName: string | null;
  sponsorCode: string | null;
  cohortName: string | null;
};

function applicantRecord(row: ApplicantRow) {
  const a = row.applicant;
  return {
    id: a.id,
    firstName: a.firstName,
    lastName: a.lastName,
    email: a.email,
    phone: a.phone,
    state: a.state,
    age: a.age,
    gender: a.gender,
    areaOfInterest: a.areaOfInterest,
    sponsorshipType: a.sponsorshipType,
    sponsorName: row.sponsorName,
    cohortId: a.cohortId,
    cohortName: row.cohortName,
    status: a.status,
    createdAt: a.createdAt.toISOString(),
  };
}

function applicantBaseQuery() {
  return db
    .select({
      applicant: applicantsTable,
      sponsorName: sponsorBatchesTable.sponsorName,
      sponsorCode: sponsorCodesTable.code,
      cohortName: cohortsTable.name,
    })
    .from(applicantsTable)
    .leftJoin(
      sponsorCodesTable,
      eq(applicantsTable.sponsorCodeId, sponsorCodesTable.id),
    )
    .leftJoin(
      sponsorBatchesTable,
      eq(sponsorCodesTable.batchId, sponsorBatchesTable.id),
    )
    .leftJoin(cohortsTable, eq(applicantsTable.cohortId, cohortsTable.id));
}

router.get("/admin/summit/applicants", async (req, res): Promise<void> => {
  const parsed = ListSummitApplicantsQueryParams.safeParse(req.query);
  const f = parsed.success ? parsed.data : {};

  const conditions = [];
  if (f.q)
    conditions.push(
      or(
        ilike(applicantsTable.firstName, `%${f.q}%`),
        ilike(applicantsTable.lastName, `%${f.q}%`),
        ilike(applicantsTable.email, `%${f.q}%`),
        ilike(applicantsTable.phone, `%${f.q}%`),
      ),
    );
  if (f.state) conditions.push(ilike(applicantsTable.state, f.state));
  if (f.status) conditions.push(eq(applicantsTable.status, f.status));
  if (f.cohortId != null)
    conditions.push(eq(applicantsTable.cohortId, f.cohortId));
  if (f.sponsorBatchId != null)
    conditions.push(eq(sponsorCodesTable.batchId, f.sponsorBatchId));

  const rows = await applicantBaseQuery()
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(applicantsTable.createdAt));
  res.json(rows.map(applicantRecord));
});

router.get("/admin/summit/applicants/:id", async (req, res): Promise<void> => {
  const params = GetSummitApplicantParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ message: "Invalid id" });
    return;
  }
  const [row] = await applicantBaseQuery().where(
    eq(applicantsTable.id, params.data.id),
  );
  if (!row) {
    res.status(404).json({ message: "Applicant not found" });
    return;
  }
  const contacts = await db
    .select()
    .from(emergencyContactsTable)
    .where(eq(emergencyContactsTable.applicantId, row.applicant.id));
  const a = row.applicant;
  res.json({
    ...applicantRecord(row),
    deliveryAddress: a.deliveryAddress,
    educationLevel: a.educationLevel,
    techExposure: a.techExposure,
    portraitPath: a.portraitPath,
    bio: a.bio,
    cvPath: a.cvPath,
    bankName: a.bankName,
    bankAccountName: a.bankAccountName,
    bankAccountNumber: a.bankAccountNumber,
    medicalCondition: a.medicalCondition,
    allergies: a.allergies,
    howDidYouHear: a.howDidYouHear,
    reviewNote: a.reviewNote,
    sponsorCode: row.sponsorCode,
    emergencyContacts: contacts.map((c) => ({
      id: c.id,
      name: c.name,
      relationship: c.relationship,
      phone: c.phone,
    })),
  });
});

router.patch(
  "/admin/summit/applicants/:id/status",
  async (req, res): Promise<void> => {
    const params = UpdateApplicantStatusParams.safeParse(req.params);
    const body = UpdateApplicantStatusBody.safeParse(req.body);
    if (!params.success || !body.success) {
      res.status(400).json({ message: "Invalid input" });
      return;
    }
    const [updated] = await db
      .update(applicantsTable)
      .set({
        status: body.data.status,
        reviewNote: body.data.reviewNote ?? null,
        reviewedAt: new Date(),
      })
      .where(eq(applicantsTable.id, params.data.id))
      .returning();
    if (!updated) {
      res.status(404).json({ message: "Applicant not found" });
      return;
    }
    // Stubbed decision notification
    await db.insert(summitNotificationsTable).values({
      applicantId: updated.id,
      channel: "email",
      subject: `Summit application ${body.data.status.replace(/_/g, " ")}`,
      body: `Hi ${updated.firstName}, your Summit application status is now: ${body.data.status.replace(/_/g, " ")}.${body.data.reviewNote ? ` Note: ${body.data.reviewNote}` : ""}`,
    });
    const [row] = await applicantBaseQuery().where(
      eq(applicantsTable.id, updated.id),
    );
    res.json(applicantRecord(row!));
  },
);

router.patch(
  "/admin/summit/applicants/:id/cohort",
  async (req, res): Promise<void> => {
    const params = AssignApplicantCohortParams.safeParse(req.params);
    const body = AssignApplicantCohortBody.safeParse(req.body);
    if (!params.success || !body.success) {
      res.status(400).json({ message: "Invalid input" });
      return;
    }
    const [updated] = await db
      .update(applicantsTable)
      .set({ cohortId: body.data.cohortId })
      .where(eq(applicantsTable.id, params.data.id))
      .returning();
    if (!updated) {
      res.status(404).json({ message: "Applicant not found" });
      return;
    }
    const [row] = await applicantBaseQuery().where(
      eq(applicantsTable.id, updated.id),
    );
    res.json(applicantRecord(row!));
  },
);

function cohortToApi(
  c: typeof cohortsTable.$inferSelect,
  applicantCount: number,
) {
  return {
    id: c.id,
    name: c.name,
    state: c.state,
    startDate: c.startDate,
    endDate: c.endDate,
    status: c.status,
    applicantCount,
  };
}

router.get("/admin/summit/cohorts", async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      cohort: cohortsTable,
      applicantCount: count(applicantsTable.id),
    })
    .from(cohortsTable)
    .leftJoin(applicantsTable, eq(applicantsTable.cohortId, cohortsTable.id))
    .groupBy(cohortsTable.id)
    .orderBy(desc(cohortsTable.createdAt));
  res.json(rows.map((r) => cohortToApi(r.cohort, r.applicantCount)));
});

router.post("/admin/summit/cohorts", async (req, res): Promise<void> => {
  const parsed = CreateCohortBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid input" });
    return;
  }
  const [row] = await db
    .insert(cohortsTable)
    .values({
      name: parsed.data.name,
      state: parsed.data.state,
      startDate: parsed.data.startDate ?? null,
      endDate: parsed.data.endDate ?? null,
      status: parsed.data.status ?? "draft",
    })
    .returning();
  res.status(201).json(cohortToApi(row!, 0));
});

router.patch("/admin/summit/cohorts/:id", async (req, res): Promise<void> => {
  const params = UpdateCohortParams.safeParse(req.params);
  const body = UpdateCohortBody.safeParse(req.body);
  if (!params.success || !body.success || Object.keys(body.data).length === 0) {
    res.status(400).json({ message: "Invalid input" });
    return;
  }
  const [row] = await db
    .update(cohortsTable)
    .set(body.data)
    .where(eq(cohortsTable.id, params.data.id))
    .returning();
  if (!row) {
    res.status(404).json({ message: "Cohort not found" });
    return;
  }
  const [cnt] = await db
    .select({ v: count() })
    .from(applicantsTable)
    .where(eq(applicantsTable.cohortId, row.id));
  res.json(cohortToApi(row, cnt!.v));
});

function batchToApi(
  b: typeof sponsorBatchesTable.$inferSelect,
  redeemedCount: number,
) {
  const remaining = b.codeCount - redeemedCount;
  return {
    id: b.id,
    sponsorName: b.sponsorName,
    codeCount: b.codeCount,
    redeemedCount,
    remainingCount: remaining,
    active: b.active,
    nearlyExhausted: b.codeCount > 0 && redeemedCount / b.codeCount >= 0.9,
    createdAt: b.createdAt.toISOString(),
  };
}

router.get("/admin/summit/sponsor-batches", async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      batch: sponsorBatchesTable,
      redeemedCount: sql<number>`count(${sponsorCodesTable.id}) filter (where ${sponsorCodesTable.redeemedByApplicantId} is not null)`.mapWith(
        Number,
      ),
    })
    .from(sponsorBatchesTable)
    .leftJoin(
      sponsorCodesTable,
      eq(sponsorCodesTable.batchId, sponsorBatchesTable.id),
    )
    .groupBy(sponsorBatchesTable.id)
    .orderBy(desc(sponsorBatchesTable.createdAt));
  res.json(rows.map((r) => batchToApi(r.batch, r.redeemedCount)));
});

function generateCode(sponsorName: string): string {
  const prefix = sponsorName
    .replace(/[^a-zA-Z]/g, "")
    .slice(0, 3)
    .toUpperCase()
    .padEnd(3, "X");
  return `${prefix}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
}

router.post("/admin/summit/sponsor-batches", async (req, res): Promise<void> => {
  const parsed = CreateSponsorBatchBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid input" });
    return;
  }
  const { sponsorName, codeCount } = parsed.data;
  const batch = await db.transaction(async (tx) => {
    const [b] = await tx
      .insert(sponsorBatchesTable)
      .values({ sponsorName, codeCount })
      .returning();
    const codes = new Set<string>();
    while (codes.size < codeCount) codes.add(generateCode(sponsorName));
    await tx.insert(sponsorCodesTable).values(
      [...codes].map((code) => ({ batchId: b!.id, code })),
    );
    return b!;
  });
  res.status(201).json(batchToApi(batch, 0));
});

router.patch(
  "/admin/summit/sponsor-batches/:id",
  async (req, res): Promise<void> => {
    const params = UpdateSponsorBatchParams.safeParse(req.params);
    const body = UpdateSponsorBatchBody.safeParse(req.body);
    if (!params.success || !body.success) {
      res.status(400).json({ message: "Invalid input" });
      return;
    }
    const [row] = await db
      .update(sponsorBatchesTable)
      .set({ active: body.data.active })
      .where(eq(sponsorBatchesTable.id, params.data.id))
      .returning();
    if (!row) {
      res.status(404).json({ message: "Batch not found" });
      return;
    }
    const [cnt] = await db
      .select({ v: count() })
      .from(sponsorCodesTable)
      .where(
        and(
          eq(sponsorCodesTable.batchId, row.id),
          sql`${sponsorCodesTable.redeemedByApplicantId} is not null`,
        ),
      );
    res.json(batchToApi(row, cnt!.v));
  },
);

router.get(
  "/admin/summit/sponsor-batches/:id/codes",
  async (req, res): Promise<void> => {
    const params = ListSponsorBatchCodesParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ message: "Invalid id" });
      return;
    }
    const rows = await db
      .select({
        code: sponsorCodesTable,
        applicantFirst: applicantsTable.firstName,
        applicantLast: applicantsTable.lastName,
      })
      .from(sponsorCodesTable)
      .leftJoin(
        applicantsTable,
        eq(sponsorCodesTable.redeemedByApplicantId, applicantsTable.id),
      )
      .where(eq(sponsorCodesTable.batchId, params.data.id))
      .orderBy(sponsorCodesTable.id);
    res.json(
      rows.map((r) => ({
        id: r.code.id,
        code: r.code.code,
        active: r.code.active,
        redeemed: r.code.redeemedByApplicantId != null,
        redeemedByApplicantId: r.code.redeemedByApplicantId,
        redeemedByName: r.applicantFirst
          ? `${r.applicantFirst} ${r.applicantLast}`
          : null,
        redeemedAt: r.code.redeemedAt?.toISOString() ?? null,
      })),
    );
  },
);

export default router;
