import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const favoriteLogsTable = pgTable("favorite_logs", {
  id: text("id").primaryKey(),
  infoId: text("info_id").notNull(),
  type: text("type").notNull(), // informativo | demanda
  system: text("system").notNull(),
  systemId: text("system_id").notNull(),
  title: text("title").notNull(),
  userName: text("user_name").notNull(),
  date: text("date"),
  favoritedAt: timestamp("favorited_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const insertFavoriteLogSchema = createInsertSchema(
  favoriteLogsTable,
).omit({
  id: true,
  favoritedAt: true,
});
export type InsertFavoriteLog = z.infer<typeof insertFavoriteLogSchema>;
export type FavoriteLog = typeof favoriteLogsTable.$inferSelect;
