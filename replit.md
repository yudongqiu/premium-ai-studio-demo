# Premium AI Studio

## Overview

Premium AI Studio is an internal ML Ops portal for managing AI-powered features for LinkedIn Premium products. The application provides a comprehensive dashboard for monitoring machine learning models, managing training pipelines, conducting A/B experiments, and tracking system health metrics.

Key capabilities include:
- Dashboard with real-time metrics visualization (QPS, latency, error rates)
- Visual drag-and-drop ML training pipeline builder
- Model registry with lifecycle management (training → staged → production → deprecated)
- Feature store management (offline, nearline, online features)
- A/B experiment tracking and analysis
- System monitoring with alerting

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: 
  - TanStack Query (React Query) for server state with caching
  - React Context for theme management
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: TailwindCSS with CSS variables for theming (light/dark mode support)
- **Charts**: Recharts for metrics visualization
- **Icons**: Lucide React

### Backend Architecture
- **Runtime**: Node.js with Express
- **API Pattern**: RESTful JSON API under `/api/*` prefix
- **Development**: Vite dev server with HMR proxied through Express
- **Production**: Static file serving from built assets

### Data Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema**: Zod schemas in `shared/schema.ts` define both validation and TypeScript types
- **Storage Interface**: Abstract `IStorage` interface in `server/storage.ts` allows swapping implementations

### Project Structure
```
├── client/src/          # React frontend
│   ├── components/      # Reusable UI components
│   ├── pages/          # Route page components
│   ├── hooks/          # Custom React hooks
│   └── lib/            # Utilities and providers
├── server/             # Express backend
│   ├── routes.ts       # API route definitions
│   ├── storage.ts      # Data access layer
│   └── vite.ts         # Vite dev server integration
├── shared/             # Shared code between client/server
│   └── schema.ts       # Zod schemas and TypeScript types
└── migrations/         # Drizzle database migrations
```

### Build System
- **Development**: `tsx` for TypeScript execution, Vite for frontend HMR
- **Production Build**: esbuild bundles server, Vite builds client to `dist/`
- **Database**: Drizzle Kit for schema migrations (`db:push` command)

## External Dependencies

### Database
- **PostgreSQL**: Primary database accessed via `DATABASE_URL` environment variable
- **Drizzle ORM**: Type-safe database queries and migrations
- **connect-pg-simple**: PostgreSQL session storage (available for auth)

### Frontend Libraries
- **@tanstack/react-query**: Server state management and caching
- **Radix UI**: Accessible component primitives (dialog, dropdown, tabs, etc.)
- **Recharts**: Charting library for metrics visualization
- **date-fns**: Date formatting and manipulation
- **class-variance-authority**: Component variant styling
- **cmdk**: Command palette component

### Build Tools
- **Vite**: Frontend bundler with React plugin
- **esbuild**: Fast server-side bundling
- **TailwindCSS**: Utility-first CSS with PostCSS

### Replit-Specific
- **@replit/vite-plugin-runtime-error-modal**: Development error overlay
- **@replit/vite-plugin-cartographer**: Development tooling integration