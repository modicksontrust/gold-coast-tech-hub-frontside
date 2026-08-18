import { Router, type IRouter } from "express";
import { desc, eq } from "drizzle-orm";
import {
  db,
  productsTable,
  partnersTable,
  newsItemsTable,
  teamMembersTable,
  contentBlocksTable,
  siteSettingsTable,
  newsletterSubscribersTable,
  contactMessagesTable,
} from "@workspace/db";
import {
  ListNewsQueryParams,
  GetNewsItemParams,
  SubscribeNewsletterBody,
  SubmitContactBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

export function newsToApi(n: typeof newsItemsTable.$inferSelect) {
  return {
    id: n.id,
    type: n.type,
    title: n.title,
    excerpt: n.excerpt,
    body: n.body,
    eventDate: n.eventDate,
    eventLocation: n.eventLocation,
    publishedAt: n.publishedAt.toISOString(),
  };
}

router.get("/settings", async (_req, res): Promise<void> => {
  const rows = await db.select().from(siteSettingsTable);
  const map: Record<string, string> = {};
  for (const r of rows) map[r.key] = r.value;
  res.json(map);
});

router.get("/products", async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(productsTable)
    .orderBy(productsTable.sortOrder);
  res.json(rows);
});

router.get("/partners", async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(partnersTable)
    .orderBy(partnersTable.sortOrder);
  res.json(rows);
});

router.get("/team", async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(teamMembersTable)
    .orderBy(teamMembersTable.sortOrder);
  res.json(rows);
});

router.get("/news", async (req, res): Promise<void> => {
  const parsed = ListNewsQueryParams.safeParse(req.query);
  const type = parsed.success ? parsed.data.type : undefined;
  const rows = await db
    .select()
    .from(newsItemsTable)
    .where(type ? eq(newsItemsTable.type, type) : undefined)
    .orderBy(desc(newsItemsTable.publishedAt));
  res.json(rows.map(newsToApi));
});

router.get("/news/:id", async (req, res): Promise<void> => {
  const params = GetNewsItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ message: "Invalid id" });
    return;
  }
  const [row] = await db
    .select()
    .from(newsItemsTable)
    .where(eq(newsItemsTable.id, params.data.id));
  if (!row) {
    res.status(404).json({ message: "News item not found" });
    return;
  }
  res.json(newsToApi(row));
});

router.get("/about", async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(contentBlocksTable)
    .orderBy(contentBlocksTable.sortOrder);
  res.json(rows.map((r) => ({ key: r.key, title: r.title, body: r.body })));
});

router.post("/newsletter/subscribe", async (req, res): Promise<void> => {
  const parsed = SubscribeNewsletterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid email" });
    return;
  }
  await db
    .insert(newsletterSubscribersTable)
    .values({
      email: parsed.data.email.trim().toLowerCase(),
      name: parsed.data.name,
    })
    .onConflictDoNothing();
  res.status(201).json({ message: "Subscribed to the newsletter" });
});

router.post("/contact", async (req, res): Promise<void> => {
  const parsed = SubmitContactBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid input" });
    return;
  }
  await db.insert(contactMessagesTable).values(parsed.data);
  res.status(201).json({ message: "Message received — we will get back to you" });
});

export default router;
