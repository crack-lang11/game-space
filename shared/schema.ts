import { pgTable, text, serial, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const scores = pgTable("scores", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  score: integer("score").notNull(), // 1 for win, 0 for loss? Or maybe track wins. Let's just track wins/kills? The original game doesn't have a 'score', just win/loss. Let's make score = 1000 for win + bonus for health remaining?
  // Actually, let's just track "Wins" count if we had auth, but without auth, let's just make it a high score list based on remaining health * 10 or something.
});

export const insertScoreSchema = createInsertSchema(scores).pick({
  name: true,
  score: true,
});

export type Score = typeof scores.$inferSelect;
export type InsertScore = z.infer<typeof insertScoreSchema>;
