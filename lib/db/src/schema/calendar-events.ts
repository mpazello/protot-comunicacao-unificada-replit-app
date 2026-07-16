import { boolean, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const calendarEventsTable = pgTable("calendar_events", {
  id: text("id").primaryKey(),
  date: text("date").notNull(),
  system: text("system").notNull(),
  systemId: text("system_id").notNull(),
  status: text("status").notNull(), // Vencida | Pendente | Concluída
  isFavorite: boolean("is_favorite").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const insertCalendarEventSchema = createInsertSchema(
  calendarEventsTable,
).omit({
  createdAt: true,
});
export type InsertCalendarEvent = z.infer<typeof insertCalendarEventSchema>;
export type CalendarEvent = typeof calendarEventsTable.$inferSelect;
