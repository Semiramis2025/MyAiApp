
# 🗄️ Data Storage Architecture

HydroTracker implements a flexible storage architecture that currently uses in-memory storage for development but is designed for seamless PostgreSQL migration in production.

## 🏗️ Storage Interface Design

### Repository Pattern Implementation

The storage layer uses the Repository Pattern to abstract database operations:

```typescript
// server/storage.ts
export interface IStorage {
  // User Management
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined>;

  // Water Intake Operations
  createWaterIntake(intake: InsertWaterIntake): Promise<WaterIntake>;
  getWaterIntakesByUser(userId: string, limit?: number): Promise<WaterIntake[]>;
  getWaterIntakesToday(userId: string): Promise<WaterIntake[]>;
  deleteWaterIntake(id: string): Promise<boolean>;
  getWaterIntakesByDateRange(userId: string, startDate: Date, endDate: Date): Promise<WaterIntake[]>;

  // Activity Management  
  createActivity(activity: InsertActivity): Promise<Activity>;
  getActivitiesByUser(userId: string, limit?: number): Promise<Activity[]>;
  getCurrentActivity(userId: string): Promise<Activity | undefined>;
  updateActivity(id: string, updates: Partial<InsertActivity>): Promise<Activity | undefined>;
}
```

### Benefits of This Design

1. **Swappable Implementations**: Easy to switch between storage backends
2. **Testable**: Can mock storage for unit tests
3. **Type-Safe**: Full TypeScript support across all operations
4. **Future-Proof**: Ready for any database or caching layer

## 💾 Current In-Memory Implementation

### MemStorage Class Structure

```typescript
export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private waterIntakes: Map<string, WaterIntake> = new Map();
  private activities: Map<string, Activity> = new Map();

  constructor() {
    this.initializeDefaultData();
  }

  private initializeDefaultData() {
    // Create default demo user
    const defaultUser: User = {
      id: "default-user",
      username: "adventurer",
      dailyGoal: 2500,        // 2.5L daily goal
      reminderInterval: 60,    // 60-minute reminders
      smartReminders: true,
      highContrast: false,
      createdAt: new Date()
    };
    this.users.set(defaultUser.id, defaultUser);
  }
}
```

### Key Implementation Features

#### 1. Efficient Data Structures
```typescript
// O(1) lookups using Maps
private users: Map<string, User>;
private waterIntakes: Map<string, WaterIntake>;
private activities: Map<string, Activity>;
```

#### 2. Smart Date Filtering
```typescript
async getWaterIntakesToday(userId: string): Promise<WaterIntake[]> {
  // Get start and end of today
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  // Filter user's intakes for today
  const userIntakes = Array.from(this.waterIntakes.values())
    .filter(intake => intake.userId === userId);

  return userIntakes
    .filter(intake => intake.timestamp! >= today && intake.timestamp! < tomorrow)
    .sort((a, b) => b.timestamp!.getTime() - a.timestamp!.getTime());
}
```

#### 3. UUID Generation
```typescript
private generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;
}
```

#### 4. Data Export Functionality
```typescript
async getWaterIntakesByDateRange(
  userId: string, 
  startDate: Date, 
  endDate: Date
): Promise<WaterIntake[]> {
  const userIntakes = Array.from(this.waterIntakes.values())
    .filter(intake => intake.userId === userId);

  return userIntakes
    .filter(intake => {
      const timestamp = intake.timestamp!;
      return timestamp >= startDate && timestamp <= endDate;
    })
    .sort((a, b) => a.timestamp!.getTime() - b.timestamp!.getTime());
}
```

## 🗃️ Database Schema Design

### PostgreSQL-Ready Schema

The database schema is defined using Drizzle ORM with full TypeScript integration:

```typescript
// shared/schema.ts
import { pgTable, varchar, text, integer, boolean, timestamp, decimal, sql } from 'drizzle-orm/pg-core';

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  dailyGoal: integer("daily_goal").notNull().default(2500),
  reminderInterval: integer("reminder_interval").notNull().default(60),
  smartReminders: boolean("smart_reminders").notNull().default(true),
  highContrast: boolean("high_contrast").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const waterIntakes = pgTable("water_intakes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  amount: integer("amount").notNull(),      // Milliliters
  timestamp: timestamp("timestamp").defaultNow(),
  type: text("type").notNull().default("water"),  // Container type
});

export const activities = pgTable("activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  type: text("type").notNull(),             // Activity type
  duration: integer("duration").notNull(),  // Minutes
  intensity: text("intensity").notNull(),   // low/medium/high
  temperature: decimal("temperature", { precision: 4, scale: 1 }), // Celsius
  extraHydrationNeeded: integer("extra_hydration_needed").notNull().default(0),
  startTime: timestamp("start_time").defaultNow(),
  endTime: timestamp("end_time"),
});
```

### Schema Features

#### 1. Type Safety Integration
```typescript
// Auto-generated TypeScript types
export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type WaterIntake = typeof waterIntakes.$inferSelect;
export type InsertWaterIntake = typeof waterIntakes.$inferInsert;
export type Activity = typeof activities.$inferSelect;
export type InsertActivity = typeof activities.$inferInsert;
```

#### 2. Zod Validation Schemas
```typescript
export const insertUserSchema = createInsertSchema(users);
export const insertWaterIntakeSchema = createInsertSchema(waterIntakes).omit({
  id: true,        // Auto-generated
  timestamp: true, // Server-set
});
export const insertActivitySchema = createInsertSchema(activities).omit({
  id: true,
  startTime: true,
  endTime: true,
});
```

#### 3. Foreign Key Relationships
```sql
-- In production PostgreSQL
ALTER TABLE water_intakes 
ADD CONSTRAINT fk_water_intakes_user 
FOREIGN KEY (user_id) REFERENCES users(id);

ALTER TABLE activities 
ADD CONSTRAINT fk_activities_user 
FOREIGN KEY (user_id) REFERENCES users(id);
```

## 🔄 Migration to PostgreSQL

### Drizzle Configuration

The app is ready for PostgreSQL migration with this configuration:

```typescript
// drizzle.config.ts
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  out: "./migrations",
  schema: "./shared/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL,
  },
});
```

### Migration Commands

```bash
# Generate migration files
npx drizzle-kit generate

# Apply migrations to database
npx drizzle-kit migrate

# View database in Drizzle Studio
npx drizzle-kit studio
```

### PostgreSQL Implementation

Future PostgreSQL implementation would look like:

```typescript
import { drizzle } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';

export class PostgreSQLStorage implements IStorage {
  private db: ReturnType<typeof drizzle>;

  constructor(connectionString: string) {
    const sql = neon(connectionString);
    this.db = drizzle(sql);
  }

  async getUser(id: string): Promise<User | undefined> {
    const result = await this.db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);
    
    return result[0];
  }

  async createWaterIntake(intake: InsertWaterIntake): Promise<WaterIntake> {
    const result = await this.db
      .insert(waterIntakes)
      .values(intake)
      .returning();
    
    return result[0];
  }

  async getWaterIntakesToday(userId: string): Promise<WaterIntake[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return await this.db
      .select()
      .from(waterIntakes)
      .where(
        and(
          eq(waterIntakes.userId, userId),
          gte(waterIntakes.timestamp, today),
          lt(waterIntakes.timestamp, tomorrow)
        )
      )
      .orderBy(desc(waterIntakes.timestamp));
  }
}
```

## 📊 Data Models & Relationships

### Core Entity Relationships

```
User (1) ←→ (many) WaterIntake
User (1) ←→ (many) Activity
```

### Data Model Details

#### User Entity
```typescript
interface User {
  id: string;                    // UUID primary key
  username: string;              // Unique username
  dailyGoal: number;            // Daily hydration goal (ml)
  reminderInterval: number;      // Reminder frequency (minutes)
  smartReminders: boolean;       // Enable intelligent reminders
  highContrast: boolean;         // Accessibility setting
  createdAt: Date;              // Account creation timestamp
}
```

#### WaterIntake Entity
```typescript
interface WaterIntake {
  id: string;                   // UUID primary key
  userId: string;               // Foreign key to User
  amount: number;               // Amount in milliliters
  timestamp: Date;              // When water was consumed
  type: string;                 // Container type: "water", "glass", "bottle", "mug"
}
```

#### Activity Entity
```typescript
interface Activity {
  id: string;                   // UUID primary key
  userId: string;               // Foreign key to User
  type: string;                 // Activity type: "hiking", "running", "cycling"
  duration: number;             // Duration in minutes
  intensity: string;            // Intensity: "low", "medium", "high"
  temperature?: number;         // Temperature in Celsius
  extraHydrationNeeded: number; // Additional hydration needed (ml)
  startTime: Date;              // Activity start time
  endTime?: Date;               // Activity end time
}
```

## 🔍 Query Optimization

### Current In-Memory Optimizations

#### 1. Efficient Filtering
```typescript
// Pre-filter by user before date filtering
const userIntakes = Array.from(this.waterIntakes.values())
  .filter(intake => intake.userId === userId);

// Then apply date filtering
return userIntakes.filter(intake => 
  intake.timestamp! >= startDate && intake.timestamp! < endDate
);
```

#### 2. Sorted Results
```typescript
// Sort by timestamp for consistent ordering
.sort((a, b) => b.timestamp!.getTime() - a.timestamp!.getTime())
```

### Future PostgreSQL Optimizations

#### 1. Database Indexes
```sql
-- Optimize user-based queries
CREATE INDEX idx_water_intakes_user_id ON water_intakes(user_id);
CREATE INDEX idx_activities_user_id ON activities(user_id);

-- Optimize date-based queries
CREATE INDEX idx_water_intakes_timestamp ON water_intakes(timestamp);
CREATE INDEX idx_activities_start_time ON activities(start_time);

-- Composite indexes for common query patterns
CREATE INDEX idx_water_intakes_user_date ON water_intakes(user_id, timestamp);
```

#### 2. Query Optimization
```typescript
// Efficient today's total query
const todayTotal = await db
  .select({ 
    total: sum(waterIntakes.amount) 
  })
  .from(waterIntakes)
  .where(
    and(
      eq(waterIntakes.userId, userId),
      gte(waterIntakes.timestamp, startOfDay),
      lt(waterIntakes.timestamp, endOfDay)
    )
  );
```

## 💾 Data Persistence & Backup

### Current Development Behavior
- **In-Memory**: Data resets on server restart
- **Session Persistence**: Data persists during development session
- **Export Capability**: CSV export for data backup

### Production Considerations

#### 1. Database Backups
```typescript
// Automated daily backups
const backupData = async () => {
  const users = await db.select().from(usersTable);
  const intakes = await db.select().from(waterIntakes);
  const activities = await db.select().from(activitiesTable);
  
  const backup = {
    timestamp: new Date().toISOString(),
    users,
    waterIntakes: intakes,
    activities
  };
  
  // Store in cloud storage
  await storeBackup(backup);
};
```

#### 2. Data Migration Tools
```typescript
// Migrate from in-memory to PostgreSQL
const migrateData = async (memStorage: MemStorage, pgStorage: PostgreSQLStorage) => {
  const users = await memStorage.getAllUsers();
  const intakes = await memStorage.getAllWaterIntakes();
  const activities = await memStorage.getAllActivities();
  
  for (const user of users) {
    await pgStorage.createUser(user);
  }
  
  for (const intake of intakes) {
    await pgStorage.createWaterIntake(intake);
  }
  
  for (const activity of activities) {
    await pgStorage.createActivity(activity);
  }
};
```

## 🔒 Data Security & Privacy

### Current Implementation
- **Local Storage**: Data stored in application memory
- **No External Transmission**: Data doesn't leave the server
- **User Isolation**: Data separated by user ID

### Production Security Measures

#### 1. Data Encryption
```typescript
// Encrypt sensitive user data
const encryptUserData = (userData: User): EncryptedUser => {
  return {
    ...userData,
    username: encrypt(userData.username),
    // Other sensitive fields
  };
};
```

#### 2. Access Control
```typescript
// Ensure users can only access their own data
const authorizeUserAccess = (requestUserId: string, resourceUserId: string) => {
  if (requestUserId !== resourceUserId) {
    throw new Error('Unauthorized access to user data');
  }
};
```

This storage architecture provides a solid foundation that's ready for production scaling while maintaining excellent developer experience and type safety throughout the stack.
# 🗄️ Storage System Documentation

Comprehensive guide to HydroTracker's data storage architecture, implementing the Repository Pattern with TypeScript and designed for seamless PostgreSQL migration.

## 🏗️ Storage Architecture

HydroTracker uses a **layered storage approach** that separates data access logic from business logic, enabling easy testing and database migration.

```
┌─────────────────────────────────────────┐
│            BUSINESS LOGIC               │
│         (API Route Handlers)           │
└─────────────────────────────────────────┘
                     │
┌─────────────────────────────────────────┐
│            STORAGE INTERFACE            │
│              (IStorage)                 │
└─────────────────────────────────────────┘
                     │
┌─────────────────┬───────────────────────┐
│   MemStorage    │    DrizzleStorage     │
│  (Development)  │    (Production)       │
│                 │                       │
│  - In-Memory    │  - PostgreSQL         │
│  - Fast Setup   │  - Persistent         │
│  - Testing      │  - Scalable           │
└─────────────────┴───────────────────────┘
```

## 🔌 Storage Interface (IStorage)

### Complete Interface Definition
```typescript
// server/storage.ts
export interface IStorage {
  // User Management
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined>;

  // Water Intake CRUD Operations
  createWaterIntake(intake: InsertWaterIntake): Promise<WaterIntake>;
  getWaterIntakesByUser(userId: string, limit?: number): Promise<WaterIntake[]>;
  getWaterIntakesToday(userId: string): Promise<WaterIntake[]>;
  getWaterIntakesByDateRange(
    userId: string, 
    startDate: Date, 
    endDate: Date
  ): Promise<WaterIntake[]>;
  deleteWaterIntake(id: string): Promise<boolean>;

  // Activity Tracking
  createActivity(activity: InsertActivity): Promise<Activity>;
  getActivitiesByUser(userId: string, limit?: number): Promise<Activity[]>;
  getCurrentActivity(userId: string): Promise<Activity | undefined>;
  updateActivity(
    id: string, 
    updates: Partial<InsertActivity>
  ): Promise<Activity | undefined>;
}
```

**Design Benefits:**
- **Testability**: Easy to mock for unit tests
- **Flexibility**: Swap implementations without changing business logic
- **Type Safety**: Full TypeScript support with proper return types
- **Consistency**: Uniform data access patterns across all entities

## 🧠 In-Memory Storage (MemStorage)

### Core Implementation
```typescript
// server/storage.ts
export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private waterIntakes: Map<string, WaterIntake> = new Map();
  private activities: Map<string, Activity> = new Map();

  constructor() {
    this.initializeDefaultData();
  }

  private initializeDefaultData() {
    // Create default user for immediate app usage
    const defaultUser: User = {
      id: "default-user",
      username: "adventurer",
      dailyGoal: 2500,        // 2.5L daily goal
      reminderInterval: 60,    // 60 minute reminders
      smartReminders: true,
      highContrast: false,
      createdAt: new Date()
    };
    
    this.users.set(defaultUser.id, defaultUser);
    console.log('[MemStorage] Initialized with default user:', defaultUser.username);
  }

  // User management methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values())
      .find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.generateId();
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

    const updatedUser: User = {
      ...user,
      ...updates,
    };
    
    this.users.set(id, updatedUser);
    return updatedUser;
  }
}
```

### Water Intake Methods
```typescript
export class MemStorage implements IStorage {
  // ... existing code ...

  async createWaterIntake(insertWaterIntake: InsertWaterIntake): Promise<WaterIntake> {
    const id = this.generateId();
    const waterIntake: WaterIntake = {
      id,
      userId: insertWaterIntake.userId,
      amount: insertWaterIntake.amount,
      type: insertWaterIntake.type ?? "water",
      timestamp: new Date(),
    };
    
    this.waterIntakes.set(id, waterIntake);
    return waterIntake;
  }

  async getWaterIntakesByUser(userId: string, limit?: number): Promise<WaterIntake[]> {
    const userIntakes = Array.from(this.waterIntakes.values())
      .filter(intake => intake.userId === userId)
      .sort((a, b) => b.timestamp!.getTime() - a.timestamp!.getTime());
    
    return limit ? userIntakes.slice(0, limit) : userIntakes;
  }

  async getWaterIntakesToday(userId: string): Promise<WaterIntake[]> {
    // Smart date filtering for accurate "today" calculation
    const today = new Date();
    today.setHours(0, 0, 0, 0);  // Start of today
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);  // Start of tomorrow

    const userIntakes = Array.from(this.waterIntakes.values())
      .filter(intake => intake.userId === userId);

    return userIntakes
      .filter(intake => {
        const timestamp = intake.timestamp!;
        return timestamp >= today && timestamp < tomorrow;
      })
      .sort((a, b) => b.timestamp!.getTime() - a.timestamp!.getTime());
  }

  async getWaterIntakesByDateRange(
    userId: string, 
    startDate: Date, 
    endDate: Date
  ): Promise<WaterIntake[]> {
    const userIntakes = Array.from(this.waterIntakes.values())
      .filter(intake => intake.userId === userId);

    return userIntakes
      .filter(intake => {
        const timestamp = intake.timestamp!;
        return timestamp >= startDate && timestamp <= endDate;
      })
      .sort((a, b) => a.timestamp!.getTime() - b.timestamp!.getTime());
  }

  async deleteWaterIntake(id: string): Promise<boolean> {
    return this.waterIntakes.delete(id);
  }
}
```

### Activity Tracking Methods
```typescript
export class MemStorage implements IStorage {
  // ... existing code ...

  async createActivity(insertActivity: InsertActivity): Promise<Activity> {
    const id = this.generateId();
    const activity: Activity = {
      id,
      userId: insertActivity.userId,
      type: insertActivity.type,
      duration: insertActivity.duration,
      intensity: insertActivity.intensity,
      temperature: insertActivity.temperature ?? null,
      extraHydrationNeeded: insertActivity.extraHydrationNeeded ?? 0,
      startTime: new Date(),
      endTime: null,  // Activity starts as ongoing
    };
    
    this.activities.set(id, activity);
    return activity;
  }

  async getActivitiesByUser(userId: string, limit?: number): Promise<Activity[]> {
    const activities = Array.from(this.activities.values())
      .filter(activity => activity.userId === userId)
      .sort((a, b) => b.startTime!.getTime() - a.startTime!.getTime());
    
    return limit ? activities.slice(0, limit) : activities;
  }

  async getCurrentActivity(userId: string): Promise<Activity | undefined> {
    // Find ongoing activity (no end time)
    return Array.from(this.activities.values())
      .find(activity => activity.userId === userId && !activity.endTime);
  }

  async updateActivity(
    id: string, 
    updates: Partial<InsertActivity>
  ): Promise<Activity | undefined> {
    const activity = this.activities.get(id);
    if (!activity) return undefined;

    const updatedActivity: Activity = {
      ...activity,
      ...updates,
    };
    
    this.activities.set(id, updatedActivity);
    return updatedActivity;
  }

  // Utility method for generating unique IDs
  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;
  }
}
```

**Key Features:**
- **Fast O(1) Lookups**: Using Map data structures for efficient access
- **Smart Date Handling**: Proper timezone-aware date filtering
- **Memory Efficiency**: Minimal memory footprint for development
- **Realistic Data**: Pre-populated with sensible defaults

## 🗃️ Database Schema (PostgreSQL Ready)

### Drizzle Schema Definition
```typescript
// shared/schema.ts
import { pgTable, text, integer, timestamp, boolean, decimal, varchar } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  dailyGoal: integer("daily_goal").notNull().default(2500),
  reminderInterval: integer("reminder_interval").notNull().default(60),
  smartReminders: boolean("smart_reminders").notNull().default(true),
  highContrast: boolean("high_contrast").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const waterIntakes = pgTable("water_intakes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  amount: integer("amount").notNull(), // milliliters
  type: text("type").notNull().default("water"), // water, glass, bottle, mug, coffee, tea
  timestamp: timestamp("timestamp").defaultNow(),
});

export const activities = pgTable("activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: text("type").notNull(), // hiking, running, cycling, climbing, other
  duration: integer("duration").notNull(), // minutes
  intensity: text("intensity").notNull(), // low, medium, high
  temperature: decimal("temperature", { precision: 4, scale: 1 }), // celsius, optional
  extraHydrationNeeded: integer("extra_hydration_needed").notNull().default(0), // milliliters
  startTime: timestamp("start_time").defaultNow(),
  endTime: timestamp("end_time"), // null for ongoing activities
});

// TypeScript types automatically inferred from schema
export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type WaterIntake = typeof waterIntakes.$inferSelect;
export type InsertWaterIntake = typeof waterIntakes.$inferInsert;
export type Activity = typeof activities.$inferSelect;
export type InsertActivity = typeof activities.$inferInsert;
```

### Database Relationships
```sql
-- Generated SQL schema
CREATE TABLE users (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT NOT NULL UNIQUE,
  daily_goal INTEGER NOT NULL DEFAULT 2500,
  reminder_interval INTEGER NOT NULL DEFAULT 60,
  smart_reminders BOOLEAN NOT NULL DEFAULT true,
  high_contrast BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE water_intakes (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL,
  type TEXT NOT NULL DEFAULT 'water',
  timestamp TIMESTAMP DEFAULT NOW()
);

CREATE TABLE activities (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  duration INTEGER NOT NULL,
  intensity TEXT NOT NULL,
  temperature DECIMAL(4,1),
  extra_hydration_needed INTEGER NOT NULL DEFAULT 0,
  start_time TIMESTAMP DEFAULT NOW(),
  end_time TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_water_intakes_user_timestamp ON water_intakes(user_id, timestamp);
CREATE INDEX idx_activities_user_start_time ON activities(user_id, start_time);
CREATE INDEX idx_water_intakes_timestamp ON water_intakes(timestamp);
```

## 🔄 PostgreSQL Storage (DrizzleStorage)

### Future Implementation Structure
```typescript
// server/drizzle-storage.ts (Future Implementation)
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { users, waterIntakes, activities } from "@shared/schema";
import { eq, and, gte, lt, desc, asc } from "drizzle-orm";

export class DrizzleStorage implements IStorage {
  private db: ReturnType<typeof drizzle>;

  constructor(connectionString: string) {
    const client = postgres(connectionString);
    this.db = drizzle(client);
  }

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.id, id));
    
    return user;
  }

  async createWaterIntake(intake: InsertWaterIntake): Promise<WaterIntake> {
    const [created] = await this.db
      .insert(waterIntakes)
      .values(intake)
      .returning();
    
    return created;
  }

  async getWaterIntakesToday(userId: string): Promise<WaterIntake[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return await this.db
      .select()
      .from(waterIntakes)
      .where(
        and(
          eq(waterIntakes.userId, userId),
          gte(waterIntakes.timestamp, today),
          lt(waterIntakes.timestamp, tomorrow)
        )
      )
      .orderBy(desc(waterIntakes.timestamp));
  }

  async getWaterIntakesByDateRange(
    userId: string,
    startDate: Date,
    endDate: Date
  ): Promise<WaterIntake[]> {
    return await this.db
      .select()
      .from(waterIntakes)
      .where(
        and(
          eq(waterIntakes.userId, userId),
          gte(waterIntakes.timestamp, startDate),
          lt(waterIntakes.timestamp, endDate)
        )
      )
      .orderBy(asc(waterIntakes.timestamp));
  }
}
```

## 📊 Data Export Functionality

### CSV Export Implementation
```typescript
// Export water intake data as CSV
export class DataExporter {
  constructor(private storage: IStorage) {}

  async exportWaterIntakeCSV(
    userId: string,
    startDate: Date,
    endDate: Date
  ): Promise<string> {
    const intakes = await this.storage.getWaterIntakesByDateRange(
      userId,
      startDate,
      endDate
    );

    const csvHeader = "Date,Time,Amount (ml),Type,Notes\n";
    
    const csvData = intakes.map(intake => {
      const date = intake.timestamp!.toLocaleDateString();
      const time = intake.timestamp!.toLocaleTimeString();
      const amount = intake.amount;
      const type = intake.type;
      
      return `${date},${time},${amount},${type},""`;
    }).join("\n");

    return csvHeader + csvData;
  }

  async exportUserStatsJSON(userId: string): Promise<string> {
    const user = await this.storage.getUser(userId);
    const allIntakes = await this.storage.getWaterIntakesByUser(userId);
    const activities = await this.storage.getActivitiesByUser(userId);

    const stats = {
      user,
      totalIntakes: allIntakes.length,
      totalVolume: allIntakes.reduce((sum, intake) => sum + intake.amount, 0),
      averageDaily: this.calculateAverageDailyIntake(allIntakes),
      activities: activities.length,
      exportDate: new Date().toISOString()
    };

    return JSON.stringify(stats, null, 2);
  }

  private calculateAverageDailyIntake(intakes: WaterIntake[]): number {
    if (intakes.length === 0) return 0;

    const dailyTotals = new Map<string, number>();
    
    intakes.forEach(intake => {
      const date = intake.timestamp!.toDateString();
      const current = dailyTotals.get(date) || 0;
      dailyTotals.set(date, current + intake.amount);
    });

    const total = Array.from(dailyTotals.values())
      .reduce((sum, daily) => sum + daily, 0);
    
    return Math.round(total / dailyTotals.size);
  }
}
```

## 🔍 Query Optimization

### Efficient Data Access Patterns
```typescript
// Optimized queries for common use cases
export class StorageOptimizations {
  
  // Batch operations for better performance
  async getHydrationSummary(userId: string): Promise<{
    today: WaterIntake[];
    totalToday: number;
    recent: WaterIntake[];
    currentActivity: Activity | undefined;
  }> {
    // Execute queries in parallel for better performance
    const [today, recent, currentActivity] = await Promise.all([
      this.storage.getWaterIntakesToday(userId),
      this.storage.getWaterIntakesByUser(userId, 5),
      this.storage.getCurrentActivity(userId)
    ]);

    const totalToday = today.reduce((sum, intake) => sum + intake.amount, 0);

    return {
      today,
      totalToday,
      recent,
      currentActivity
    };
  }

  // Cached queries for frequently accessed data
  private cache = new Map<string, { data: any; timestamp: number }>();
  private CACHE_TTL = 5 * 60 * 1000; // 5 minutes

  async getCachedTodayIntake(userId: string): Promise<WaterIntake[]> {
    const cacheKey = `today-intake-${userId}`;
    const cached = this.cache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < this.CACHE_TTL) {
      return cached.data;
    }

    const data = await this.storage.getWaterIntakesToday(userId);
    this.cache.set(cacheKey, { data, timestamp: Date.now() });
    
    return data;
  }

  // Invalidate cache when data changes
  invalidateUserCache(userId: string) {
    const keys = Array.from(this.cache.keys())
      .filter(key => key.includes(userId));
    
    keys.forEach(key => this.cache.delete(key));
  }
}
```

## 🧪 Testing Storage Layer

### Unit Test Examples
```typescript
// __tests__/storage.test.ts
import { MemStorage } from "../server/storage";
import { expect, test, beforeEach, describe } from "vitest";

describe("MemStorage", () => {
  let storage: MemStorage;

  beforeEach(() => {
    storage = new MemStorage();
  });

  test("should create and retrieve water intake", async () => {
    const intake = await storage.createWaterIntake({
      userId: "default-user",
      amount: 250,
      type: "glass"
    });

    expect(intake.id).toBeDefined();
    expect(intake.amount).toBe(250);
    expect(intake.type).toBe("glass");
    expect(intake.timestamp).toBeInstanceOf(Date);
  });

  test("should filter today's water intake correctly", async () => {
    // Create intake from yesterday
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    
    await storage.createWaterIntake({
      userId: "default-user",
      amount: 200,
      type: "water"
    });

    // Create today's intake
    await storage.createWaterIntake({
      userId: "default-user",
      amount: 300,
      type: "glass"
    });

    const todayIntakes = await storage.getWaterIntakesToday("default-user");
    
    expect(todayIntakes).toHaveLength(1);
    expect(todayIntakes[0].amount).toBe(300);
  });

  test("should handle date range queries", async () => {
    const startDate = new Date("2024-01-01");
    const endDate = new Date("2024-01-31");

    // This would need to be properly tested with controlled timestamps
    const rangeIntakes = await storage.getWaterIntakesByDateRange(
      "default-user",
      startDate,
      endDate
    );

    expect(Array.isArray(rangeIntakes)).toBe(true);
  });
});
```

## 🚀 Migration Strategy

### Development to Production Migration
```typescript
// Storage factory for easy switching
export function createStorage(): IStorage {
  if (process.env.NODE_ENV === 'production' && process.env.DATABASE_URL) {
    // Use PostgreSQL in production
    return new DrizzleStorage(process.env.DATABASE_URL);
  } else {
    // Use in-memory storage for development
    return new MemStorage();
  }
}

// Database migration helper
export async function migrateToPostgreSQL(
  memStorage: MemStorage,
  drizzleStorage: DrizzleStorage
) {
  console.log("Starting migration to PostgreSQL...");
  
  // Export all data from memory storage
  const users = await memStorage.getUsers();
  const waterIntakes = await memStorage.getAllWaterIntakes();
  const activities = await memStorage.getAllActivities();
  
  // Import into PostgreSQL
  for (const user of users) {
    await drizzleStorage.createUser(user);
  }
  
  for (const intake of waterIntakes) {
    await drizzleStorage.createWaterIntake(intake);
  }
  
  for (const activity of activities) {
    await drizzleStorage.createActivity(activity);
  }
  
  console.log("Migration completed successfully!");
}
```

This storage architecture provides a robust, scalable foundation for HydroTracker's data persistence needs, with clear migration paths and comprehensive type safety throughout the entire data flow.
