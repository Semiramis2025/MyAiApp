import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  dailyGoal: integer("daily_goal").notNull().default(2500), // in ml
  reminderInterval: integer("reminder_interval").notNull().default(60), // in minutes
  smartReminders: boolean("smart_reminders").notNull().default(true),
  highContrast: boolean("high_contrast").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const waterIntakes = pgTable("water_intakes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  amount: integer("amount").notNull(), // in ml
  timestamp: timestamp("timestamp").defaultNow(),
  type: text("type").notNull().default("water"), // water, glass, bottle, mug, etc.
});

export const activities = pgTable("activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  type: text("type").notNull(), // hiking, running, cycling, etc.
  duration: integer("duration").notNull(), // in minutes
  intensity: text("intensity").notNull(), // low, medium, high
  temperature: decimal("temperature", { precision: 4, scale: 1 }), // celsius
  extraHydrationNeeded: integer("extra_hydration_needed").notNull().default(0), // in ml
  startTime: timestamp("start_time").defaultNow(),
  endTime: timestamp("end_time"),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertWaterIntakeSchema = createInsertSchema(waterIntakes).omit({
  id: true,
  timestamp: true,
});

export const insertActivitySchema = createInsertSchema(activities).omit({
  id: true,
  startTime: true,
  endTime: true,
});

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type WaterIntake = typeof waterIntakes.$inferSelect;
export type InsertWaterIntake = z.infer<typeof insertWaterIntakeSchema>;
export type Activity = typeof activities.$inferSelect;
export type InsertActivity = z.infer<typeof insertActivitySchema>;
