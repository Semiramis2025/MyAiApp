
# 📖 HydroTracker Documentation

Welcome to the comprehensive documentation for HydroTracker - a Progressive Web App for outdoor adventurers to track hydration.

## 📁 Documentation Structure

### Architecture Overview
- **[Architecture Overview](./architecture/README.md)** - High-level system design and component relationships
- **[Layer-by-Layer Guide](./architecture/layers.md)** - Detailed breakdown of each application layer

### Frontend Documentation
- **[PWA Implementation](./frontend/pwa.md)** - Progressive Web App features and implementation
- **[React Components](./frontend/components.md)** - Component architecture and patterns
- **[State Management](./frontend/state-management.md)** - How data flows through the application
- **[UI/UX Design](./frontend/ui-design.md)** - Design system and accessibility features

### Backend Documentation
- **[API Design](./backend/api.md)** - RESTful endpoints and request/response schemas
- **[Data Storage](./backend/storage.md)** - Storage interface and data persistence
- **[Server Architecture](./backend/server.md)** - Express.js setup and middleware

### Deployment & Development
- **[Development Setup](./development/setup.md)** - Local development environment guide
- **[Deployment Guide](./deployment/README.md)** - Production deployment on Replit
- **[Contributing](./development/contributing.md)** - Guidelines for contributors

### Features & Functionality
- **[Hydration Tracking](./features/hydration-tracking.md)** - Core water intake functionality
- **[Activity Monitoring](./features/activity-monitoring.md)** - Exercise and outdoor activity tracking
- **[Voice Input](./features/voice-input.md)** - Speech recognition implementation
- **[Accessibility](./features/accessibility.md)** - WCAG compliance and inclusive design

## 🚀 Quick Start

1. **New to HydroTracker?** Start with [Architecture Overview](./architecture/README.md)
2. **Want to contribute?** Check [Development Setup](./development/setup.md)
3. **Deploying the app?** See [Deployment Guide](./deployment/README.md)
4. **Understanding features?** Browse the [Features](./features/) section

## 📱 Live Demo

The app is currently running at: [Your Replit URL]

Test PWA installation on mobile devices for the full experience!
# 📖 HydroTracker Documentation

Comprehensive documentation for the HydroTracker Progressive Web App.

## 🏗️ Architecture Overview

HydroTracker follows a layered architecture pattern designed for scalability, maintainability, and offline-first functionality.

```
┌─────────────────────────────────────────┐
│            FRONTEND LAYER               │
│  React + TypeScript + PWA Features     │
└─────────────────────────────────────────┘
                     │
┌─────────────────────────────────────────┐
│              API LAYER                  │
│     Express.js + Zod Validation        │
└─────────────────────────────────────────┘
                     │
┌─────────────────────────────────────────┐
│           STORAGE LAYER                 │
│   Repository Pattern + Type Safety     │
└─────────────────────────────────────────┘
```

## 📂 Documentation Structure

### 🎯 Architecture
- [**System Layers**](./architecture/layers.md) - Detailed breakdown of each architectural layer
- [**Data Flow**](./architecture/data-flow.md) - Request/response patterns and state management

### 🖥️ Frontend
- [**React Components**](./frontend/components.md) - Component architecture and patterns
- [**PWA Features**](./frontend/pwa.md) - Progressive Web App implementation details
- [**State Management**](./frontend/state.md) - TanStack Query and React hooks

### ⚙️ Backend
- [**API Design**](./backend/api.md) - REST endpoints and request handling
- [**Storage System**](./backend/storage.md) - Repository pattern and data persistence

### 🚀 Deployment
- [**Production Setup**](./deployment/production.md) - Environment configuration and deployment
- [**PWA Deployment**](./deployment/pwa.md) - Service worker and manifest setup

### 🧪 Development
- [**Getting Started**](./development/setup.md) - Local development environment
- [**Testing Guide**](./development/testing.md) - Manual and automated testing

## 🎯 Key Features Documented

- **Progressive Web App** - Installation, offline support, push notifications
- **Accessibility** - Voice input, high contrast, screen reader support
- **Type Safety** - End-to-end TypeScript with Zod validation
- **Responsive Design** - Mobile-first approach with Tailwind CSS
- **Real-time Updates** - TanStack Query for optimistic updates

## 🔗 Quick Links

- [**Project README**](../README.md) - Main project overview
- [**Contributing Guide**](../CONTRIBUTING.md) - How to contribute
- [**API Reference**](./backend/api.md) - Complete API documentation
- [**Component Library**](./frontend/components.md) - UI component guide

---

**Built for adventurers, documented for developers.** 🏔️📚
