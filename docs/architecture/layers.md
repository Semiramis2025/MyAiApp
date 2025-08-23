
# 📚 Layer-by-Layer Architecture Guide

This guide provides an in-depth exploration of each layer in the HydroTracker architecture, from the user interface down to data storage.

## 1️⃣ PWA Layer - Progressive Web App Foundation

### 🔧 Service Worker Implementation

**Location**: `client/public/sw.js`

The service worker is the backbone of HydroTracker's offline functionality:

#### Caching Strategies
```javascript
// Network-first for API requests with cache fallback
self.addEventListener('fetch', (event) => {
  if (event.request.url.includes('/api/')) {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          // Cache successful API responses
          if (response.status === 200) {
            const responseClone = response.clone();
            caches.open(API_CACHE).then(cache => {
              cache.put(event.request, responseClone);
            });
          }
          return response;
        })
        .catch(() => {
          // Fallback to cache when offline
          return caches.match(event.request);
        })
    );
  }
});
```

#### Background Sync for Offline Actions
- **Queue Management**: Stores water intake data when offline
- **Sync on Connection**: Automatically syncs when network returns
- **Conflict Resolution**: Handles data conflicts intelligently

#### Push Notification Handling
```javascript
self.addEventListener('push', (event) => {
  const data = event.data.json();
  const options = {
    body: data.body,
    icon: '/icons/icon-192x192.png',
    badge: '/icons/icon-96x96.png',
    actions: [
      {
        action: 'log-water',
        title: 'Log Water 💧',
        icon: '/icons/water-action.png'
      },
      {
        action: 'snooze',
        title: 'Remind Later ⏰'
      }
    ]
  };
  
  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});
```

### 📱 Installation & App Shell

**Web App Manifest**: `client/public/manifest.json`
- **App Identity**: Name, description, icons for all platforms
- **Installation Behavior**: Display mode, orientation, theme colors
- **App Shortcuts**: Quick actions accessible from home screen

**Installation Detection**: `client/src/hooks/use-pwa.tsx`
```typescript
export function usePWA() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setIsInstallable(true);
    };
    
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);
  
  const installApp = async () => {
    if (!deferredPrompt) return;
    
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      setIsInstallable(false);
      setDeferredPrompt(null);
    }
  };
  
  return { installApp, isInstallable, isInstalled };
}
```

## 2️⃣ Frontend Components Layer - React Architecture

### 🎨 Component Design System

**Base UI Components**: Built on Radix UI primitives with Tailwind CSS styling

#### Button Component Example
```typescript
// client/src/components/ui/button.tsx
const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline: "border border-input hover:bg-accent hover:text-accent-foreground",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "underline-offset-4 hover:underline text-primary"
      },
      size: {
        default: "h-10 py-2 px-4",
        sm: "h-9 px-3 rounded-md",
        lg: "h-11 px-8 rounded-md",
        icon: "h-10 w-10"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default"
    }
  }
);
```

### 💧 Feature Components

#### Hydration Progress Component
**Location**: `client/src/components/hydration-progress.tsx`

**Key Features**:
- **Circular Progress**: SVG-based progress ring with smooth animations
- **Real-time Updates**: Reflects current hydration status
- **Accessibility**: Screen reader friendly with proper ARIA labels
- **Responsive Design**: Adapts to different screen sizes

```typescript
export default function HydrationProgress({ current, goal }: HydrationProgressProps) {
  const percentage = Math.min((current / goal) * 100, 100);
  const circumference = 2 * Math.PI * 56;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;
  
  return (
    <Card className="w-full">
      <CardContent className="p-6">
        <div className="relative flex items-center justify-center mb-6">
          <svg className="transform -rotate-90 w-32 h-32" aria-hidden="true">
            <circle 
              cx="64" 
              cy="64" 
              r="56" 
              stroke="currentColor" 
              strokeWidth="8" 
              fill="none" 
              className="text-slate-200 dark:text-slate-600"
            />
            <circle 
              cx="64" 
              cy="64" 
              r="56" 
              stroke="hsl(var(--primary))" 
              strokeWidth="8" 
              fill="none" 
              strokeLinecap="round" 
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-500"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold text-primary" data-testid="text-percentage">
              {Math.round(percentage)}%
            </span>
            <span className="text-sm text-slate-600 dark:text-slate-400">Complete</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
```

#### Quick Add Buttons
**Voice Integration**: Speech recognition for hands-free water logging

```typescript
const handleVoiceInput = () => {
  if (!isListening) {
    startListening((result) => {
      const amount = parseVoiceInput(result);
      if (amount) {
        onAddWater(amount, 'voice');
      }
    });
  } else {
    stopListening();
  }
};
```

### 🚀 State Management Architecture

#### TanStack Query Implementation
```typescript
// client/src/hooks/use-hydration.tsx
export function useHydration() {
  const queryClient = useQueryClient();
  
  // Fetch today's water intake
  const { data: todayData } = useQuery({
    queryKey: ['water-intake', 'today'],
    queryFn: async () => {
      const response = await fetch('/api/water-intake/today');
      return response.json();
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
  
  // Add water intake mutation
  const addWaterMutation = useMutation({
    mutationFn: async (intake: { amount: number; type: string }) => {
      const response = await fetch('/api/water-intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(intake),
      });
      return response.json();
    },
    onSuccess: () => {
      // Invalidate and refetch water intake data
      queryClient.invalidateQueries({ queryKey: ['water-intake'] });
    },
    // Optimistic updates for instant UI feedback
    onMutate: async (newIntake) => {
      await queryClient.cancelQueries({ queryKey: ['water-intake', 'today'] });
      
      const previousData = queryClient.getQueryData(['water-intake', 'today']);
      
      queryClient.setQueryData(['water-intake', 'today'], (old: any) => ({
        ...old,
        totalAmount: (old?.totalAmount || 0) + newIntake.amount,
        intakes: [...(old?.intakes || []), {
          id: `temp-${Date.now()}`,
          ...newIntake,
          timestamp: new Date(),
        }],
      }));
      
      return { previousData };
    },
  });
  
  return {
    todayData,
    addWater: addWaterMutation.mutate,
    isLoading: addWaterMutation.isPending,
  };
}
```

## 3️⃣ API Layer - Express.js Backend

### 🛠️ Server Architecture

**Entry Point**: `server/index.ts`
```typescript
import express from 'express';
import { ViteDevServer } from 'vite';
import { setupRoutes } from './routes.js';
import { createViteServer } from './vite.js';

export async function createServer() {
  const app = express();
  
  // Middleware setup
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  
  // API routes
  setupRoutes(app);
  
  // Vite development server integration
  if (process.env.NODE_ENV === 'development') {
    const vite = await createViteServer();
    app.use(vite.ssrFixStacktrace);
    app.use(vite.middlewares);
  }
  
  return app;
}
```

### 🔌 RESTful API Design

**Routes Implementation**: `server/routes.ts`

#### Water Intake Endpoints
```typescript
// GET /api/water-intake/today
app.get('/api/water-intake/today', async (req, res) => {
  try {
    const userId = req.query.userId as string || 'default-user';
    const intakes = await storage.getWaterIntakesToday(userId);
    const totalAmount = intakes.reduce((sum, intake) => sum + intake.amount, 0);
    
    res.json({
      intakes,
      totalAmount,
      date: new Date().toISOString().split('T')[0]
    });
  } catch (error) {
    console.error('Error fetching today\'s water intake:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/water-intake
app.post('/api/water-intake', async (req, res) => {
  try {
    const data = insertWaterIntakeSchema.parse({
      ...req.body,
      userId: req.body.userId || 'default-user',
      timestamp: new Date()
    });
    
    const intake = await storage.createWaterIntake(data);
    
    console.log(`[express] Water intake logged: ${intake.amount}ml ${intake.type}`);
    res.status(201).json(intake);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid input', details: error.errors });
    }
    console.error('Error creating water intake:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});
```

#### Activity Tracking Endpoints
```typescript
// POST /api/activities
app.post('/api/activities', async (req, res) => {
  try {
    const data = insertActivitySchema.parse({
      ...req.body,
      userId: req.body.userId || 'default-user',
      startTime: new Date()
    });
    
    const activity = await storage.createActivity(data);
    res.status(201).json(activity);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid input', details: error.errors });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});
```

### 🔒 Data Validation

**Zod Schema Integration**: All API endpoints use Zod schemas for validation

```typescript
// shared/schema.ts
export const insertWaterIntakeSchema = createInsertSchema(waterIntakes).omit({
  id: true,
  timestamp: true,
});

export const insertActivitySchema = createInsertSchema(activities).omit({
  id: true,
  startTime: true,
  endTime: true,
});
```

## 4️⃣ Data Storage Layer - Database Architecture

### 🗄️ Storage Interface Design

**Abstract Storage Interface**: `server/storage.ts`

```typescript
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

### 💾 In-Memory Implementation

**Development Storage**: Fast, simple storage for development and testing

```typescript
export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private waterIntakes: Map<string, WaterIntake> = new Map();
  private activities: Map<string, Activity> = new Map();
  
  constructor() {
    this.initializeDefaultData();
  }
  
  private initializeDefaultData() {
    const defaultUser: User = {
      id: "default-user",
      username: "adventurer",
      dailyGoal: 2500,
      reminderInterval: 60,
      smartReminders: true,
      highContrast: false,
      createdAt: new Date()
    };
    this.users.set(defaultUser.id, defaultUser);
  }
  
  async getWaterIntakesToday(userId: string): Promise<WaterIntake[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const userIntakes = Array.from(this.waterIntakes.values())
      .filter(intake => intake.userId === userId);
    
    return userIntakes
      .filter(intake => intake.timestamp! >= today && intake.timestamp! < tomorrow)
      .sort((a, b) => b.timestamp!.getTime() - a.timestamp!.getTime());
  }
}
```

### 🔗 Database Schema Design

**PostgreSQL-Ready Schema**: `shared/schema.ts`

```typescript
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
  amount: integer("amount").notNull(),
  timestamp: timestamp("timestamp").defaultNow(),
  type: text("type").notNull().default("water"),
});

export const activities = pgTable("activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  type: text("type").notNull(),
  duration: integer("duration").notNull(),
  intensity: text("intensity").notNull(),
  temperature: decimal("temperature", { precision: 4, scale: 1 }),
  extraHydrationNeeded: integer("extra_hydration_needed").notNull().default(0),
  startTime: timestamp("start_time").defaultNow(),
  endTime: timestamp("end_time"),
});
```

### 🔄 Type Safety Integration

**Shared Types**: Generated from database schema

```typescript
export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type WaterIntake = typeof waterIntakes.$inferSelect;
export type InsertWaterIntake = typeof waterIntakes.$inferInsert;
export type Activity = typeof activities.$inferSelect;
export type InsertActivity = typeof activities.$inferInsert;
```

**Zod Validation Schemas**:
```typescript
export const insertUserSchema = createInsertSchema(users);
export const insertWaterIntakeSchema = createInsertSchema(waterIntakes).omit({
  id: true,
  timestamp: true,
});
export const insertActivitySchema = createInsertSchema(activities).omit({
  id: true,
  startTime: true,
  endTime: true,
});
```

## 🔄 Data Flow Between Layers

### Request Flow
```
1. User Action (React Component)
   ↓
2. API Call (TanStack Query)
   ↓
3. HTTP Request (Express Route)
   ↓
4. Validation (Zod Schema)
   ↓
5. Storage Operation (IStorage Interface)
   ↓
6. Data Persistence (MemStorage/PostgreSQL)
   ↓
7. Response (Type-safe JSON)
   ↓
8. UI Update (React State)
```

### Offline Flow
```
1. User Action (PWA Component)
   ↓
2. Service Worker Intercept
   ↓
3. Background Sync Queue
   ↓
4. Network Recovery Detection
   ↓
5. Automatic Sync (Queued Actions)
   ↓
6. Cache Invalidation
   ↓
7. UI Refresh (Latest Data)
```

This layered architecture ensures clear separation of concerns, type safety throughout the stack, and excellent developer experience while maintaining performance and scalability.
# 🏗️ HydroTracker Architecture Layers

A detailed breakdown of HydroTracker's layered architecture, designed for scalability, type safety, and offline-first functionality.

## 📋 Architecture Overview

```
┌─────────────────────────────────────────┐
│            FRONTEND LAYER               │
│                                         │
│  ┌─────────────┐ ┌─────────────────────┐│
│  │   React     │ │    PWA Features     ││
│  │ Components  │ │  Service Worker     ││
│  │             │ │  Push Notifications ││
│  └─────────────┘ └─────────────────────┘│
│                                         │
│  ┌─────────────┐ ┌─────────────────────┐│
│  │ TanStack    │ │   Tailwind CSS      ││
│  │ Query       │ │   + shadcn/ui       ││
│  └─────────────┘ └─────────────────────┘│
└─────────────────────────────────────────┘
                     │ HTTP/REST
┌─────────────────────────────────────────┐
│              API LAYER                  │
│                                         │
│  ┌─────────────┐ ┌─────────────────────┐│
│  │ Express.js  │ │   Zod Validation    ││
│  │ Routes      │ │   Type Safety       ││
│  └─────────────┘ └─────────────────────┘│
│                                         │
│  ┌─────────────┐ ┌─────────────────────┐│
│  │ Error       │ │   Middleware        ││
│  │ Handling    │ │   CORS & Security   ││
│  └─────────────┘ └─────────────────────┘│
└─────────────────────────────────────────┘
                     │ Repository
┌─────────────────────────────────────────┐
│           STORAGE LAYER                 │
│                                         │
│  ┌─────────────┐ ┌─────────────────────┐│
│  │ IStorage    │ │   Drizzle ORM       ││
│  │ Interface   │ │   + PostgreSQL      ││
│  └─────────────┘ └─────────────────────┘│
│                                         │
│  ┌─────────────┐ ┌─────────────────────┐│
│  │ Memory      │ │   Type Generation   ││
│  │ Storage     │ │   + Zod Schemas     ││
│  └─────────────┘ └─────────────────────┘│
└─────────────────────────────────────────┘
```

## 🎨 FRONTEND LAYER

### Core Technologies
- **React 18** with TypeScript for component architecture
- **Vite** for fast development and optimized production builds
- **Tailwind CSS** with custom design system
- **shadcn/ui** components built on Radix UI primitives

### Component Architecture

```typescript
// Base component structure
interface ComponentProps {
  children?: React.ReactNode;
  className?: string;
}

export default function Component({ children, className }: ComponentProps) {
  return (
    <div className={cn("base-styles", className)}>
      {children}
    </div>
  );
}
```

### Progressive Web App Features

#### Service Worker Implementation
```javascript
// client/public/sw.js
const CACHE_NAME = 'hydrotracker-v1';
const STATIC_FILES = [
  '/',
  '/static/js/bundle.js',
  '/static/css/main.css',
  '/manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(STATIC_FILES))
  );
});
```

#### Push Notifications
```typescript
// components/notification-manager.tsx
export default function NotificationManager() {
  const requestPermission = async () => {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      await subscribeToNotifications();
    }
  };
}
```

### State Management Strategy

#### Server State with TanStack Query
```typescript
// hooks/use-hydration.tsx
export function useHydration() {
  const queryClient = useQueryClient();

  const { data: todayIntake } = useQuery({
    queryKey: ['water-intake', 'today'],
    queryFn: () => api.getTodayIntake(),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const addWaterIntake = useMutation({
    mutationFn: api.addWaterIntake,
    onSuccess: () => {
      queryClient.invalidateQueries(['water-intake']);
    },
  });
}
```

#### Local State with React Hooks
```typescript
// components/hydration-progress.tsx
export default function HydrationProgress() {
  const [isAnimating, setIsAnimating] = useState(false);
  const { todayIntake, goal } = useHydration();
  
  const percentage = Math.min((todayIntake / goal) * 100, 100);
}
```

## 🔌 API LAYER

### Express.js Server Architecture

#### Route Organization
```typescript
// server/routes.ts
export async function registerRoutes(app: Express): Promise<Server> {
  // Water intake endpoints
  app.post('/api/water-intake', createWaterIntakeHandler);
  app.get('/api/water-intake/today', getTodayIntakeHandler);
  app.get('/api/water-intake/recent', getRecentIntakeHandler);
  
  // User management
  app.get('/api/user', getUserHandler);
  app.put('/api/user', updateUserHandler);
  
  // Activity tracking
  app.post('/api/activity', createActivityHandler);
  app.get('/api/activity/current', getCurrentActivityHandler);
}
```

### Validation with Zod

#### Schema-First API Design
```typescript
// shared/schema.ts
export const insertWaterIntakeSchema = createInsertSchema(waterIntakes).omit({
  id: true,
  timestamp: true,
});

export type InsertWaterIntake = z.infer<typeof insertWaterIntakeSchema>;
```

#### Request Validation
```typescript
// API route handler
app.post('/api/water-intake', async (req, res) => {
  try {
    const data = insertWaterIntakeSchema.parse({
      ...req.body,
      userId: req.body.userId || 'default-user',
      timestamp: new Date()
    });
    
    const intake = await storage.createWaterIntake(data);
    res.status(201).json(intake);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ 
        error: 'Invalid input', 
        details: error.errors 
      });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});
```

### Error Handling Strategy

#### Consistent Error Responses
```typescript
interface ApiError {
  error: string;
  details?: any;
  code?: string;
}

// Example error handling
if (error instanceof z.ZodError) {
  return res.status(400).json({
    error: 'Validation failed',
    details: error.errors,
    code: 'VALIDATION_ERROR'
  });
}
```

## 🗄️ STORAGE LAYER

### Repository Pattern Implementation

#### Storage Interface
```typescript
// server/storage.ts
export interface IStorage {
  // User management
  getUser(id: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined>;

  // Water intake CRUD
  createWaterIntake(intake: InsertWaterIntake): Promise<WaterIntake>;
  getWaterIntakesByUser(userId: string, limit?: number): Promise<WaterIntake[]>;
  getWaterIntakesToday(userId: string): Promise<WaterIntake[]>;
  deleteWaterIntake(id: string): Promise<boolean>;

  // Activity tracking
  createActivity(activity: InsertActivity): Promise<Activity>;
  getCurrentActivity(userId: string): Promise<Activity | undefined>;
}
```

### In-Memory Storage (Development)

#### MemStorage Implementation
```typescript
export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private waterIntakes: Map<string, WaterIntake> = new Map();
  private activities: Map<string, Activity> = new Map();

  async getWaterIntakesToday(userId: string): Promise<WaterIntake[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const userIntakes = Array.from(this.waterIntakes.values())
      .filter(intake => intake.userId === userId);

    return userIntakes
      .filter(intake => intake.timestamp! >= today && intake.timestamp! < tomorrow)
      .sort((a, b) => b.timestamp!.getTime() - a.timestamp!.getTime());
  }
}
```

### Database Schema (PostgreSQL Ready)

#### Drizzle Schema Definition
```typescript
// shared/schema.ts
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
  userId: varchar("user_id").notNull().references(() => users.id),
  amount: integer("amount").notNull(),
  type: text("type").notNull().default("water"),
  timestamp: timestamp("timestamp").defaultNow(),
});
```

## 🔄 Data Flow Architecture

### Request Lifecycle

```
1. CLIENT REQUEST
   ├─ User interaction (button click, form submit)
   ├─ TanStack Query mutation
   └─ HTTP request to API

2. API PROCESSING
   ├─ Route matching in Express
   ├─ Zod schema validation
   ├─ Business logic execution
   └─ Storage operation

3. STORAGE OPERATION
   ├─ Repository method call
   ├─ Data transformation
   ├─ Persistence (memory/database)
   └─ Return typed result

4. API RESPONSE
   ├─ Success/error handling
   ├─ JSON serialization
   └─ HTTP response with status

5. CLIENT UPDATE
   ├─ TanStack Query cache update
   ├─ Optimistic UI updates
   ├─ React re-render
   └─ User feedback
```

### Type Safety Flow

```typescript
// End-to-end type safety
Database Schema (Drizzle)
    ↓
TypeScript Types (Auto-generated)
    ↓
Zod Validation Schemas
    ↓
API Request/Response Types
    ↓
React Component Props
    ↓
UI Component Rendering
```

## 🚀 Scalability Considerations

### Horizontal Scaling
- **Stateless API**: No server-side sessions
- **Database Connection Pooling**: Ready for PostgreSQL
- **CDN-Ready Assets**: Static files optimized for CDN
- **Service Worker Caching**: Reduces server load

### Performance Optimizations
- **Lazy Loading**: Route-based code splitting
- **Query Optimization**: TanStack Query caching
- **Bundle Optimization**: Vite production builds
- **Image Optimization**: Progressive loading and WebP support

### Migration Path
```
Current: In-Memory Storage
    ↓
Phase 1: PostgreSQL + Drizzle ORM
    ↓
Phase 2: Redis Caching Layer
    ↓
Phase 3: Microservices Architecture
    ↓
Phase 4: Kubernetes Deployment
```

This layered architecture provides a solid foundation for HydroTracker's current needs while allowing for future growth and feature additions.
