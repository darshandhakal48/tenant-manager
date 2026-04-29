# Room Rental Property Management System

A full-stack, production-grade Next.js application for personal rental property management with separate admin and tenant portals.

## Tech Stack

- **Next.js 16.2.4** with App Router
- **React 19.2.4** with Server Components
- **TypeScript** with strict mode
- **Tailwind CSS** with custom design tokens
- **shadcn/ui** components (customized)
- **Drizzle ORM** with PostgreSQL
- **NextAuth v5** with Drizzle adapter
- **Server Actions** for all data mutations
- **Zustand** for client-side state management
- **React Hook Form + Zod** for validation
- **Framer Motion** for animations
- **Sharp** for image processing
- **ExcelJS + jsPDF** for exports

## Project Structure

```
src/
├── app/                    # Next.js routes
│   ├── (auth)/            # Auth routes (login, register)
│   ├── (dashboard)/       # Protected dashboard routes
│   │   └── dashboard/
│   │       ├── admin/     # Admin-only pages
│   │       └── tenant/    # Tenant-only pages
│   ├── api/               # NextAuth API routes
│   └── layout.tsx         # Root layout with providers
├── components/
│   ├── ui/                # Customized shadcn components
│   ├── shared/            # Reusable components
│   ├── layouts/           # Header, Sidebar, Footer
│   ├── sections/          # Dashboard sections
│   └── forms/             # Form components
├── lib/
│   ├── auth/              # NextAuth configuration
│   ├── db.ts              # Database connection
│   └── utils.ts           # Utility functions
├── model/
│   └── schema/            # Drizzle ORM schemas
├── repositories/          # Server actions (data access)
├── services/              # Business logic
├── stores/                # Zustand stores
├── hooks/                 # Custom React hooks
├── configs/               # Constants and config
└── styles/                # Global styles
```

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL database
- pnpm (recommended) or npm

### Installation

1. Clone the repository
2. Install dependencies:
```bash
pnpm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Configure your `.env` file:
```
DATABASE_URL="postgres://user:password@localhost:5432/room"
AUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"
AUTH_GITHUB_ID=""
AUTH_GITHUB_SECRET=""
```

5. Set up the database:
```bash
pnpm exec drizzle-kit push
```

6. (Optional) Seed initial admin user - see database setup guide

### Development

Run the development server:
```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Key Features

### Admin Portal
- Dashboard with overview metrics
- Tenant management with payment tracking
- Bill management (electricity, gas, internet, etc.)
- Payment history and export (Excel/PDF)
- Report generation with filters
- Missing payment detection

### Tenant Portal
- Submit rent payments with receipt uploads
- View payment history
- Track pending dues
- Period-based filtering

### Authentication & Security
- Credentials-based authentication (customizable)
- Role-based access control (admin/tenant)
- JWT-based sessions with NextAuth v5
- Protected routes and server actions
- Database-backed session storage

### Data Management
- Normalized database schema with relations
- File upload handling with image thumbnails
- Batch exports to Excel/PDF
- Monthly receipt archiving
- Soft delete support where applicable

## Code Quality

- **ESLint**: Strict configuration with Tailwind plugin
- **Prettier**: Opinionated code formatting
- **TypeScript**: Strict mode with exactOptionalPropertyTypes
- **Build**: Turbopack for fast compilation

Run quality checks:
```bash
pnpm lint        # ESLint
pnpm typecheck   # TypeScript
pnpm build       # Production build
```

## Database

### Schemas
- **Users**: Admin and tenant accounts
- **Tenants**: Tenant profiles with rent share
- **Payments**: Rent payment history
- **Bills**: Utility bills (electricity, gas, etc.)
- **Receipts**: Document storage with metadata

### Migrations
```bash
# Generate migration
pnpm exec drizzle-kit generate

# Push to database
pnpm exec drizzle-kit push
```

## Authentication Flow

1. User visits `/login`
2. Credentials validated against database
3. JWT token issued and stored in HTTP-only cookie
4. Session attached to Next.js requests
5. Role-based redirect on successful login:
   - Admin → `/dashboard/admin`
   - Tenant → `/dashboard/tenant`
6. Route protection via `proxy.ts` middleware

## Server Actions & Data Flow

All data operations follow a structured pattern:

1. **Repositories** (`src/repositories/`): Direct database queries via Drizzle
2. **Services** (`src/services/`): Business logic, aggregation, formatting
3. **Components**: Call services/actions via React Server Components or `useActionState`
4. **Validation**: Zod schemas in forms and server actions

## Performance Optimizations

- Server-side rendering for initial page load
- ISR (Incremental Static Regeneration) where applicable
- Image optimization with Sharp
- Code splitting via dynamic imports
- CSS-in-JS for minimal bundle size
- Framer Motion for smooth animations

## Deployment

The application is ready for deployment on:
- **Vercel** (recommended for Next.js)
- **Docker** with PostgreSQL
- **Self-hosted** Node.js servers

### Production Checklist
- [ ] Set strong `AUTH_SECRET`
- [ ] Configure `NEXTAUTH_URL` for production domain
- [ ] Set up PostgreSQL backup strategy
- [ ] Configure file upload storage (S3/GCS recommended)
- [ ] Enable HTTPS
- [ ] Set up monitoring/logging
- [ ] Configure environment-specific variables

## Contributing

This codebase follows strict type safety and code quality standards. Ensure all changes pass:
```bash
pnpm lint && pnpm typecheck && pnpm build
```

## License

MIT
