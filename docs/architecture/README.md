
# 🏗️ HydroTracker Architecture Overview

HydroTracker is built as a modern Progressive Web App (PWA) using a layered architecture that prioritizes performance, accessibility, and offline functionality.

## 🎯 System Architecture

```
┌─────────────────────────────────────────┐
│              CLIENT LAYER               │
│  React 18 + TypeScript + Tailwind CSS  │
│         PWA Features + Offline          │
└─────────────────┬───────────────────────┘
                  │ HTTP/REST API
┌─────────────────▼───────────────────────┐
│               API LAYER                 │
│      Express.js + TypeScript + Zod     │
│         RESTful Endpoints               │
└─────────────────┬───────────────────────┘
                  │ Storage Interface
┌─────────────────▼───────────────────────┐
│            DATA STORAGE LAYER           │
│     In-Memory (Dev) → PostgreSQL        │
│      Drizzle ORM + Type Safety         │
└─────────────────────────────────────────┘
```

## 🔄 Data Flow Architecture

```
User Action → React Component → API Call → Storage → Database
    ↑                                                    │
    └──────── PWA Cache ← Service Worker ←──────────────┘
```

## 📱 Progressive Web App Features

### Core PWA Capabilities
- **🔧 Installable**: Native app-like installation on mobile devices
- **⚡ Offline-First**: Full functionality without internet connection
- **🔔 Push Notifications**: Smart hydration reminders
- **📱 Native Feel**: App shortcuts and home screen integration
- **🎨 Responsive**: Mobile-first design with touch optimization

### Technical Implementation
- **Service Worker**: Handles caching, offline sync, and push notifications
- **Web App Manifest**: Defines app metadata and installation behavior
- **App Shell**: Core app structure cached for instant loading
- **Background Sync**: Queues actions when offline, syncs when online

## 🧩 Component Architecture

### Frontend Components
```
App.tsx
├── PWA Components
│   ├── PWAInstallPrompt
│   ├── OfflineIndicator
│   └── NotificationManager
├── Feature Components
│   ├── HydrationProgress
│   ├── ActivityTracker
│   ├── QuickAddButtons
│   └── RecentIntake
└── UI Components (shadcn/ui)
    ├── Button, Card, Dialog
    ├── Form, Input, Select
    └── Accessibility primitives
```

### Backend Structure
```
server/
├── index.ts        # Express app setup
├── routes.ts       # API endpoint definitions  
├── storage.ts      # Data storage interface
└── vite.ts         # Development integration
```

## 🔐 Type Safety Strategy

### Shared Schema Approach
```typescript
shared/schema.ts  →  Database Tables
                 →  TypeScript Types  
                 →  API Validation
                 →  Frontend Models
```

### Benefits
- **Compile-time safety**: Catch errors before runtime
- **Auto-completion**: Full IDE support across layers
- **Consistent data**: Same types used everywhere
- **Validation**: Runtime checking with Zod schemas

## 🚀 Performance Optimizations

### Frontend Performance
- **Code Splitting**: Dynamic imports for route-based splitting
- **Bundle Optimization**: Vite's optimized production builds
- **Caching Strategy**: Service worker caches static and dynamic content
- **Lazy Loading**: Components loaded on demand

### Backend Performance
- **In-Memory Storage**: Fast development with O(1) lookups
- **Efficient Queries**: Optimized data filtering and sorting
- **Response Caching**: API responses cached by service worker
- **Minimal Dependencies**: Lightweight server stack

## 🔄 State Management

### Client State Management
```
TanStack Query (Server State)
    ↓
React Hooks (Local State)
    ↓  
Context API (Global State)
    ↓
localStorage (Persistence)
```

### Server State Features
- **Caching**: Automatic request/response caching
- **Background Updates**: Fresh data without user interaction
- **Optimistic Updates**: Instant UI feedback
- **Error Handling**: Graceful failure recovery

## 📊 Data Models

### Core Entities
```typescript
User {
  id: string
  username: string
  dailyGoal: number
  preferences: UserSettings
}

WaterIntake {
  id: string
  userId: string
  amount: number
  timestamp: Date
  type: ContainerType
}

Activity {
  id: string
  userId: string
  type: ActivityType
  duration: number
  intensity: IntensityLevel
  extraHydrationNeeded: number
}
```

## 🔧 Technology Stack

### Frontend Technologies
- **React 18**: Modern React with concurrent features
- **TypeScript**: Full type safety and developer experience
- **Vite**: Fast build tool with HMR
- **Tailwind CSS**: Utility-first styling with design system
- **Wouter**: Lightweight routing for SPAs
- **TanStack Query**: Server state management

### Backend Technologies
- **Express.js**: Minimal, flexible web framework
- **TypeScript**: Type safety on the server
- **Zod**: Schema validation and type inference
- **Drizzle ORM**: Type-safe database interactions

### PWA Technologies
- **Service Worker**: Offline functionality and caching
- **Web App Manifest**: Installation and app metadata
- **Push API**: Native push notifications
- **Cache API**: Intelligent caching strategies

## 🔄 Development Workflow

### Local Development
```bash
npm install     # Install dependencies
npm run dev     # Start development server
# → Frontend: Vite dev server with HMR
# → Backend: Express with TypeScript compilation
# → PWA: Service worker registration and testing
```

### Production Build
```bash
npm run build   # Build optimized production bundle
# → Type checking across entire codebase
# → Optimized PWA with offline functionality
# → Static assets with long-term caching
```

## 🎯 Design Principles

### Accessibility First
- **WCAG 2.1 AA**: Full compliance with accessibility standards
- **Screen Reader**: Complete ARIA support
- **Keyboard Navigation**: Full keyboard accessibility
- **High Contrast**: Enhanced visibility mode
- **Voice Input**: Hands-free operation for outdoor use

### Mobile First
- **Touch Targets**: Minimum 44px for easy tapping
- **Responsive Design**: Works on all screen sizes
- **Offline Capability**: Functions without network
- **Performance**: Fast loading on mobile networks

### Progressive Enhancement
- **Core Functionality**: Works without JavaScript
- **Enhanced Experience**: PWA features layer on top
- **Graceful Degradation**: Fallbacks for unsupported features
- **Future Proof**: Ready for new web platform features

This architecture ensures HydroTracker is scalable, maintainable, and provides an excellent user experience across all devices and network conditions.
