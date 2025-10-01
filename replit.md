# PrintHub - Document Printing & Delivery Service

## Overview

PrintHub is a web application that enables users to order printing services with doorstep delivery within apartment complexes. Users can upload documents, select printing options (black & white, color, or premium photo prints), specify delivery details, and arrange payment. The application generates WhatsApp messages for order processing and handles file uploads for printing requests.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- React 18+ with TypeScript for type safety and modern React features
- Vite as the build tool and development server for fast hot module replacement
- Wouter for lightweight client-side routing instead of React Router
- TanStack Query (React Query) for server state management and API caching

**UI Framework:**
- Shadcn/ui components built on Radix UI primitives for accessible, customizable components
- Tailwind CSS for utility-first styling with custom design tokens
- CSS variables for theming support (light/dark mode capability)

**Form Handling:**
- React Hook Form with Zod resolvers for type-safe form validation
- React Dropzone for drag-and-drop file upload functionality
- Custom form components wrapping Shadcn/ui inputs and selects

**Design Decisions:**
- Single-page application with minimal routing (home page and 404)
- Component-based architecture with reusable UI primitives
- Custom hooks for toast notifications and mobile detection
- Path aliases (`@/`, `@shared/`) for clean imports

### Backend Architecture

**Technology Stack:**
- Express.js server running on Node.js with ES modules
- TypeScript for type safety across the stack
- Drizzle ORM for database operations with PostgreSQL

**File Handling:**
- Multer middleware for multipart form data and file uploads
- File size limit of 10MB per upload
- Files stored in local `uploads/` directory
- File metadata (name, size, path) persisted in database as JSONB

**API Structure:**
- RESTful endpoint: `POST /api/orders` for order submission
- File upload handled via multipart/form-data
- Order data includes apartment details, printing preferences, contact info, and payment method
- Response generates WhatsApp-formatted message for order fulfillment

**Development Features:**
- Vite integration for SSR development with middleware mode
- Request logging with timing and response preview
- Hot module replacement in development
- Replit-specific plugins for error handling and development tools

### Data Storage

**Database:**
- PostgreSQL as the primary database
- Neon Serverless PostgreSQL driver for serverless/edge compatibility
- Drizzle ORM for type-safe database queries and migrations

**Schema Design:**
- `orders` table with the following structure:
  - `id`: UUID primary key (auto-generated)
  - `apartmentComplex`: Text field for complex name
  - `tower`: Text field for tower/building identifier
  - `flatNumber`: Text field for unit number
  - `printingType`: Text field for print option selection
  - `pricePerPage`: Integer for pricing
  - `files`: JSONB array storing file metadata objects
  - `quantity`: Integer with default value of 1
  - `phoneNumber`: Text field for contact
  - `paymentMethod`: Text field for payment preference
  - `specialInstructions`: Optional text field
  - `totalPrice`: Integer for calculated order total
  - `createdAt`: Timestamp with auto-populated creation time

**Validation:**
- Drizzle-zod integration for runtime schema validation
- Type inference from database schema for compile-time safety
- Insert schema with auto-generated fields omitted (id, createdAt)

### External Dependencies

**Third-Party Services:**
- WhatsApp integration for order notifications (message generation, no direct API)
- Google Fonts for typography (Architects Daughter, DM Sans, Fira Code, Geist Mono)

**Key NPM Packages:**
- `@neondatabase/serverless`: Serverless PostgreSQL client
- `drizzle-orm` & `drizzle-kit`: ORM and migration tool
- `@tanstack/react-query`: Data fetching and caching
- `@radix-ui/*`: Accessible component primitives
- `react-hook-form`: Form state management
- `zod`: Schema validation
- `multer`: File upload handling
- `class-variance-authority` & `clsx`: Conditional styling utilities
- `date-fns`: Date manipulation
- `wouter`: Lightweight routing

**Development Tools:**
- `@replit/*` plugins for Replit integration
- `tsx` for TypeScript execution
- `esbuild` for production bundling

**Database Configuration:**
- Connection via `DATABASE_URL` environment variable
- Migrations stored in `./migrations` directory
- Schema defined in `./shared/schema.ts` for shared types between client and server