import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const readLogsTable = pgTable("read_logs", {
  id: text("id").primaryKey(),
  infoId: text("info_id").notNull(),
  system: text("system").notNull(),
  systemId: text("system_id").notNull(),
  title: text("title").notNull(),
  date: text("date").notNull(),
  readAt: timestamp("read_at", { withTimezone: true }).notNull().defaultNow(),
  userName: text("user_name").notNull(),
});

export const insertReadLogSchema = createInsertSchema(readLogsTable).omit({
  id: true,
  readAt: true,
});
export type InsertReadLog = z.infer<typeof insertReadLogSchema>;
export type ReadLog = typeof readLogsTable.$inferSelect;
