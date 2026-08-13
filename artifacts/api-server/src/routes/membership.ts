import { Router, type IRouter } from "express";
import crypto from "node:crypto";
import { desc, eq, sql } from "drizzle-orm";
import {
  db,
  tiersTable,
  membershipsTable,
  paymentsTable,
  bookingsTable,
} from "@workspace/db";
import {
  SubscribeMembershipBody,
  CreateBookingBody,
  CancelBookingParams,
} from "@workspace/api-zod";
import { requireAuth } from "../lib/auth";

const router: IRouter = Router();

router.get("/tiers", async (_req, res): Promise<void> => {
  const tiers = await db
    .select()
    .from(tiersTable)
    .orderBy(tiersTable.sortOrder);
  res.json(
    tiers.map((t) => ({
      id: t.id,
      name: t.name,
      priceNgn: t.priceNgn,
      periodMonths: t.periodMonths,
      description: t.description,
      features: t.features,
    })),
  );
});

function membershipToApi(
  m: typeof membershipsTable.$inferSelect,
  tierName: string,
) {
  return {
    id: m.id,
    membershipId: m.membershipId,
    tierId: m.tierId,
    tierName,
    status: m.status,
    startedAt: m.startedAt.toISOString(),
    renewsAt: m.renewsAt.toISOString(),
  };
}

router.get("/membership", requireAuth, async (req, res): Promise<void> => {
  const [row] = await db
    .select({ membership: membershipsTable, tierName: tiersTable.name })
    .from(membershipsTable)
    .innerJoin(tiersTable, eq(membershipsTable.tierId, tiersTable.id))
    .where(eq(membershipsTable.userId, req.user!.id));
  if (!row) {
    res.status(404).json({ message: "No membership yet" });
    return;
  }
  res.json(membershipToApi(row.membership, row.tierName));
});

async function nextMembershipId(): Promise<string> {
  const year = new Date().getFullYear();
  const [{ count }] = (await db
    .select({ count: sql<number>`count(*)::int` })
    .from(membershipsTable)) as [{ count: number }];
  return `GTH-${year}-${String(count + 1).padStart(5, "0")}`;
}

router.post(
  "/membership/subscribe",
  requireAuth,
  async (req, res): Promise<void> => {
    const parsed = SubscribeMembershipBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: "Invalid input" });
      return;
    }
    const [tier] = await db
      .select()
      .from(tiersTable)
      .where(eq(tiersTable.id, parsed.data.tierId));
    if (!tier) {
      res.status(400).json({ message: "Unknown membership tier" });
      return;
    }

    // Demo payment gateway: always succeeds. Replace with Paystack or
    // Flutterwave webhook-verified flow before production.
    const reference = `DEMO-${crypto.randomBytes(6).toString("hex").toUpperCase()}`;
    await db.insert(paymentsTable).values({
      userId: req.user!.id,
      amountNgn: tier.priceNgn,
      description: `${tier.name} membership (${tier.periodMonths} months)`,
      reference,
      status: "success",
    });

    const renewsAt = new Date();
    renewsAt.setMonth(renewsAt.getMonth() + tier.periodMonths);

    const [existing] = await db
      .select()
      .from(membershipsTable)
      .where(eq(membershipsTable.userId, req.user!.id));

    let membership;
    if (existing) {
      // Renewal / upgrade keeps the same Membership ID
      const base =
        existing.renewsAt > new Date() && existing.status === "active"
          ? new Date(existing.renewsAt)
          : new Date();
      base.setMonth(base.getMonth() + tier.periodMonths);
      [membership] = await db
        .update(membershipsTable)
        .set({ tierId: tier.id, status: "active", renewsAt: base })
        .where(eq(membershipsTable.id, existing.id))
        .returning();
    } else {
      [membership] = await db
        .insert(membershipsTable)
        .values({
          userId: req.user!.id,
          tierId: tier.id,
          membershipId: await nextMembershipId(),
          status: "active",
          renewsAt,
        })
        .returning();
    }

    req.log.info(
      { membershipId: membership!.membershipId, reference },
      "Membership activated",
    );
    res.status(201).json(membershipToApi(membership!, tier.name));
  },
);

router.get("/payments", requireAuth, async (req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(paymentsTable)
    .where(eq(paymentsTable.userId, req.user!.id))
    .orderBy(desc(paymentsTable.createdAt));
  res.json(
    rows.map((p) => ({
      id: p.id,
      userId: p.userId,
      amountNgn: p.amountNgn,
      description: p.description,
      reference: p.reference,
      status: p.status,
      createdAt: p.createdAt.toISOString(),
    })),
  );
});

function bookingToApi(b: typeof bookingsTable.$inferSelect) {
  return {
    id: b.id,
    userId: b.userId,
    date: b.date,
    slot: b.slot,
    space: b.space,
    status: b.status,
    createdAt: b.createdAt.toISOString(),
  };
}

router.get("/bookings", requireAuth, async (req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(bookingsTable)
    .where(eq(bookingsTable.userId, req.user!.id))
    .orderBy(desc(bookingsTable.date));
  res.json(rows.map(bookingToApi));
});

router.post("/bookings", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateBookingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid booking" });
    return;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(parsed.data.date)) {
    res.status(400).json({ message: "Date must be YYYY-MM-DD" });
    return;
  }
  const [booking] = await db
    .insert(bookingsTable)
    .values({ ...parsed.data, userId: req.user!.id })
    .returning();
  res.status(201).json(bookingToApi(booking!));
});

router.delete("/bookings/:id", requireAuth, async (req, res): Promise<void> => {
  const params = CancelBookingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ message: "Invalid id" });
    return;
  }
  const [updated] = await db
    .update(bookingsTable)
    .set({ status: "cancelled" })
    .where(eq(bookingsTable.id, params.data.id))
    .returning();
  if (!updated || updated.userId !== req.user!.id) {
    res.status(404).json({ message: "Booking not found" });
    return;
  }
  res.json({ message: "Booking cancelled" });
});

export default router;
