# SPENDIQ - Replit Agent Guide

## Overview

SPENDIQ is a premium fintech mobile application built with Expo (React Native) for the frontend and Express.js for the backend. The app helps users optimize credit/debit card spending, track subscriptions, calculate financial metrics (EMI, SIP, SWP), and view IPO data. It follows a CRED-like premium dark theme aesthetic with matte black backgrounds, silver/white typography, and smooth animations.

The app runs as a hybrid: Expo serves the mobile/web frontend while an Express server handles API routes and serves static assets in production. Data is currently stored client-side via AsyncStorage, with a PostgreSQL database configured via Drizzle ORM for server-side persistence (currently minimal - just a users table).

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend (Expo + React Native)
- **Framework**: Expo SDK 54 with expo-router for file-based routing
- **Navigation**: Tab-based layout with 5 main tabs: Dashboard, Optimize (card optimization), Subscriptions, Calculators, and IPO
- **Routing**: File-based routing via `expo-router` in the `app/` directory. Main tabs live under `app/(tabs)/`
- **State Management**: React Query (`@tanstack/react-query`) for server state, React `useState`/`useEffect` for local state
- **Local Storage**: `@react-native-async-storage/async-storage` is used extensively for persisting cards, subscriptions, cashback entries, spending logs, and expense profiles client-side (see `lib/storage.ts`)
- **Styling**: Dark theme throughout, defined in `constants/colors.ts`. Uses `Inter` font family (400, 500, 600, 700 weights). No CSS-in-JS library — uses React Native `StyleSheet`
- **Animations**: `react-native-reanimated` for entrance animations (FadeInDown, etc.)
- **Haptics**: `expo-haptics` for tactile feedback on interactions (non-web)
- **Fonts**: Inter font loaded via `@expo-google-fonts/inter`

### Backend (Express.js)
- **Server**: Express v5 running on Node.js, defined in `server/index.ts`
- **Routes**: Registered in `server/routes.ts` — currently minimal, prefixed with `/api`
- **Storage Layer**: `server/storage.ts` defines an `IStorage` interface with an in-memory implementation (`MemStorage`). This is designed to be swapped for a database-backed implementation
- **CORS**: Configured to allow Replit domains and localhost origins for development
- **Build**: Server is bundled with esbuild for production (`server:build` script)

### Database
- **ORM**: Drizzle ORM configured for PostgreSQL
- **Schema**: Defined in `shared/schema.ts` — currently has a `users` table with id, username, password
- **Migrations**: Output to `./migrations` directory
- **Schema Push**: Use `npm run db:push` (drizzle-kit push) to sync schema to database
- **Validation**: Uses `drizzle-zod` to generate Zod schemas from Drizzle table definitions
- **Note**: The database is minimally used right now. Most app data lives in AsyncStorage on the client. The Drizzle + PostgreSQL setup is ready for expansion

### Shared Code
- `shared/schema.ts` contains database schemas and types shared between frontend and backend
- Path aliases: `@/*` maps to project root, `@shared/*` maps to `./shared/*`

### Key Library Files
- `lib/storage.ts`: AsyncStorage wrapper with typed CRUD operations for cards, subscriptions, cashback, spending, and expense profiles
- `lib/calculators.ts`: Pure financial calculation functions (EMI, SIP, SWP, lump sum, credit card interest)
- `lib/preloaded-data.ts`: Preloaded subscription services (Netflix, Prime, Hotstar, etc.) with plan details and pricing
- `lib/ipo-data.ts`: Sample IPO data and listing probability calculator
- `lib/query-client.ts`: React Query client setup with API request helpers that use `EXPO_PUBLIC_DOMAIN` for server communication

### Development Workflow
- **Dev mode**: Run `expo:dev` and `server:dev` concurrently. The Expo dev server proxies API requests to the Express server
- **Production build**: `expo:static:build` creates a static web bundle, `server:build` bundles the server, `server:prod` serves everything
- **Database**: `db:push` pushes Drizzle schema to PostgreSQL

### Currency
- All monetary values are in Indian Rupees (INR). The `formatINR` utility is used throughout for display

## External Dependencies

### Database
- **PostgreSQL**: Connected via `DATABASE_URL` environment variable. Used with Drizzle ORM for schema management and queries

### Environment Variables
- `DATABASE_URL`: PostgreSQL connection string (required for server/database operations)
- `EXPO_PUBLIC_DOMAIN`: Domain for API communication between Expo client and Express server
- `REPLIT_DEV_DOMAIN`: Replit development domain (used for CORS and proxy configuration)
- `REPLIT_DOMAINS`: Comma-separated production domains (used for CORS)

### Key NPM Dependencies
- `expo` (~54.0.27): Core Expo SDK
- `expo-router` (~6.0.17): File-based routing
- `express` (^5.0.1): Backend HTTP server
- `drizzle-orm` (^0.39.3) + `drizzle-kit`: Database ORM and migration tool
- `pg` (^8.16.3): PostgreSQL client
- `@tanstack/react-query` (^5.83.0): Server state management
- `react-native-reanimated` (~4.1.1): Animations
- `react-native-gesture-handler` (~2.28.0): Gesture handling
- `zod` + `drizzle-zod`: Schema validation
- `patch-package`: Applied via postinstall for dependency patches

### No External API Integrations Yet
- The attached assets reference OpenAI API and Firebase integration as planned features, but these are not yet implemented
- IPO data is currently sample/static data defined in `lib/ipo-data.ts`
- Subscription data is preloaded static data in `lib/preloaded-data.ts`