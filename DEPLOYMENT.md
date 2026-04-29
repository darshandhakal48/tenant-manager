# Deployment Guide - Room Rental Management System

## Pre-Deployment Checklist

- [x] All code passes lint checks (ESLint)
- [x] All types pass TypeScript strict mode
- [x] Production build successful
- [x] Development server running without errors
- [x] All console warnings resolved
- [x] All required files in place

## Database Setup

### 1. Install PostgreSQL

Ensure PostgreSQL is installed and running on your system.

### 2. Create Database

```bash
createdb room_rental
```

Or via psql:
```sql
CREATE DATABASE room_rental;
```

### 3. Update .env with Database URL

```
DATABASE_URL="postgres://user:password@localhost:5432/room_rental"
```

### 4. Generate and Apply Migrations

```bash
# Generate migrations from schemas
pnpm exec drizzle-kit generate

# Apply migrations to database
pnpm exec drizzle-kit push
```

### 5. Verify Database Connection

```bash
# Open Drizzle Studio to inspect database
pnpm exec drizzle-kit studio
```

## Authentication Setup

### 1. Generate AUTH_SECRET

```bash
# Using OpenSSL
openssl rand -base64 32

# Or using Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Add to `.env`:
```
AUTH_SECRET="your-generated-secret-here"
```

### 2. Create Admin User (Manual SQL)

Connect to PostgreSQL and insert admin user:

```sql
INSERT INTO users (
  id,
  email,
  name,
  password_hash,
  role,
  created_at,
  updated_at
) VALUES (
  'admin-uuid-here',
  'admin@example.com',
  'Admin User',
  '$2b$10$...',  -- bcrypt hash of password
  'admin',
  NOW(),
  NOW()
);
```

Or create a seed script in `src/scripts/seed.ts`:

```typescript
import bcrypt from 'bcrypt';
import { db } from '@/lib/db';
import { users } from '@/model/schema/auth';

const password = process.env.ADMIN_PASSWORD || 'secure-password';
const hashedPassword = await bcrypt.hash(password, 10);

await db.insert(users).values({
  id: crypto.randomUUID(),
  email: 'admin@example.com',
  name: 'Admin User',
  passwordHash: hashedPassword,
  role: 'admin',
});

console.log('Admin user created');
```

Run seed:
```bash
pnpm exec tsx src/scripts/seed.ts
```

### 3. Create Tenant Users (Optional)

Similarly, create tenant users with role 'tenant'.

## Configuration

### Environment Variables (.env)

```env
# Database
DATABASE_URL="postgres://user:password@localhost:5432/room_rental"

# Authentication
AUTH_SECRET="your-secret-key-from-above"
NEXTAUTH_URL="http://localhost:3000"  # Change for production

# OAuth (Optional - leave empty for credentials-only auth)
AUTH_GITHUB_ID=""
AUTH_GITHUB_SECRET=""

# File Upload (Optional - for production, use S3/GCS)
UPLOAD_DIR="./public/uploads"
```

### For Production

```env
DATABASE_URL="postgres://user:password@prod-db:5432/room_rental"
AUTH_SECRET="your-production-secret"
NEXTAUTH_URL="https://yourdomain.com"
NODE_ENV="production"
```

## File Upload Configuration (Production)

By default, files are stored locally in `public/uploads/`. For production, configure cloud storage:

### AWS S3 Setup

Update `src/services/storage-service.ts`:

```typescript
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

const s3Client = new S3Client({ region: process.env.AWS_REGION });

export async function uploadFile(file: File, folder: string) {
  const command = new PutObjectCommand({
    Bucket: process.env.AWS_S3_BUCKET,
    Key: `${folder}/${file.name}`,
    Body: Buffer.from(await file.arrayBuffer()),
  });
  
  await s3Client.send(command);
  return `https://${bucket}.s3.amazonaws.com/${folder}/${file.name}`;
}
```

## Deployment Options

### Option 1: Vercel (Recommended)

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard
```

### Option 2: Docker

Create `Dockerfile`:

```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

FROM node:18-alpine
WORKDIR /app
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
EXPOSE 3000
CMD ["pnpm", "start"]
```

```bash
docker build -t room-rental .
docker run -e DATABASE_URL="..." -p 3000:3000 room-rental
```

### Option 3: Self-Hosted (Node.js)

```bash
# Build
pnpm build

# Start production server
pnpm start

# Use PM2 for process management
pm2 start "pnpm start" --name "room-rental"
```

## Post-Deployment

### 1. Test Login

Navigate to `https://yourdomain.com/login` and test with admin credentials.

### 2. Create Test Users

Use the admin portal to create test tenant accounts.

### 3. Monitor Logs

```bash
# For Vercel
vercel logs

# For Docker/Self-hosted
docker logs container-id
pm2 logs
```

### 4. Database Backups

Set up automated PostgreSQL backups:

```bash
# Daily backup script
#!/bin/bash
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d).sql
```

### 5. Update Dependencies

```bash
# Check for updates
pnpm outdated

# Update all
pnpm update
```

## Troubleshooting

### "Database connection failed"
- Verify PostgreSQL is running
- Check DATABASE_URL in .env
- Ensure database exists: `createdb room_rental`

### "AUTH_SECRET is not set"
- Generate secret and add to .env
- For production, use environment variable: `export AUTH_SECRET="..."`

### "Session validation failed"
- Clear browser cookies
- Regenerate AUTH_SECRET (will invalidate all sessions)
- Check that user exists in database

### "File upload not working"
- Verify `public/uploads` directory exists and is writable
- For S3, check AWS credentials and bucket permissions
- Check file size limits in `next.config.ts`

### "Build fails"
- Clear `.next` folder: `rm -rf .next`
- Reinstall dependencies: `pnpm install`
- Check TypeScript errors: `pnpm typecheck`

## Performance Optimization

### Caching

```typescript
// In server components, add revalidation
export const revalidateTime = 3600; // 1 hour
```

### Image Optimization

Images are already optimized with Sharp. Add Cloudinary/Imgix for CDN:

```typescript
import Image from 'next/image';

export default function OptimizedImage() {
  return (
    <Image
      src="https://res.cloudinary.com/..."
      width={400}
      height={300}
    />
  );
}
```

### Database Query Optimization

- Add indexes to frequently queried columns
- Use Drizzle Query logging in development
- Monitor slow queries with PostgreSQL slow query log

## Security Checklist

- [x] TypeScript strict mode enabled
- [x] NextAuth configured with secure session
- [x] CSRF protection built-in (NextAuth)
- [x] Password hashing with bcrypt
- [x] Environment variables not committed
- [ ] HTTPS enforced (configure in deployment)
- [ ] Rate limiting configured
- [ ] SQL injection prevention (Drizzle prevents)
- [ ] XSS protection (Next.js built-in)

## Support & Maintenance

### Regular Tasks

- Monitor error logs weekly
- Review database backups
- Update dependencies monthly
- Check security advisories

### Performance Monitoring

- Use Vercel Analytics or similar
- Monitor database connection pool
- Track API response times
- Monitor file storage usage

---

**Application Name**: Room Rental Property Management System  
**Version**: 1.0.0  
**Next.js**: 16.2.4  
**Node**: 18+  
**Status**: Production Ready
