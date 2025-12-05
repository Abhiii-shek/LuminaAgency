# Lumina Creative Agency

## Overview

Lumina is a premium creative agency web application showcasing services in website development, graphic design, and video editing. The application features a modern, animated portfolio interface with an admin panel for content management. Built with a full-stack TypeScript architecture, it combines React with Vite on the frontend and Express with Drizzle ORM on the backend.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build Tool**
- React 18 with TypeScript for type-safe component development
- Vite for fast development and optimized production builds
- Wouter for lightweight client-side routing
- React Query (TanStack Query) for server state management

**UI Framework & Styling**
- Tailwind CSS v4 (using `@tailwindcss/vite` plugin) for utility-first styling
- Shadcn/ui component library (New York style variant) for consistent UI components
- Radix UI primitives for accessible, unstyled component foundations
- Framer Motion for animations and transitions
- Custom fonts: DM Sans (sans-serif) and Playfair Display (serif)

**Component Organization**
- Layout components (`Navbar`, `Footer`, `Layout`) provide consistent structure
- Page components route-based in `client/src/pages/`
- Reusable UI components in `client/src/components/ui/`
- Custom components like `ScrollReveal`, `ImageModal`, and `HeroGeometric` for enhanced UX
- Form handling via React Hook Form with Zod validation

### Backend Architecture

**Server Framework**
- Express.js with TypeScript for RESTful API
- HTTP server with middleware for JSON parsing and static file serving
- Custom logging middleware for request/response tracking
- Development hot-reloading via Vite integration in dev mode

**API Design**
- RESTful endpoints organized in `server/routes.ts`
- Resource-based routing for portfolio items, assets, and website images
- Validation using Zod schemas derived from Drizzle tables
- Error handling with appropriate HTTP status codes

**Data Layer**
- Drizzle ORM for type-safe database interactions
- Storage abstraction layer (`IStorage` interface) for separation of concerns
- Database connection via Neon serverless PostgreSQL driver
- Schema-first approach with Drizzle Zod integration for validation

### Database Schema

**Core Tables**
1. **users** - Authentication and user management
   - Fields: id (UUID), username (unique), password (hashed)
   
2. **portfolio_items** - Project showcase entries
   - Fields: id, title, category (web/graphic/video), image, client, isVideo flag, createdAt
   - Supports filtering by category
   
3. **assets** - Media file management
   - Fields: id, name, type, url, mimeType, createdAt
   - Categorized by type (portfolio, hero, service, etc.)
   
4. **website_images** - Customizable site imagery
   - Fields: id, name, location, section, defaultUrl, currentUrl, updatedAt
   - Allows admin to update site images while preserving defaults

### Build & Deployment

**Development Workflow**
- Separate dev scripts for client (`vite dev`) and server (`tsx server/index.ts`)
- Client runs on port 5000 with HMR
- Server proxies client in development via Vite middleware

**Production Build**
- Custom build script (`script/build.ts`) coordinates:
  - Vite build for client → `dist/public`
  - esbuild for server → `dist/index.cjs`
- Selective bundling: allowlisted dependencies bundled to reduce syscalls
- Environment-based configuration (NODE_ENV)

**Static Assets**
- Client assets built to `dist/public`
- Attached assets served from `attached_assets/` directory
- Public files include favicon, fonts, and opengraph images
- Custom Vite plugin updates meta tags with Replit deployment URLs

### State Management

**Client State**
- React Query for server data caching and synchronization
- Local component state via React hooks
- Custom hooks (`useWebsiteImages`, `useIsMobile`, `useToast`) for shared logic
- Form state managed by React Hook Form

**Server State**
- Session-less architecture (can be extended with express-session)
- Database as source of truth
- In-memory caching via React Query on client

### Authentication & Security

**Current Implementation**
- JWT-based authentication for admin panel
- Bcrypt password hashing for secure credential storage
- JWT tokens with iss/aud claims and 24-hour expiration
- Production-mandatory environment variables (fails fast if missing)

**Security Headers (Helmet)**
- Content Security Policy (CSP) - strict in production, relaxed for Vite dev
- HSTS with 1-year max-age and includeSubDomains
- X-Content-Type-Options, X-Frame-Options, Referrer-Policy
- Cross-Origin-Resource-Policy set to cross-origin for assets

**Rate Limiting**
- Auth endpoints: 5 attempts per 15 minutes
- Contact form: 10 submissions per hour
- File uploads: 50 per hour
- Global limit: 1000 requests per 15 minutes

**Required Environment Variables (Production)**
- `ADMIN_PASSWORD` - Admin login password (required in production)
- `JWT_SECRET` - Secret for signing JWT tokens (required in production)
- `JWT_EXPIRES_IN` - Token expiration (default: 24h)

## External Dependencies

### Database
- **Neon Serverless PostgreSQL** - Serverless Postgres via `@neondatabase/serverless`
- **Drizzle ORM** - Type-safe ORM with migration support
- Connection via `DATABASE_URL` environment variable

### UI Libraries
- **Radix UI** - Comprehensive primitive component collection (accordion, dialog, dropdown, etc.)
- **Shadcn/ui** - Pre-built accessible components built on Radix
- **Framer Motion** - Animation library for complex transitions
- **Lucide React** - Icon library
- **Embla Carousel** - Carousel/slider functionality

### Validation & Forms
- **Zod** - Schema validation for forms and API payloads
- **React Hook Form** - Form state management with `@hookform/resolvers`
- **Drizzle Zod** - Auto-generate Zod schemas from database schema

### Development Tools
- **Vite** - Build tool and dev server
- **TypeScript** - Type safety across frontend and backend
- **Replit Plugins** - Development banner, cartographer, runtime error overlay
- **Custom Vite Plugins** - Meta image updater for deployment URLs

### Potential Integrations (Dependencies Present)
- **Stripe** - Payment processing (not implemented)
- **Nodemailer** - Email functionality (not implemented)
- **Multer** - File upload handling (not implemented)
- **Google Generative AI / OpenAI** - AI integrations (not implemented)

### Asset Management & Cloud Storage
- **Replit Object Storage** - Persistent cloud storage for all file uploads (images, videos)
- Files are stored in cloud storage and persist across server restarts
- Environment variables: `PRIVATE_OBJECT_DIR`, `PUBLIC_OBJECT_SEARCH_PATHS`, `DEFAULT_OBJECT_STORAGE_BUCKET_ID`
- Object storage service in `server/objectStorage.ts` with ACL support in `server/objectAcl.ts`
- Upload flow: Get presigned URL → Upload directly to cloud → Finalize with ACL policy
- Fallback to local storage (`attached_assets/uploads/`) if cloud not configured
- Attached assets served from `attached_assets/` directory for static files

### Real-time Features
- **WebSocket** - Real-time data synchronization for contact messages across devices
- WebSocket manager in `server/websocket.ts` broadcasts data updates
- Client hook `useWebSocket.ts` handles connection and message handling
- 10-second polling fallback for mobile browser compatibility
- Admin authentication uses localStorage for cross-device persistence

### Performance Optimizations
- **Route-level code splitting** - React.lazy with Suspense for all page routes
- **Lazy image loading** - OptimizedImage component with IntersectionObserver
- **Skeleton loaders** - PageSkeleton fallback during route transitions
- **Asset caching** - 1-day cache headers for static assets

### SEO & Accessibility
- **SEO Component** - Dynamic meta tags (title, description, canonical, OG/Twitter) per page
- **Structured Data** - JSON-LD for Organization schema
- **Sitemap & Robots** - Dynamic /sitemap.xml and /robots.txt routes
- **Skip-to-content** - Keyboard-accessible skip link
- **Loading bar** - Top progress indicator for route transitions
- **Reduced motion** - Respects prefers-reduced-motion media query
- **ARIA labels** - Proper landmark roles and focus management