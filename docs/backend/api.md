
# 🛠️ API Design & Implementation

HydroTracker's RESTful API provides a clean, type-safe interface for hydration tracking, activity monitoring, and user management.

## 🌐 API Overview

### Base URL
- **Development**: `http://localhost:5000/api`
- **Production**: `https://your-replit-app.replit.dev/api`

### Architecture Principles
- **RESTful Design**: Standard HTTP methods and status codes
- **Type Safety**: Zod validation with TypeScript integration
- **Error Handling**: Consistent error responses
- **Performance**: Optimized queries with caching support

## 🗂️ API Endpoints

### User Management

#### Get Current User
```http
GET /api/user
```

**Response:**
```json
{
  "id": "default-user",
  "username": "adventurer", 
  "dailyGoal": 2500,
  "reminderInterval": 60,
  "smartReminders": true,
  "highContrast": false,
  "createdAt": "2024-01-01T12:00:00.000Z"
}
```

#### Update User Settings
```http
PUT /api/user
Content-Type: application/json

{
  "dailyGoal": 3000,
  "reminderInterval": 45,
  "smartReminders": true,
  "highContrast": false
}
```

**Response:** Updated user object

### Water Intake Tracking

#### Log Water Intake
```http
POST /api/water-intake
Content-Type: application/json

{
  "amount": 250,
  "type": "glass",
  "userId": "default-user"
}
```

**Request Schema:**
```typescript
{
  amount: number;      // Milliliters (required)
  type: string;        // Container type: "water", "glass", "bottle", "mug"
  userId?: string;     // User ID (optional, defaults to "default-user")
}
```

**Response:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "userId": "default-user",
  "amount": 250,
  "type": "glass",
  "timestamp": "2024-01-01T15:30:00.000Z"
}
```

#### Get Today's Water Intake
```http
GET /api/water-intake/today?userId=default-user
```

**Response:**
```json
{
  "intakes": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "userId": "default-user", 
      "amount": 250,
      "type": "glass",
      "timestamp": "2024-01-01T15:30:00.000Z"
    }
  ],
  "totalAmount": 1750,
  "date": "2024-01-01"
}
```

#### Get Recent Water Intake
```http
GET /api/water-intake/recent?userId=default-user&limit=10
```

**Response:** Array of water intake objects, sorted by timestamp (most recent first)

#### Delete Water Intake
```http
DELETE /api/water-intake/:id
```

**Response:**
```json
{
  "success": true,
  "message": "Water intake deleted successfully"
}
```

#### Get Water Intake by Date Range
```http
GET /api/water-intake/range?userId=default-user&startDate=2024-01-01&endDate=2024-01-07
```

**Response:** Array of water intake objects within the specified date range

### Activity Tracking

#### Log Activity
```http
POST /api/activities
Content-Type: application/json

{
  "type": "hiking",
  "duration": 120,
  "intensity": "medium",
  "temperature": 25.5,
  "userId": "default-user"
}
```

**Request Schema:**
```typescript
{
  type: string;              // Activity type: "hiking", "running", "cycling", etc.
  duration: number;          // Duration in minutes
  intensity: string;         // "low", "medium", "high"
  temperature?: number;      // Temperature in Celsius (optional)
  userId?: string;          // User ID (optional)
}
```

**Response:**
```json
{
  "id": "activity-uuid",
  "userId": "default-user",
  "type": "hiking", 
  "duration": 120,
  "intensity": "medium",
  "temperature": 25.5,
  "extraHydrationNeeded": 600,
  "startTime": "2024-01-01T10:00:00.000Z",
  "endTime": null
}
```

#### Get User Activities
```http
GET /api/activities?userId=default-user&limit=20
```

**Response:** Array of activity objects

#### Get Current Activity
```http
GET /api/activities/current?userId=default-user
```

**Response:** Current active activity or `null`

#### Update Activity
```http
PUT /api/activities/:id
Content-Type: application/json

{
  "endTime": "2024-01-01T12:00:00.000Z"
}
```

### Data Export

#### Export Water Intake Data
```http
GET /api/export/water-intake?userId=default-user&format=csv&startDate=2024-01-01&endDate=2024-01-31
```

**Response:** CSV file download
```csv
Date,Time,Amount (ml),Type
2024-01-01,15:30:00,250,glass
2024-01-01,17:45:00,500,bottle
```

## 🔒 Request/Response Validation

### Zod Schema Integration

All API endpoints use Zod schemas for validation:

```typescript
// Water intake validation
export const insertWaterIntakeSchema = createInsertSchema(waterIntakes).omit({
  id: true,
  timestamp: true,
});

// Activity validation  
export const insertActivitySchema = createInsertSchema(activities).omit({
  id: true,
  startTime: true,
  endTime: true,
});

// User update validation
export const updateUserSchema = insertUserSchema.partial().omit({
  id: true,
  createdAt: true,
});
```

### Error Handling

#### Validation Errors (400 Bad Request)
```json
{
  "error": "Invalid input",
  "details": [
    {
      "code": "invalid_type",
      "expected": "number",
      "received": "string",
      "path": ["amount"],
      "message": "Expected number, received string"
    }
  ]
}
```

#### Server Errors (500 Internal Server Error)
```json
{
  "error": "Internal server error",
  "message": "An unexpected error occurred"
}
```

#### Not Found Errors (404 Not Found)
```json
{
  "error": "Resource not found",
  "message": "Water intake with ID 'invalid-id' not found"
}
```

## 🚀 API Implementation Details

### Express.js Route Structure

```typescript
// server/routes.ts
export function setupRoutes(app: Express) {
  const storage = new MemStorage();

  // User routes
  app.get('/api/user', getUserHandler);
  app.put('/api/user', updateUserHandler);

  // Water intake routes
  app.post('/api/water-intake', createWaterIntakeHandler);
  app.get('/api/water-intake/today', getTodayWaterIntakeHandler);
  app.get('/api/water-intake/recent', getRecentWaterIntakeHandler);
  app.delete('/api/water-intake/:id', deleteWaterIntakeHandler);
  app.get('/api/water-intake/range', getWaterIntakeRangeHandler);

  // Activity routes
  app.post('/api/activities', createActivityHandler);
  app.get('/api/activities', getActivitiesHandler);
  app.get('/api/activities/current', getCurrentActivityHandler);
  app.put('/api/activities/:id', updateActivityHandler);

  // Export routes
  app.get('/api/export/water-intake', exportWaterIntakeHandler);
}
```

### Example Handler Implementation

```typescript
// Water intake creation handler
app.post('/api/water-intake', async (req, res) => {
  try {
    // Validate input with Zod
    const data = insertWaterIntakeSchema.parse({
      ...req.body,
      userId: req.body.userId || 'default-user',
      timestamp: new Date()
    });
    
    // Store in database
    const intake = await storage.createWaterIntake(data);
    
    // Log for debugging
    console.log(`[express] Water intake logged: ${intake.amount}ml ${intake.type}`);
    
    // Return created resource
    res.status(201).json(intake);
  } catch (error) {
    // Handle validation errors
    if (error instanceof z.ZodError) {
      return res.status(400).json({ 
        error: 'Invalid input', 
        details: error.errors 
      });
    }
    
    // Handle server errors
    console.error('Error creating water intake:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});
```

### Request Logging

All API requests are logged for debugging:

```typescript
// Example log output
3:25:00 PM [express] GET /api/water-intake/today 200 in 2ms :: {"intakes":[],"totalAmount":0}
3:25:01 PM [express] GET /api/user 200 in 1ms :: {"id":"default-user","username":"adventurer","daily…
3:25:01 PM [express] POST /api/water-intake 201 in 3ms :: {"id":"uuid","amount":250,"type":"glass"}
```

## 🔄 Data Flow

### Typical API Request Flow

1. **Client Request**: React component makes API call via TanStack Query
2. **Validation**: Request body validated against Zod schema
3. **Business Logic**: Handler processes the request
4. **Storage**: Data persisted via storage interface
5. **Response**: Type-safe response returned to client
6. **Cache Update**: Client cache updated with new data

### Error Flow

1. **Validation Error**: Zod validation fails → 400 Bad Request
2. **Storage Error**: Database operation fails → 500 Internal Server Error  
3. **Not Found**: Resource doesn't exist → 404 Not Found
4. **Client Handling**: TanStack Query handles errors gracefully

## 📊 Performance Considerations

### Caching Strategy
- **API Responses**: Cached by service worker for offline access
- **Query Results**: TanStack Query provides automatic caching
- **Static Data**: User preferences cached in localStorage

### Optimization Techniques
- **Pagination**: Large datasets returned with limit parameters
- **Date Filtering**: Efficient date-based queries
- **Selective Loading**: Only fetch required data fields
- **Background Updates**: TanStack Query refetches stale data

### Rate Limiting (Future Enhancement)
```typescript
// Example rate limiting implementation
const rateLimit = require('express-rate-limit');

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});

app.use('/api/', apiLimiter);
```

## 🔐 Security Considerations

### Input Validation
- All inputs validated with Zod schemas
- SQL injection prevention (when using PostgreSQL)
- XSS protection through proper data sanitization

### CORS Configuration
```typescript
// CORS setup for production
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
```

### Authentication (Future Enhancement)
```typescript
// JWT-based authentication example
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.sendStatus(401);
  }
  
  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};
```

This API design provides a solid foundation for the HydroTracker application with room for growth and enhancement as the application scales.
# 🔌 Backend API Documentation

Complete guide to HydroTracker's RESTful API, built with Express.js, TypeScript, and Zod validation for type-safe hydration tracking.

## 🏗️ API Architecture Overview

HydroTracker's API follows **RESTful conventions** with a focus on type safety, error handling, and clear data contracts.

```
┌─────────────────────────────────────────┐
│              API LAYER                  │
│                                         │
│  ┌─────────────┐ ┌─────────────────────┐│
│  │ Express.js  │ │   Route Handlers    ││
│  │ Server      │ │   + Middleware      ││
│  └─────────────┘ └─────────────────────┘│
│                                         │
│  ┌─────────────┐ ┌─────────────────────┐│
│  │ Zod Schema  │ │   Error Handling    ││
│  │ Validation  │ │   + CORS Support    ││
│  └─────────────┘ └─────────────────────┘│
└─────────────────────────────────────────┘
                     │
┌─────────────────────────────────────────┐
│           STORAGE LAYER                 │
│         Repository Pattern              │
└─────────────────────────────────────────┘
```

## 🛠️ Server Setup

### Express Server Configuration
```typescript
// server/index.ts
import express, { type Request, type Response } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic } from "./vite";

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware setup
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// CORS configuration for development
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    
    if (req.method === 'OPTIONS') {
      res.sendStatus(200);
    } else {
      next();
    }
  });
}

// Request logging middleware
app.use((req: Request, res: Response, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    const timestamp = new Date().toLocaleTimeString();
    
    console.log(
      `${timestamp} [express] ${req.method} ${req.path} ${res.statusCode} in ${duration}ms`
    );
  });
  
  next();
});

// Register API routes
registerRoutes(app).then(server => {
  // Setup Vite for development or static serving for production
  if (process.env.NODE_ENV === 'development') {
    setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const actualPort = server.address()?.port || PORT;
  console.log(`🚀 Server running on port ${actualPort}`);
  console.log(`📱 PWA available at http://localhost:${actualPort}`);
});
```

**Key Features:**
- **JSON Parsing**: 10MB limit for large requests
- **CORS Support**: Development-friendly headers
- **Request Logging**: Detailed timing and status logging
- **Error Handling**: Centralized error management

## 📋 API Endpoints

### Water Intake Management

#### Create Water Intake
```http
POST /api/water-intake
Content-Type: application/json

{
  "amount": 250,
  "type": "glass",
  "userId": "default-user"
}
```

**Implementation:**
```typescript
// server/routes.ts
app.post("/api/water-intake", async (req, res) => {
  try {
    // Validate input with Zod schema
    const data = insertWaterIntakeSchema.parse({
      ...req.body,
      userId: req.body.userId || 'default-user',
      timestamp: new Date()
    });
    
    // Store in database
    const intake = await storage.createWaterIntake(data);
    
    // Log successful creation
    console.log(`[express] Water intake logged: ${intake.amount}ml ${intake.type}`);
    
    // Return created resource
    res.status(201).json(intake);
  } catch (error) {
    // Handle validation errors
    if (error instanceof z.ZodError) {
      return res.status(400).json({ 
        error: 'Invalid input', 
        details: error.errors 
      });
    }
    
    // Handle server errors
    console.error('Error creating water intake:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});
```

**Response:**
```json
{
  "id": "1703123456789-abc123",
  "userId": "default-user",
  "amount": 250,
  "type": "glass",
  "timestamp": "2024-01-01T12:30:45.123Z"
}
```

#### Get Today's Water Intake
```http
GET /api/water-intake/today
```

**Implementation:**
```typescript
app.get("/api/water-intake/today", async (req, res) => {
  try {
    const userId = req.query.userId as string || 'default-user';
    const intakes = await storage.getWaterIntakesToday(userId);
    const totalAmount = intakes.reduce((sum, intake) => sum + intake.amount, 0);
    
    res.json({
      intakes,
      totalAmount,
      date: new Date().toISOString().split('T')[0],
      count: intakes.length
    });
  } catch (error) {
    console.error('Error fetching today\'s water intake:', error);
    res.status(500).json({ error: 'Failed to fetch today\'s intake' });
  }
});
```

**Response:**
```json
{
  "intakes": [
    {
      "id": "1703123456789-abc123",
      "userId": "default-user", 
      "amount": 250,
      "type": "glass",
      "timestamp": "2024-01-01T12:30:45.123Z"
    }
  ],
  "totalAmount": 1250,
  "date": "2024-01-01",
  "count": 5
}
```

#### Get Recent Water Intake
```http
GET /api/water-intake/recent?limit=10
```

**Implementation:**
```typescript
app.get("/api/water-intake/recent", async (req, res) => {
  try {
    const userId = req.query.userId as string || 'default-user';
    const limit = parseInt(req.query.limit as string) || 10;
    const intakes = await storage.getWaterIntakesByUser(userId, limit);
    
    res.json(intakes);
  } catch (error) {
    console.error('Error fetching recent intakes:', error);
    res.status(500).json({ error: 'Failed to fetch recent intakes' });
  }
});
```

#### Delete Water Intake
```http
DELETE /api/water-intake/:id
```

**Implementation:**
```typescript
app.delete("/api/water-intake/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const success = await storage.deleteWaterIntake(id);
    
    if (success) {
      res.json({ message: 'Water intake deleted successfully' });
    } else {
      res.status(404).json({ error: 'Water intake not found' });
    }
  } catch (error) {
    console.error('Error deleting water intake:', error);
    res.status(500).json({ error: 'Failed to delete water intake' });
  }
});
```

### User Management

#### Get User Profile
```http
GET /api/user
```

**Implementation:**
```typescript
app.get("/api/user", async (req, res) => {
  try {
    const userId = req.query.userId as string || 'default-user';
    const user = await storage.getUser(userId);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(user);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});
```

**Response:**
```json
{
  "id": "default-user",
  "username": "adventurer",
  "dailyGoal": 2500,
  "reminderInterval": 60,
  "smartReminders": true,
  "highContrast": false,
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

#### Update User Profile
```http
PUT /api/user
Content-Type: application/json

{
  "dailyGoal": 3000,
  "reminderInterval": 45,
  "smartReminders": true,
  "highContrast": false
}
```

**Implementation:**
```typescript
app.put("/api/user", async (req, res) => {
  try {
    const userId = req.query.userId as string || 'default-user';
    
    // Validate updates with partial schema
    const updates = updateUserSchema.parse(req.body);
    
    const updatedUser = await storage.updateUser(userId, updates);
    
    if (!updatedUser) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(updatedUser);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ 
        error: 'Invalid input', 
        details: error.errors 
      });
    }
    
    console.error('Error updating user:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});
```

### Activity Tracking

#### Create Activity
```http
POST /api/activity
Content-Type: application/json

{
  "type": "hiking",
  "duration": 120,
  "intensity": "medium",
  "temperature": 25.5,
  "extraHydrationNeeded": 750
}
```

**Implementation:**
```typescript
app.post("/api/activity", async (req, res) => {
  try {
    const data = insertActivitySchema.parse({
      ...req.body,
      userId: req.body.userId || 'default-user'
    });
    
    const activity = await storage.createActivity(data);
    
    console.log(`[express] Activity logged: ${activity.type} for ${activity.duration} minutes`);
    res.status(201).json(activity);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ 
        error: 'Invalid activity data', 
        details: error.errors 
      });
    }
    
    console.error('Error creating activity:', error);
    res.status(500).json({ error: 'Failed to create activity' });
  }
});
```

#### Get Current Activity
```http
GET /api/activity/current
```

**Implementation:**
```typescript
app.get("/api/activity/current", async (req, res) => {
  try {
    const userId = req.query.userId as string || 'default-user';
    const activity = await storage.getCurrentActivity(userId);
    
    if (!activity) {
      return res.status(404).json({ error: 'No active activity' });
    }
    
    res.json(activity);
  } catch (error) {
    console.error('Error fetching current activity:', error);
    res.status(500).json({ error: 'Failed to fetch current activity' });
  }
});
```

#### Update Activity
```http
PUT /api/activity/:id
Content-Type: application/json

{
  "endTime": "2024-01-01T14:30:00.000Z"
}
```

**Implementation:**
```typescript
app.put("/api/activity/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const updates = updateActivitySchema.parse(req.body);
    
    const updatedActivity = await storage.updateActivity(id, updates);
    
    if (!updatedActivity) {
      return res.status(404).json({ error: 'Activity not found' });
    }
    
    res.json(updatedActivity);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ 
        error: 'Invalid update data', 
        details: error.errors 
      });
    }
    
    console.error('Error updating activity:', error);
    res.status(500).json({ error: 'Failed to update activity' });
  }
});
```

## 🔒 Data Validation

### Zod Schema Definitions
```typescript
// shared/schema.ts
import { z } from "zod";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";

// Water intake validation
export const insertWaterIntakeSchema = createInsertSchema(waterIntakes, {
  amount: z.number().min(1).max(2000).describe("Amount in milliliters"),
  type: z.enum(["water", "glass", "bottle", "mug", "coffee", "tea"]).default("water"),
}).omit({
  id: true,
  timestamp: true,
});

export const updateWaterIntakeSchema = insertWaterIntakeSchema.partial();

// Activity validation
export const insertActivitySchema = createInsertSchema(activities, {
  type: z.enum(["hiking", "running", "cycling", "climbing", "other"]),
  duration: z.number().min(1).max(1440).describe("Duration in minutes"),
  intensity: z.enum(["low", "medium", "high"]),
  temperature: z.number().min(-50).max(60).optional().describe("Temperature in Celsius"),
  extraHydrationNeeded: z.number().min(0).max(5000).default(0),
}).omit({
  id: true,
  startTime: true,
  endTime: true,
});

export const updateActivitySchema = insertActivitySchema.partial().extend({
  endTime: z.date().optional(),
});

// User validation
export const insertUserSchema = createInsertSchema(users, {
  username: z.string().min(1).max(50),
  dailyGoal: z.number().min(500).max(10000).default(2500),
  reminderInterval: z.number().min(15).max(480).default(60),
  smartReminders: z.boolean().default(true),
  highContrast: z.boolean().default(false),
}).omit({
  id: true,
  createdAt: true,
});

export const updateUserSchema = insertUserSchema.partial();
```

### Validation Examples
```typescript
// Example validation usage
try {
  const validatedData = insertWaterIntakeSchema.parse({
    amount: 250,
    type: "glass",
    userId: "user-123"
  });
  // ✅ Data is valid and typed
} catch (error) {
  if (error instanceof z.ZodError) {
    console.log("Validation errors:", error.errors);
    // [
    //   {
    //     "code": "too_small",
    //     "minimum": 1,
    //     "type": "number",
    //     "inclusive": true,
    //     "exact": false,
    //     "message": "Number must be greater than or equal to 1",
    //     "path": ["amount"]
    //   }
    // ]
  }
}
```

## ⚠️ Error Handling

### Centralized Error Handler
```typescript
// Error handling middleware
interface ApiError {
  error: string;
  details?: any;
  code?: string;
  timestamp?: string;
}

const errorHandler = (error: any, req: Request, res: Response, next: NextFunction) => {
  const timestamp = new Date().toISOString();
  
  // Zod validation errors
  if (error instanceof z.ZodError) {
    return res.status(400).json({
      error: 'Validation failed',
      details: error.errors,
      code: 'VALIDATION_ERROR',
      timestamp
    });
  }
  
  // Custom API errors
  if (error.name === 'ApiError') {
    return res.status(error.statusCode || 500).json({
      error: error.message,
      code: error.code,
      timestamp
    });
  }
  
  // Database errors
  if (error.name === 'DatabaseError') {
    console.error('Database error:', error);
    return res.status(500).json({
      error: 'Database operation failed',
      code: 'DATABASE_ERROR',
      timestamp
    });
  }
  
  // Generic server errors
  console.error('Unhandled error:', error);
  res.status(500).json({
    error: 'Internal server error',
    code: 'INTERNAL_ERROR',
    timestamp
  });
};

app.use(errorHandler);
```

### Error Response Examples
```json
// Validation Error (400)
{
  "error": "Validation failed",
  "details": [
    {
      "code": "too_small",
      "minimum": 1,
      "type": "number",
      "message": "Number must be greater than or equal to 1",
      "path": ["amount"]
    }
  ],
  "code": "VALIDATION_ERROR",
  "timestamp": "2024-01-01T12:30:45.123Z"
}

// Not Found Error (404)
{
  "error": "User not found",
  "code": "NOT_FOUND",
  "timestamp": "2024-01-01T12:30:45.123Z"
}

// Server Error (500)
{
  "error": "Internal server error",
  "code": "INTERNAL_ERROR", 
  "timestamp": "2024-01-01T12:30:45.123Z"
}
```

## 📊 API Logging

### Request/Response Logging
```typescript
// Enhanced logging middleware
const apiLogger = (req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  const timestamp = new Date().toLocaleTimeString();
  
  // Log request
  console.log(`${timestamp} [express] ${req.method} ${req.path} - Request`);
  
  if (req.body && Object.keys(req.body).length > 0) {
    console.log(`${timestamp} [express] Request body:`, JSON.stringify(req.body, null, 2));
  }
  
  // Capture response
  const originalSend = res.send;
  res.send = function(data) {
    const duration = Date.now() - start;
    const responseBody = typeof data === 'string' ? data : JSON.stringify(data);
    
    console.log(
      `${timestamp} [express] ${req.method} ${req.path} ${res.statusCode} in ${duration}ms :: ${responseBody.substring(0, 200)}${responseBody.length > 200 ? '...' : ''}`
    );
    
    return originalSend.call(this, data);
  };
  
  next();
};
```

### Sample Log Output
```
3:25:00 PM [express] GET /api/water-intake/today - Request
3:25:00 PM [express] GET /api/water-intake/today 200 in 2ms :: {"intakes":[],"totalAmount":0,"date":"2024-01-01","count":0}

3:25:01 PM [express] POST /api/water-intake - Request
3:25:01 PM [express] Request body: {
  "amount": 250,
  "type": "glass",
  "userId": "default-user"
}
3:25:01 PM [express] POST /api/water-intake 201 in 5ms :: {"id":"1703123456789-abc123","userId":"default-user","amount":250,"type":"glass","timestamp":"2024-01-01T12:30:45.123Z"}
3:25:01 PM [express] Water intake logged: 250ml glass
```

## 🚀 Performance Considerations

### Response Time Optimization
- **In-Memory Storage**: O(1) lookups for development
- **Efficient Filtering**: Optimized date range queries
- **Minimal JSON**: Compact response payloads
- **Connection Pooling**: Ready for PostgreSQL scaling

### Caching Strategy
```typescript
// Simple in-memory cache for frequent queries
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

const getCachedResponse = (key: string) => {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }
  cache.delete(key);
  return null;
};

const setCachedResponse = (key: string, data: any) => {
  cache.set(key, { data, timestamp: Date.now() });
};
```

This API design provides a robust, type-safe foundation for HydroTracker's hydration tracking functionality with comprehensive error handling and clear data contracts.
