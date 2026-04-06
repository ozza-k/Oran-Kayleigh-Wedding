import { Router, type IRouter } from "express";
import { VerifyPasscodeBody } from "@workspace/api-zod";

const GUEST_PASSCODE = "ORANKAYLEIGH2025";
const ADMIN_PASSCODE = "WEDDING_ADMIN_2025";

const router: IRouter = Router();

router.post("/auth/verify", async (req, res): Promise<void> => {
  const parsed = VerifyPasscodeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { passcode } = parsed.data;
  const upper = passcode.toUpperCase();

  if (upper === ADMIN_PASSCODE) {
    res.json({ valid: true, role: "admin" });
    return;
  }

  if (upper === GUEST_PASSCODE) {
    res.json({ valid: true, role: "guest" });
    return;
  }

  res.status(401).json({ error: "Invalid passcode" });
});

export default router;
