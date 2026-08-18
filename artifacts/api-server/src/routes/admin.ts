import { Router, type IRouter } from "express";
import { and, desc, eq, gte, ilike, or, sql, sum, count } from "drizzle-orm";
import {
  db,
  usersTable,
  membershipsTable,
  tiersTable,
  paymentsTable,
  bookingsTable,
  newsItemsTable,
  partnersTable,
  teamMembersTable,
  productsTable,
  contentBlocksTable,
  siteSettingsTable,
  newsletterSubscribersTable,
  contactMessagesTable,
} from "@workspace/db";
import {
  ListMembersQueryParams,
  UpdateMemberStatusParams,
  UpdateMemberStatusBody,
  CreateNewsItemBody,
  UpdateNewsItemParams,
  UpdateNewsItemBody,
  DeleteNewsItemParams,
  CreatePartnerBody,
  CreateTeamMemberBody,
  UpdateTeamMemberParams,
  UpdateTeamMemberBody,
  DeleteTeamMemberParams,
  UpdatePartnerParams,
  UpdatePartnerBody,
  DeletePartnerParams,
  UpdateProductParams,
  UpdateProductBody,
  UpdateAboutContentParams,
  UpdateAboutContentBody,
} from "@workspace/api-zod";
import { requireAdmin } from "../lib/auth";
import { newsToApi } from "./content";

const router: IRouter = Router();

router.use("/admin", requireAdmin);

router.get("/admin/stats", async (_req, res): Promise<void> => {
  const [members] = await db.select({ v: count() }).from(usersTable);
  const statusCounts = await db
    .select({ status: membershipsTable.status, v: count() })
    .from(membershipsTable)
    .groupBy(membershipsTable.status);
  const byStatus = Object.fromEntries(statusCounts.map((r) => [r.status, r.v]));
  const [pay] = await db
    .select({ total: sum(paymentsTable.amountNgn), v: count() })
    .from(paymentsTable)
    .where(eq(paymentsTable.status, "success"));
  const today = new Date().toISOString().slice(0, 10);
  const [upcoming] = await db
    .select({ v: count() })
    .from(bookingsTable)
    .where(
      and(gte(bookingsTable.date, today), eq(bookingsTable.status, "booked")),
    );
  const [subs] = await db
    .select({ v: count() })
    .from(newsletterSubscribersTable);

  res.json({
    totalMembers: members!.v,
    activeMembers: byStatus["active"] ?? 0,
    pendingMembers: byStatus["pending"] ?? 0,
    suspendedMembers: byStatus["suspended"] ?? 0,
    revenueNgn: Number(pay!.total ?? 0),
    paymentsCount: pay!.v,
    upcomingBookings: upcoming!.v,
    newsletterSubscribers: subs!.v,
  });
});

function memberRecord(row: {
  user: typeof usersTable.$inferSelect;
  membership: typeof membershipsTable.$inferSelect | null;
  tierName: string | null;
}) {
  return {
    id: row.user.id,
    name: row.user.name,
    email: row.user.email,
    phone: row.user.phone,
    membershipId: row.membership?.membershipId ?? null,
    tierName: row.tierName,
    status: row.membership?.status ?? "none",
    renewsAt: row.membership?.renewsAt?.toISOString() ?? null,
    createdAt: row.user.createdAt.toISOString(),
  };
}

router.get("/admin/members", async (req, res): Promise<void> => {
  const parsed = ListMembersQueryParams.safeParse(req.query);
  const q = parsed.success ? parsed.data.q : undefined;
  const status = parsed.success ? parsed.data.status : undefined;

  const rows = await db
    .select({
      user: usersTable,
      membership: membershipsTable,
      tierName: tiersTable.name,
    })
    .from(usersTable)
    .leftJoin(membershipsTable, eq(membershipsTable.userId, usersTable.id))
    .leftJoin(tiersTable, eq(membershipsTable.tierId, tiersTable.id))
    .where(
      q
        ? or(
            ilike(usersTable.name, `%${q}%`),
            ilike(usersTable.email, `%${q}%`),
            ilike(membershipsTable.membershipId, `%${q}%`),
          )
        : undefined,
    )
    .orderBy(desc(usersTable.createdAt));

  const records = rows
    .map(memberRecord)
    .filter((r) =>
      status ? r.status === status : true,
    );
  res.json(records);
});

router.patch("/admin/members/:id/status", async (req, res): Promise<void> => {
  const params = UpdateMemberStatusParams.safeParse(req.params);
  const body = UpdateMemberStatusBody.safeParse(req.body);
  if (!params.success || !body.success) {
    res.status(400).json({ message: "Invalid input" });
    return;
  }
  const [membership] = await db
    .select()
    .from(membershipsTable)
    .where(eq(membershipsTable.userId, params.data.id));
  if (!membership) {
    res.status(404).json({ message: "This user has no membership to update" });
    return;
  }
  const update: Partial<typeof membershipsTable.$inferInsert> = {};
  if (body.data.status) update.status = body.data.status;
  if (body.data.extendMonths) {
    const base = new Date(membership.renewsAt);
    base.setMonth(base.getMonth() + body.data.extendMonths);
    update.renewsAt = base;
  }
  if (Object.keys(update).length > 0) {
    await db
      .update(membershipsTable)
      .set(update)
      .where(eq(membershipsTable.id, membership.id));
  }

  const [row] = await db
    .select({
      user: usersTable,
      membership: membershipsTable,
      tierName: tiersTable.name,
    })
    .from(usersTable)
    .leftJoin(membershipsTable, eq(membershipsTable.userId, usersTable.id))
    .leftJoin(tiersTable, eq(membershipsTable.tierId, tiersTable.id))
    .where(eq(usersTable.id, params.data.id));
  res.json(memberRecord(row!));
});

router.get("/admin/payments", async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      payment: paymentsTable,
      userName: usersTable.name,
      membershipId: membershipsTable.membershipId,
    })
    .from(paymentsTable)
    .innerJoin(usersTable, eq(paymentsTable.userId, usersTable.id))
    .leftJoin(membershipsTable, eq(membershipsTable.userId, usersTable.id))
    .orderBy(desc(paymentsTable.createdAt));
  res.json(
    rows.map((r) => ({
      id: r.payment.id,
      userId: r.payment.userId,
      userName: r.userName,
      membershipId: r.membershipId,
      amountNgn: r.payment.amountNgn,
      description: r.payment.description,
      reference: r.payment.reference,
      status: r.payment.status,
      createdAt: r.payment.createdAt.toISOString(),
    })),
  );
});

router.get("/admin/messages", async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(contactMessagesTable)
    .orderBy(desc(contactMessagesTable.createdAt));
  res.json(
    rows.map((m) => ({ ...m, createdAt: m.createdAt.toISOString() })),
  );
});

router.get("/admin/subscribers", async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(newsletterSubscribersTable)
    .orderBy(desc(newsletterSubscribersTable.createdAt));
  res.json(
    rows.map((s) => ({ ...s, createdAt: s.createdAt.toISOString() })),
  );
});

router.post("/admin/news", async (req, res): Promise<void> => {
  const parsed = CreateNewsItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid input" });
    return;
  }
  const [row] = await db.insert(newsItemsTable).values(parsed.data).returning();
  res.status(201).json(newsToApi(row!));
});

router.patch("/admin/news/:id", async (req, res): Promise<void> => {
  const params = UpdateNewsItemParams.safeParse(req.params);
  const body = UpdateNewsItemBody.safeParse(req.body);
  if (!params.success || !body.success) {
    res.status(400).json({ message: "Invalid input" });
    return;
  }
  const [row] = await db
    .update(newsItemsTable)
    .set(body.data)
    .where(eq(newsItemsTable.id, params.data.id))
    .returning();
  if (!row) {
    res.status(404).json({ message: "News item not found" });
    return;
  }
  res.json(newsToApi(row));
});

router.delete("/admin/news/:id", async (req, res): Promise<void> => {
  const params = DeleteNewsItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ message: "Invalid id" });
    return;
  }
  await db.delete(newsItemsTable).where(eq(newsItemsTable.id, params.data.id));
  res.json({ message: "Deleted" });
});

router.post("/admin/team", async (req, res): Promise<void> => {
  const parsed = CreateTeamMemberBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid input" });
    return;
  }
  const [row] = await db.insert(teamMembersTable).values(parsed.data).returning();
  res.status(201).json(row);
});

router.patch("/admin/team/:id", async (req, res): Promise<void> => {
  const params = UpdateTeamMemberParams.safeParse(req.params);
  const body = UpdateTeamMemberBody.safeParse(req.body);
  if (!params.success || !body.success || Object.keys(body.data).length === 0) {
    res.status(400).json({ message: "Invalid input" });
    return;
  }
  const [row] = await db
    .update(teamMembersTable)
    .set(body.data)
    .where(eq(teamMembersTable.id, params.data.id))
    .returning();
  if (!row) {
    res.status(404).json({ message: "Team member not found" });
    return;
  }
  res.json(row);
});

router.delete("/admin/team/:id", async (req, res): Promise<void> => {
  const params = DeleteTeamMemberParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ message: "Invalid id" });
    return;
  }
  await db.delete(teamMembersTable).where(eq(teamMembersTable.id, params.data.id));
  res.json({ message: "Deleted" });
});

router.post("/admin/partners", async (req, res): Promise<void> => {
  const parsed = CreatePartnerBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid input" });
    return;
  }
  const [row] = await db.insert(partnersTable).values(parsed.data).returning();
  res.status(201).json(row);
});

router.patch("/admin/partners/:id", async (req, res): Promise<void> => {
  const params = UpdatePartnerParams.safeParse(req.params);
  const body = UpdatePartnerBody.safeParse(req.body);
  if (!params.success || !body.success) {
    res.status(400).json({ message: "Invalid input" });
    return;
  }
  const [row] = await db
    .update(partnersTable)
    .set(body.data)
    .where(eq(partnersTable.id, params.data.id))
    .returning();
  if (!row) {
    res.status(404).json({ message: "Partner not found" });
    return;
  }
  res.json(row);
});

router.delete("/admin/partners/:id", async (req, res): Promise<void> => {
  const params = DeletePartnerParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ message: "Invalid id" });
    return;
  }
  await db.delete(partnersTable).where(eq(partnersTable.id, params.data.id));
  res.json({ message: "Deleted" });
});

router.patch("/admin/products/:id", async (req, res): Promise<void> => {
  const params = UpdateProductParams.safeParse(req.params);
  const body = UpdateProductBody.safeParse(req.body);
  if (!params.success || !body.success) {
    res.status(400).json({ message: "Invalid input" });
    return;
  }
  const [row] = await db
    .update(productsTable)
    .set(body.data)
    .where(eq(productsTable.id, params.data.id))
    .returning();
  if (!row) {
    res.status(404).json({ message: "Product not found" });
    return;
  }
  res.json(row);
});

router.put("/admin/settings", async (req, res): Promise<void> => {
  const body = req.body;
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    res.status(400).json({ message: "Body must be a key-value object" });
    return;
  }
  const entries = Object.entries(body as Record<string, unknown>)
    .filter(([, v]) => typeof v === "string")
    .map(([key, value]) => ({ key, value: value as string }));
  if (entries.length === 0) {
    res.json({});
    return;
  }
  for (const entry of entries) {
    await db
      .insert(siteSettingsTable)
      .values(entry)
      .onConflictDoUpdate({ target: siteSettingsTable.key, set: { value: entry.value } });
  }
  const rows = await db.select().from(siteSettingsTable);
  const map: Record<string, string> = {};
  for (const r of rows) map[r.key] = r.value;
  res.json(map);
});

router.put("/admin/about/:key", async (req, res): Promise<void> => {
  const params = UpdateAboutContentParams.safeParse(req.params);
  const body = UpdateAboutContentBody.safeParse(req.body);
  if (!params.success || !body.success) {
    res.status(400).json({ message: "Invalid input" });
    return;
  }
  const [row] = await db
    .insert(contentBlocksTable)
    .values({ key: params.data.key, ...body.data })
    .onConflictDoUpdate({
      target: contentBlocksTable.key,
      set: body.data,
    })
    .returning();
  res.json({ key: row!.key, title: row!.title, body: row!.body });
});

export default router;
