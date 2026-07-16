import { boolean, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const demandasTable = pgTable("demandas", {
  id: text("id").primaryKey(),
  system: text("system").notNull(),
  systemId: text("system_id").notNull(),
  title: text("title").notNull(),
  deadline: text("deadline").notNull(),
  status: text("status").notNull(), // Vencida | Pendente | Concluída | Atrasada
  unread: boolean("unread").notNull().default(false),
  favorited: boolean("favorited").notNull().default(false),
  author: text("author").notNull(),
  entity: text("entity").notNull(),
  summary: text("summary").notNull(),
  channel: text("channel"),
  content: text("content"),
  dateReceived: text("date_received"),
  signatures: jsonb("signatures").$type<{ name: string; role: string }[]>(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const insertDemandaSchema = createInsertSchema(demandasTable).omit({
  createdAt: true,
});
export type InsertDemanda = z.infer<typeof insertDemandaSchema>;
export type Demanda = typeof demandasTable.$inferSelect;
