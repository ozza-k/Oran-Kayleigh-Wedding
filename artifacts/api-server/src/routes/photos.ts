import { Router, type IRouter } from "express";
import { db, photosTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import {
  CreatePhotoBody,
  DeletePhotoParams,
  ListPhotosResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/photos", async (req, res): Promise<void> => {
  const photos = await db
    .select()
    .from(photosTable)
    .orderBy(desc(photosTable.createdAt));
  res.json(ListPhotosResponse.parse(photos));
});

router.post("/photos", async (req, res): Promise<void> => {
  const parsed = CreatePhotoBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [photo] = await db.insert(photosTable).values(parsed.data).returning();
  res.status(201).json(photo);
});

router.delete("/photos/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeletePhotoParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  await db.delete(photosTable).where(eq(photosTable.id, params.data.id));
  res.sendStatus(204);
});

export default router;
