import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Seed data
  const existingScores = await storage.getScores();
  if (existingScores.length === 0) {
    await storage.createScore({ name: "SpaceAce", score: 5000 });
    await storage.createScore({ name: "StarDestroyer", score: 3500 });
    await storage.createScore({ name: "CosmicVoyager", score: 2000 });
  }
  
  app.get(api.scores.list.path, async (_req, res) => {
    const scores = await storage.getScores();
    res.json(scores);
  });

  app.post(api.scores.create.path, async (req, res) => {
    try {
      const input = api.scores.create.input.parse(req.body);
      const score = await storage.createScore(input);
      res.status(201).json(score);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  return httpServer;
}
