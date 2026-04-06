import { Router, type IRouter } from "express";
import { db, songsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import {
  CreateSongRequestBody,
  UpvoteSongParams,
  UpvoteSongBody,
  UnvoteSongParams,
  UnvoteSongBody,
  ListSongsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/songs", async (req, res): Promise<void> => {
  const songs = await db
    .select()
    .from(songsTable)
    .orderBy(desc(songsTable.upvotes), desc(songsTable.createdAt));
  res.json(ListSongsResponse.parse(songs));
});

router.post("/songs", async (req, res): Promise<void> => {
  const parsed = CreateSongRequestBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [song] = await db
    .insert(songsTable)
    .values({ ...parsed.data, upvotes: 0, upvotedBy: [] })
    .returning();
  res.status(201).json(song);
});

router.post("/songs/:id/upvote", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpvoteSongParams.safeParse({ id: parseInt(rawId, 10) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const body = UpvoteSongBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [existing] = await db.select().from(songsTable).where(eq(songsTable.id, params.data.id));
  if (!existing) {
    res.status(404).json({ error: "Song not found" });
    return;
  }

  const guestName = body.data.guestName;
  if (existing.upvotedBy.includes(guestName)) {
    res.json(existing);
    return;
  }

  const [updated] = await db
    .update(songsTable)
    .set({
      upvotes: existing.upvotes + 1,
      upvotedBy: [...existing.upvotedBy, guestName],
    })
    .where(eq(songsTable.id, params.data.id))
    .returning();

  res.json(updated);
});

router.post("/songs/:id/unvote", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UnvoteSongParams.safeParse({ id: parseInt(rawId, 10) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const body = UnvoteSongBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [existing] = await db.select().from(songsTable).where(eq(songsTable.id, params.data.id));
  if (!existing) {
    res.status(404).json({ error: "Song not found" });
    return;
  }

  const guestName = body.data.guestName;
  const newUpvotedBy = existing.upvotedBy.filter((n) => n !== guestName);

  const [updated] = await db
    .update(songsTable)
    .set({
      upvotes: Math.max(0, existing.upvotes - 1),
      upvotedBy: newUpvotedBy,
    })
    .where(eq(songsTable.id, params.data.id))
    .returning();

  res.json(updated);
});

export default router;
