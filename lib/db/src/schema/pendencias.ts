import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const pendenciasTable = pgTable("pendencias", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const insertPendenciaSchema = createInsertSchema(pendenciasTable).omit(
  {
    createdAt: true,
  },
);
export type InsertPendencia = z.infer<typeof insertPendenciaSchema>;
export type Pendencia = typeof pendenciasTable.$inferSelect;
