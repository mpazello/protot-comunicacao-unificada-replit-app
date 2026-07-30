import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import demandasRouter from "./demandas";
import informativosRouter from "./informativos";
import calendarEventsRouter from "./calendar-events";
import certidaoRouter from "./certidao";
import logsRouter from "./logs";
import dashboardRouter from "./dashboard";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

// Public routes — no session required
router.use(healthRouter);
router.use(authRouter);

// All routes mounted below this line require an active session
router.use(requireAuth);
router.use(demandasRouter);
router.use(informativosRouter);
router.use(calendarEventsRouter);
router.use(certidaoRouter);
router.use(logsRouter);
router.use(dashboardRouter);

export default router;
