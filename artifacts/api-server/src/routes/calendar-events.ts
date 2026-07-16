import { Router, type IRouter } from "express";
import { and, eq } from "drizzle-orm";
import { db, calendarEventsTable } from "@workspace/db";
import {
  ListCalendarEventsQueryParams,
  ListCalendarEventsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/calendar-events", async (req, res): Promise<void> => {
  const query = ListCalendarEventsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const conditions = [];
  if (query.data.system) conditions.push(eq(calendarEventsTable.system, query.data.system));
  if (query.data.status) conditions.push(eq(calendarEventsTable.status, query.data.status));
  if (query.data.isFavorite !== undefined) conditions.push(eq(calendarEventsTable.isFavorite, query.data.isFavorite));

  const rows = await db
    .select()
    .from(calendarEventsTable)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(calendarEventsTable.date);

  res.json(ListCalendarEventsResponse.parse(rows));
});

export default router;
