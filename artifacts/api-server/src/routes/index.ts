import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import membershipRouter from "./membership";
import contentRouter from "./content";
import adminRouter from "./admin";
import summitRouter from "./summit";
import adminSummitRouter from "./admin-summit";
import storageRouter from "./storage";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(membershipRouter);
router.use(contentRouter);
router.use(summitRouter);
router.use(adminSummitRouter);
router.use(adminRouter);
router.use(storageRouter);

export default router;
