import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import demandasRouter from "./demandas";
import informativosRouter from "./informativos";
import calendarEventsRouter from "./calendar-events";
import certidaoRouter from "./certidao";
import logsRouter from "./logs";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(demandasRouter);
router.use(informativosRouter);
router.use(calendarEventsRouter);
router.use(certidaoRouter);
router.use(logsRouter);
router.use(dashboardRouter);

export default router;
