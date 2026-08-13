import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import membershipRouter from "./membership";
import contentRouter from "./content";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(membershipRouter);
router.use(contentRouter);
router.use(adminRouter);

export default router;
