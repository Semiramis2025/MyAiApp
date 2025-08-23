import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertWaterIntakeSchema, insertActivitySchema, insertUserSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  const DEFAULT_USER_ID = "default-user";

  // Water intake routes
  app.post("/api/water-intake", async (req, res) => {
    try {
      const data = insertWaterIntakeSchema.parse({
        ...req.body,
        userId: DEFAULT_USER_ID,
      });
      const intake = await storage.createWaterIntake(data);
      res.json(intake);
    } catch (error) {
      res.status(400).json({ error: "Invalid water intake data" });
    }
  });

  app.get("/api/water-intake/today", async (req, res) => {
    try {
      const intakes = await storage.getWaterIntakesToday(DEFAULT_USER_ID);
      const totalAmount = intakes.reduce((sum, intake) => sum + intake.amount, 0);
      res.json({ intakes, totalAmount });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch today's intake" });
    }
  });

  app.get("/api/water-intake/recent", async (req, res) => {
    try {
      const intakes = await storage.getWaterIntakesByUser(DEFAULT_USER_ID, 10);
      res.json(intakes);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch recent intakes" });
    }
  });

  app.delete("/api/water-intake/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteWaterIntake(req.params.id);
      if (deleted) {
        res.json({ success: true });
      } else {
        res.status(404).json({ error: "Water intake not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to delete water intake" });
    }
  });

  app.get("/api/water-intake/export", async (req, res) => {
    try {
      const { startDate, endDate } = req.query;
      const start = startDate ? new Date(startDate as string) : new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      const end = endDate ? new Date(endDate as string) : new Date();
      
      const intakes = await storage.getWaterIntakesByDateRange(DEFAULT_USER_ID, start, end);
      
      // Format as CSV
      const csvHeader = "Date,Time,Amount (ml),Type\n";
      const csvData = intakes.map(intake => {
        const date = intake.timestamp!.toLocaleDateString();
        const time = intake.timestamp!.toLocaleTimeString();
        return `${date},${time},${intake.amount},${intake.type}`;
      }).join("\n");

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=hydration-data.csv');
      res.send(csvHeader + csvData);
    } catch (error) {
      res.status(500).json({ error: "Failed to export data" });
    }
  });

  // User/Settings routes
  app.get("/api/user", async (req, res) => {
    try {
      const user = await storage.getUser(DEFAULT_USER_ID);
      if (user) {
        res.json(user);
      } else {
        res.status(404).json({ error: "User not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch user" });
    }
  });

  app.patch("/api/user", async (req, res) => {
    try {
      const updates = z.object({
        dailyGoal: z.number().optional(),
        reminderInterval: z.number().optional(),
        smartReminders: z.boolean().optional(),
        highContrast: z.boolean().optional(),
      }).parse(req.body);

      const user = await storage.updateUser(DEFAULT_USER_ID, updates);
      if (user) {
        res.json(user);
      } else {
        res.status(404).json({ error: "User not found" });
      }
    } catch (error) {
      res.status(400).json({ error: "Invalid user data" });
    }
  });

  // Activity routes
  app.post("/api/activity", async (req, res) => {
    try {
      const data = insertActivitySchema.parse({
        ...req.body,
        userId: DEFAULT_USER_ID,
      });
      const activity = await storage.createActivity(data);
      res.json(activity);
    } catch (error) {
      res.status(400).json({ error: "Invalid activity data" });
    }
  });

  app.get("/api/activity/current", async (req, res) => {
    try {
      const activity = await storage.getCurrentActivity(DEFAULT_USER_ID);
      res.json(activity || null);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch current activity" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
