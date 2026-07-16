import { boolean, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const informativosTable = pgTable("informativos", {
  id: text("id").primaryKey(),
  system: text("system").notNull(),
  systemId: text("system_id").notNull(),
  title: text("title").notNull(),
  date: text("date").notNull(),
  read: boolean("read").notNull().default(false),
  category: text("category").notNull(),
  content: text("content").notNull(),
  isFavorite: boolean("is_favorite").notNull().default(false),
  unidade: text("unidade"),
  demandante: text("demandante"),
  demandado: text("demandado"),
  responsavelAbertura: text("responsavel_abertura"),
  textoConclusao: text("texto_conclusao"),
  linkOrigem: text("link_origem"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const insertInformativoSchema = createInsertSchema(
  informativosTable,
).omit({
  createdAt: true,
});
export type InsertInformativo = z.infer<typeof insertInformativoSchema>;
export type Informativo = typeof informativosTable.$inferSelect;
