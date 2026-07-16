import { boolean, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

// Single-row table holding the current Certidão Liberatória status.
export const certidaoStatusTable = pgTable("certidao_status", {
  id: text("id").primaryKey(),
  valid: boolean("valid").notNull(),
  validUntil: text("valid_until").notNull(),
  statusLabel: text("status_label").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const insertCertidaoStatusSchema = createInsertSchema(
  certidaoStatusTable,
).omit({
  createdAt: true,
});
export type InsertCertidaoStatus = z.infer<typeof insertCertidaoStatusSchema>;
export type CertidaoStatusRow = typeof certidaoStatusTable.$inferSelect;
