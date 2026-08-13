import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";
import {
  RegisterBody,
  VerifyEmailBody,
  LoginBody,
  UpdateProfileBody,
} from "@workspace/api-zod";
import {
  hashPassword,
  verifyPassword,
  setSession,
  clearSession,
  requireAuth,
  toApiUser,
  generateVerificationCode,
} from "../lib/auth";

const router: IRouter = Router();

router.post("/auth/register", async (req, res): Promise<void> => {
  const parsed = RegisterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid input" });
    return;
  }
  const { name, email, phone, password } = parsed.data;
  const normalizedEmail = email.trim().toLowerCase();

  const [existing] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, normalizedEmail));
  if (existing) {
    res.status(400).json({ message: "This email is already registered" });
    return;
  }

  const code = generateVerificationCode();
  const [user] = await db
    .insert(usersTable)
    .values({
      name,
      email: normalizedEmail,
      phone,
      passwordHash: hashPassword(password),
      verificationCode: code,
    })
    .returning();

  req.log.info({ userId: user!.id }, "User registered, verification issued");
  // No email provider is connected yet, so the code is returned for the demo
  // flow. Wire a transactional email provider before production use.
  res.status(201).json({
    userId: user!.id,
    email: user!.email,
    demoCode: code,
  });
});

router.post("/auth/verify", async (req, res): Promise<void> => {
  const parsed = VerifyEmailBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid input" });
    return;
  }
  const normalizedEmail = parsed.data.email.trim().toLowerCase();
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, normalizedEmail));

  if (!user || !user.verificationCode || user.verificationCode !== parsed.data.code) {
    res.status(400).json({ message: "Invalid verification code" });
    return;
  }

  const [updated] = await db
    .update(usersTable)
    .set({ emailVerified: true, verificationCode: null })
    .where(eq(usersTable.id, user.id))
    .returning();

  setSession(res, user.id);
  res.json(toApiUser(updated!));
});

router.post("/auth/login", async (req, res): Promise<void> => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid input" });
    return;
  }
  const normalizedEmail = parsed.data.email.trim().toLowerCase();
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, normalizedEmail));

  if (!user || !verifyPassword(parsed.data.password.trim(), user.passwordHash)) {
    res.status(401).json({ message: "Invalid email or password" });
    return;
  }

  setSession(res, user.id);
  res.json(toApiUser(user));
});

router.post("/auth/logout", (_req, res): void => {
  clearSession(res);
  res.json({ message: "Logged out" });
});

router.get("/auth/me", requireAuth, (req, res): void => {
  res.json(toApiUser(req.user!));
});

router.patch("/auth/profile", requireAuth, async (req, res): Promise<void> => {
  const parsed = UpdateProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Invalid input" });
    return;
  }
  const [updated] = await db
    .update(usersTable)
    .set(parsed.data)
    .where(eq(usersTable.id, req.user!.id))
    .returning();
  res.json(toApiUser(updated!));
});

export default router;
