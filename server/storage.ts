import { type User, type InsertUser, type WaterIntake, type InsertWaterIntake, type Activity, type InsertActivity } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined>;

  // Water intake methods
  createWaterIntake(intake: InsertWaterIntake): Promise<WaterIntake>;
  getWaterIntakesByUser(userId: string, limit?: number): Promise<WaterIntake[]>;
  getWaterIntakesToday(userId: string): Promise<WaterIntake[]>;
  deleteWaterIntake(id: string): Promise<boolean>;
  getWaterIntakesByDateRange(userId: string, startDate: Date, endDate: Date): Promise<WaterIntake[]>;

  // Activity methods
  createActivity(activity: InsertActivity): Promise<Activity>;
  getActivitiesByUser(userId: string, limit?: number): Promise<Activity[]>;
  getCurrentActivity(userId: string): Promise<Activity | undefined>;
  updateActivity(id: string, updates: Partial<InsertActivity>): Promise<Activity | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private waterIntakes: Map<string, WaterIntake>;
  private activities: Map<string, Activity>;

  constructor() {
    this.users = new Map();
    this.waterIntakes = new Map();
    this.activities = new Map();

    // Create a default user for demo
    const defaultUser: User = {
      id: "default-user",
      username: "adventurer",
      dailyGoal: 2500,
      reminderInterval: 60,
      smartReminders: true,
      highContrast: false,
      createdAt: new Date(),
    };
    this.users.set(defaultUser.id, defaultUser);
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      id,
      username: insertUser.username,
      dailyGoal: insertUser.dailyGoal ?? 2500,
      reminderInterval: insertUser.reminderInterval ?? 60,
      smartReminders: insertUser.smartReminders ?? true,
      highContrast: insertUser.highContrast ?? false,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;

    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async createWaterIntake(insertIntake: InsertWaterIntake): Promise<WaterIntake> {
    const id = randomUUID();
    const intake: WaterIntake = {
      id,
      userId: insertIntake.userId,
      amount: insertIntake.amount,
      type: insertIntake.type ?? "water",
      timestamp: new Date(),
    };
    this.waterIntakes.set(id, intake);
    return intake;
  }

  async getWaterIntakesByUser(userId: string, limit?: number): Promise<WaterIntake[]> {
    const intakes = Array.from(this.waterIntakes.values())
      .filter((intake) => intake.userId === userId)
      .sort((a, b) => b.timestamp!.getTime() - a.timestamp!.getTime());
    
    return limit ? intakes.slice(0, limit) : intakes;
  }

  async getWaterIntakesToday(userId: string): Promise<WaterIntake[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return Array.from(this.waterIntakes.values())
      .filter((intake) => 
        intake.userId === userId && 
        intake.timestamp! >= today && 
        intake.timestamp! < tomorrow
      )
      .sort((a, b) => b.timestamp!.getTime() - a.timestamp!.getTime());
  }

  async deleteWaterIntake(id: string): Promise<boolean> {
    return this.waterIntakes.delete(id);
  }

  async getWaterIntakesByDateRange(userId: string, startDate: Date, endDate: Date): Promise<WaterIntake[]> {
    return Array.from(this.waterIntakes.values())
      .filter((intake) => 
        intake.userId === userId &&
        intake.timestamp! >= startDate &&
        intake.timestamp! <= endDate
      )
      .sort((a, b) => b.timestamp!.getTime() - a.timestamp!.getTime());
  }

  async createActivity(insertActivity: InsertActivity): Promise<Activity> {
    const id = randomUUID();
    const activity: Activity = {
      id,
      userId: insertActivity.userId,
      type: insertActivity.type,
      duration: insertActivity.duration,
      intensity: insertActivity.intensity,
      temperature: insertActivity.temperature ?? null,
      extraHydrationNeeded: insertActivity.extraHydrationNeeded ?? 0,
      startTime: new Date(),
      endTime: null,
    };
    this.activities.set(id, activity);
    return activity;
  }

  async getActivitiesByUser(userId: string, limit?: number): Promise<Activity[]> {
    const activities = Array.from(this.activities.values())
      .filter((activity) => activity.userId === userId)
      .sort((a, b) => b.startTime!.getTime() - a.startTime!.getTime());
    
    return limit ? activities.slice(0, limit) : activities;
  }

  async getCurrentActivity(userId: string): Promise<Activity | undefined> {
    return Array.from(this.activities.values())
      .find((activity) => activity.userId === userId && !activity.endTime);
  }

  async updateActivity(id: string, updates: Partial<InsertActivity>): Promise<Activity | undefined> {
    const activity = this.activities.get(id);
    if (!activity) return undefined;

    const updatedActivity = { ...activity, ...updates };
    this.activities.set(id, updatedActivity);
    return updatedActivity;
  }
}

export const storage = new MemStorage();
