import crypto from "node:crypto";
import { Router, type IRouter } from "express";
import { and, eq, or } from "drizzle-orm";
import {
  db,
  usersTable,
  applicantsTable,
  emergencyContactsTable,
  sponsorBatchesTable,
  sponsorCodesTable,
  cohortsTable,
  summitNotificationsTable,
} from "@workspace/db";
import {
  ValidateSponsorCodeBody,
  SubmitSummitApplicationBody,
} from "@workspace/api-zod";
import { hashPassword, requireAuth, setSession } from "../lib/auth";

const router: IRouter = Router();

async function findValidCode(code: string) {
  const [row] = await db
    .select({ code: sponsorCodesTable, batch: sponsorBatchesTable })
    .from(sponsorCodesTable)
    .innerJoin(
      sponsorBatchesTable,
      eq(sponsorCodesTable.batchId, sponsorBatchesTable.id),
    )
    .where(eq(sponsorCodesTable.code, code.trim().toUpperCase()));
  if (!row) return { error: "This sponsor code does not exist" as string };
  if (!row.batch.active || !row.code.active)
    return { error: "This sponsor code has been deactivated" };
  if (row.code.redeemedByApplicantId != null)
    return { error: "This sponsor code has already been used" };
  return { row };
}

router.post("/summit/sponsor-codes/validate", async (req, res) => {
  const parsed = ValidateSponsorCodeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid input" });
    return;
  }
  const result = await findValidCode(parsed.data.code);
  if ("error" in result) {
    res.json({ valid: false, sponsorName: null, message: result.error });
    return;
  }
  res.json({
    valid: true,
    sponsorName: result.row!.batch.sponsorName,
    message: null,
  });
});

router.post("/summit/apply", async (req, res): Promise<void> => {
  const parsed = SubmitSummitApplicationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid input. Please check the form." });
    return;
  }
  const data = parsed.data;
  if (!data.acceptedTerms) {
    res
      .status(400)
      .json({ message: "You must accept the Terms & Conditions to apply" });
    return;
  }
  if (data.emergencyContacts.length < 2) {
    res
      .status(400)
      .json({ message: "At least 2 emergency contacts are required" });
    return;
  }
  const email = data.email.trim().toLowerCase();
  const phone = data.phone.trim();

  // Duplicate email/phone across applicants and user accounts
  const [dupApplicant] = await db
    .select({ id: applicantsTable.id })
    .from(applicantsTable)
    .where(or(eq(applicantsTable.email, email), eq(applicantsTable.phone, phone)));
  if (dupApplicant) {
    res.status(400).json({
      message: "An application with this email or phone number already exists",
    });
    return;
  }
  const [dupUser] = await db
    .select({ id: usersTable.id })
    .from(usersTable)
    .where(eq(usersTable.email, email));
  if (dupUser) {
    res.status(400).json({
      message: "This email is already registered. Please log in instead.",
    });
    return;
  }

  // Sponsor code (required for sponsored applicants)
  let sponsorCodeId: number | null = null;
  if (data.sponsorshipType === "sponsored") {
    if (!data.sponsorCode) {
      res
        .status(400)
        .json({ message: "A sponsor code is required for sponsored applicants" });
      return;
    }
    const result = await findValidCode(data.sponsorCode);
    if ("error" in result) {
      res.status(400).json({ message: result.error! });
      return;
    }
    sponsorCodeId = result.row!.code.id;
  }

  const created = await db.transaction(async (tx) => {
    const [user] = await tx
      .insert(usersTable)
      .values({
        name: `${data.firstName} ${data.lastName}`,
        email,
        phone,
        passwordHash: hashPassword(data.password),
        role: "applicant",
        emailVerified: true,
      })
      .returning();

    const [applicant] = await tx
      .insert(applicantsTable)
      .values({
        userId: user!.id,
        firstName: data.firstName,
        lastName: data.lastName,
        email,
        phone,
        state: data.state,
        deliveryAddress: data.deliveryAddress,
        age: data.age,
        gender: data.gender,
        educationLevel: data.educationLevel,
        techExposure: data.techExposure,
        portraitPath: data.portraitPath,
        bio: data.bio,
        cvPath: data.cvPath,
        areaOfInterest: data.areaOfInterest,
        bankName: data.bankName,
        bankAccountName: data.bankAccountName,
        bankAccountNumber: data.bankAccountNumber,
        medicalCondition: data.medicalCondition?.trim() || "None",
        allergies: data.allergies?.trim() || "None",
        sponsorshipType: data.sponsorshipType,
        sponsorCodeId,
        howDidYouHear: data.howDidYouHear ?? null,
        acceptedTermsAt: new Date(),
        status: "pending_review",
      })
      .returning();

    await tx.insert(emergencyContactsTable).values(
      data.emergencyContacts.map((c) => ({
        applicantId: applicant!.id,
        name: c.name,
        relationship: c.relationship,
        phone: c.phone,
      })),
    );

    if (sponsorCodeId != null) {
      // Single-use redemption: guard against a concurrent redeem
      const redeemed = await tx
        .update(sponsorCodesTable)
        .set({ redeemedByApplicantId: applicant!.id, redeemedAt: new Date() })
        .where(
          and(
            eq(sponsorCodesTable.id, sponsorCodeId),
            eq(sponsorCodesTable.active, true),
          ),
        )
        .returning();
      if (
        redeemed.length === 0 ||
        redeemed[0]!.redeemedByApplicantId !== applicant!.id
      ) {
        throw Object.assign(new Error("Sponsor code already used"), {
          statusCode: 400,
        });
      }
    }

    // Stubbed confirmation notification (no provider connected yet)
    await tx.insert(summitNotificationsTable).values({
      applicantId: applicant!.id,
      channel: "email",
      subject: "Summit application received",
      body: `Hi ${data.firstName}, your application to the Niger Delta Tech & Innovation Summit has been received and is pending review. Reference: SUMMIT-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
    });

    return { user: user!, applicant: applicant! };
  });

  // Log the new applicant account in so they land signed-in
  setSession(res, created.user.id);

  res.status(201).json({
    applicantId: created.applicant.id,
    status: created.applicant.status,
    message:
      "Application received. You can sign in with your email and password to track your status.",
  });
});

router.get(
  "/summit/my-application",
  requireAuth,
  async (req, res): Promise<void> => {
    const [row] = await db
      .select({
        applicant: applicantsTable,
        sponsorName: sponsorBatchesTable.sponsorName,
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
      .leftJoin(cohortsTable, eq(applicantsTable.cohortId, cohortsTable.id))
      .where(eq(applicantsTable.userId, req.user!.id));
    if (!row) {
      res.status(404).json({ message: "No application found for this account" });
      return;
    }
    res.json({
      applicantId: row.applicant.id,
      firstName: row.applicant.firstName,
      lastName: row.applicant.lastName,
      status: row.applicant.status,
      sponsorshipType: row.applicant.sponsorshipType,
      sponsorName: row.sponsorName ?? null,
      cohortName: row.cohortName ?? null,
      reviewNote: row.applicant.reviewNote ?? null,
      submittedAt: row.applicant.createdAt.toISOString(),
    });
  },
);

export default router;
