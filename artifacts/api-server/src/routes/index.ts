import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import photosRouter from "./photos";
import songsRouter from "./songs";
import guestbookRouter from "./guestbook";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(photosRouter);
router.use(songsRouter);
router.use(guestbookRouter);
router.use(adminRouter);

export default router;
