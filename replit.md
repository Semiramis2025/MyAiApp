# HydroTracker - Hydration Tracking Mobile App

## Overview

HydroTracker is a complete Progressive Web App (PWA) designed for outdoor adventurers and active individuals. The app provides comprehensive hydration tracking with voice input, smart reminders, activity monitoring, and emergency alerts. Built as a mobile-first React application with full PWA capabilities including offline support, push notifications, and app installation. Features extensive accessibility support with high contrast modes, screen reader compatibility, and voice commands for hands-free operation during outdoor activities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**React SPA with TypeScript**: Built as a single-page application using React 18 with TypeScript for type safety. Uses Vite as the build tool for fast development and optimized production builds.

**Component-Based Design**: Implements a modular component architecture with reusable UI components from shadcn/ui built on Radix UI primitives. Components are organized into feature-specific modules (hydration tracking, activity monitoring, user settings).

**State Management**: Uses TanStack Query (React Query) for server state management, providing caching, background updates, and optimistic updates. Local state is managed with React hooks.

**Routing**: Implements client-side routing with Wouter, a lightweight routing library suitable for small to medium applications.

**Styling**: Uses Tailwind CSS with a custom design system supporting light/dark themes and high contrast mode for accessibility.

### Backend Architecture

**Express.js Server**: RESTful API server built with Express.js and TypeScript, handling CRUD operations for users, water intake records, and activity tracking.

**In-Memory Storage**: Currently uses a simple in-memory storage implementation for rapid prototyping and development. Implements a storage interface (IStorage) that can be easily swapped for database persistence.

**Middleware Stack**: Includes request logging, JSON parsing, error handling, and development-specific middleware for Vite integration.

### Data Models

**User Management**: Stores user preferences including daily hydration goals, reminder intervals, accessibility settings, and smart reminder preferences.

**Water Intake Tracking**: Records individual water intake entries with timestamps, amounts, and intake types (glass, bottle, mug).

**Activity Monitoring**: Tracks physical activities that affect hydration needs, including activity type, duration, intensity, and environmental factors like temperature.

### API Design

**RESTful Endpoints**: Implements standard REST patterns for resource management with endpoints for water intake CRUD operations, activity tracking, and user preference management.

**Error Handling**: Centralized error handling with appropriate HTTP status codes and descriptive error messages.

**Request Validation**: Uses Zod schemas for input validation, ensuring data integrity and type safety.

### PWA Implementation

**Complete PWA Setup**: Full Progressive Web App implementation with web app manifest, service worker for offline functionality, and caching strategies for optimal performance.

**Installation Support**: Native app-like installation experience with install prompts and home screen shortcuts. Supports both Android and iOS installation workflows.

**Offline Functionality**: Service worker provides offline-first experience with intelligent caching of API responses and static assets. Background sync for water intake logging when connectivity returns.

**Push Notifications**: Native push notification support for hydration reminders with customizable intervals and emergency alerts for dehydration risks.

**App Shortcuts**: PWA shortcuts for quick water logging and voice input activation directly from the home screen icon.

### Development Environment

**Hot Module Replacement**: Vite development server with HMR for rapid development feedback.

**TypeScript Integration**: Full TypeScript support across frontend and backend with shared type definitions.

**Path Aliases**: Configured path mapping for clean imports (@/ for client components, @shared/ for shared schemas).

**PWA Testing**: Service worker registration with update detection and automatic refresh prompts for new versions.

## External Dependencies

### Database

**Drizzle ORM**: Type-safe ORM configured for PostgreSQL with schema definitions for users, water intake, and activities. Currently using in-memory storage but ready for PostgreSQL integration.

**Neon Database**: Cloud PostgreSQL provider configured for production deployment.

### UI Framework

**Radix UI Primitives**: Unstyled, accessible UI components providing the foundation for custom components.

**shadcn/ui**: Pre-built component library built on Radix UI with Tailwind CSS styling.

**Lucide Icons**: Modern icon library for consistent iconography throughout the application.

### Utilities

**TanStack Query**: Server state management with caching, synchronization, and background updates.

**date-fns**: Date manipulation and formatting utilities for handling timestamps and date ranges.

**Zod**: Schema validation library for runtime type checking and API validation.

**Class Variance Authority**: Utility for creating variant-based component styles with Tailwind CSS.

### Development Tools

**Vite**: Fast build tool with TypeScript support and development server.

**PostCSS**: CSS processing with Tailwind CSS and Autoprefixer plugins.

**React Hook Form**: Form state management with validation integration.

### Accessibility

**Voice Recognition**: Web Speech API integration for voice-controlled water logging.

**Theme System**: Comprehensive theming system supporting light/dark modes and high contrast accessibility features.

**Responsive Design**: Mobile-first design with touch-friendly interfaces and proper ARIA labels.