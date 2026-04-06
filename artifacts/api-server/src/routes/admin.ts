import { Router, type IRouter } from "express";
import { db, adminSettingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  UpdateAdminSettingsBody,
  GetAdminSettingsResponse,
  UpdateAdminSettingsResponse,
} from "@workspace/api-zod";

const SETTINGS_KEY = "global";

const router: IRouter = Router();

async function ensureSettings() {
  const [existing] = await db
    .select()
    .from(adminSettingsTable)
    .where(eq(adminSettingsTable.key, SETTINGS_KEY));

  if (!existing) {
    const [created] = await db
      .insert(adminSettingsTable)
      .values({ key: SETTINGS_KEY, songRequestsEnabled: true })
      .returning();
    return created;
  }

  return existing;
}

router.get("/admin/settings", async (req, res): Promise<void> => {
  const settings = await ensureSettings();
  res.json(GetAdminSettingsResponse.parse(settings));
});

router.put("/admin/settings", async (req, res): Promise<void> => {
  const parsed = UpdateAdminSettingsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  await ensureSettings();

  const [updated] = await db
    .update(adminSettingsTable)
    .set({ songRequestsEnabled: parsed.data.songRequestsEnabled })
    .where(eq(adminSettingsTable.key, SETTINGS_KEY))
    .returning();

  res.json(UpdateAdminSettingsResponse.parse(updated));
});

export default router;
