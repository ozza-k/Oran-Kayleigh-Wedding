import { Router, type IRouter } from "express";
import { db, guestbookTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import {
  ListGuestbookEntriesQueryParams,
  CreateGuestbookEntryBody,
  UpdateGuestbookEntryParams,
  UpdateGuestbookEntryBody,
  ListGuestbookEntriesResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/guestbook", async (req, res): Promise<void> => {
  const query = ListGuestbookEntriesQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const { guestName, isAdmin } = query.data;

  if (isAdmin) {
    const entries = await db
      .select()
      .from(guestbookTable)
      .orderBy(desc(guestbookTable.createdAt));
    res.json(ListGuestbookEntriesResponse.parse(entries));
    return;
  }

  if (guestName) {
    const entries = await db
      .select()
      .from(guestbookTable)
      .where(eq(guestbookTable.guestName, guestName));
    res.json(ListGuestbookEntriesResponse.parse(entries));
    return;
  }

  res.json([]);
});

router.post("/guestbook", async (req, res): Promise<void> => {
  const parsed = CreateGuestbookEntryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { guestName, message } = parsed.data;

  const [existing] = await db
    .select()
    .from(guestbookTable)
    .where(eq(guestbookTable.guestName, guestName));

  if (existing) {
    const [updated] = await db
      .update(guestbookTable)
      .set({ message })
      .where(eq(guestbookTable.guestName, guestName))
      .returning();
    res.status(201).json(updated);
    return;
  }

  const [entry] = await db.insert(guestbookTable).values({ guestName, message }).returning();
  res.status(201).json(entry);
});

router.put("/guestbook/:id", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateGuestbookEntryParams.safeParse({ id: parseInt(rawId, 10) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const body = UpdateGuestbookEntryBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [existing] = await db.select().from(guestbookTable).where(eq(guestbookTable.id, params.data.id));
  if (!existing) {
    res.status(404).json({ error: "Entry not found" });
    return;
  }

  if (existing.guestName !== body.data.guestName) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  const [updated] = await db
    .update(guestbookTable)
    .set({ message: body.data.message })
    .where(eq(guestbookTable.id, params.data.id))
    .returning();

  res.json(updated);
});

export default router;
