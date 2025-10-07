# POS Backend - AI Coding Agent Instructions

## Project Overview
ElysiaJS-based Point of Sale (POS) backend API for a ReactJS frontend. Handles user authentication, product management, transaction processing with automatic stock deduction, and role-based access control.

## Tech Stack
- **Framework**: ElysiaJS
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: @elysiajs/jwt
- **Validation**: TypeBox (@sinclair/typebox)
- **Password Hashing**: bcrypt

## Core API Structure

### Authentication (`/api/auth`)
- `POST /login` - Username/password auth, returns JWT
- `GET /me` - Get current user data from valid JWT

### Products (`/api/products`)
- `GET /` - List all products (supports `?q=search&category=filter`)
- `GET /:id` - Get single product
- `POST /` - Create product (ADMIN only)
- `PUT /:id` - Update product (ADMIN only)
- `DELETE /:id` - Delete product (ADMIN only)

### Transactions (`/api/transactions`)
- `POST /` - Create transaction with automatic stock deduction
- `GET /` - Transaction history (supports `?startDate=...&endDate=...`)

### Users (`/api/users`)
- `GET /` - List users (ADMIN only)
- `POST /` - Create user (ADMIN only)

## Prisma Schema Models

### User
```prisma
model User {
  id           Int           @id @default(autoincrement())
  username     String        @unique
  password     String        // bcrypt hashed
  role         Role          @default(CASHIER)
  transactions Transaction[]
}

enum Role {
  ADMIN
  CASHIER
}
```

### Product
```prisma
model Product {
  id       Int     @id @default(autoincrement())
  name     String
  price    Decimal
  stock    Int
  category String
  imageUrl String?
}
```

### Transaction & TransactionItem
```prisma
model Transaction {
  id          Int               @id @default(autoincrement())
  totalAmount Decimal
  createdAt   DateTime          @default(now())
  userId      Int
  user        User              @relation(fields: [userId], references: [id])
  items       TransactionItem[]
}

model TransactionItem {
  id                 Int         @id @default(autoincrement())
  quantity           Int
  priceAtTimeOfSale  Decimal
  productId          Int
  transactionId      Int
  product            Product     @relation(fields: [productId], references: [id])
  transaction        Transaction @relation(fields: [transactionId], references: [id])
}
```

## ElysiaJS Development Patterns

### Project Structure
```
src/
├── routes/          # API route handlers (/auth, /products, /transactions, /users)
├── services/        # Business logic (auth, transaction processing)
├── middleware/      # JWT auth, RBAC, validation
├── types/           # TypeBox schemas for validation
├── prisma/          # Database schema and migrations
└── utils/           # bcrypt helpers, JWT utilities
```

### TypeBox Validation Schemas
```typescript
import { Type } from '@sinclair/typebox'

// Login request
const LoginSchema = Type.Object({
  username: Type.String(),
  password: Type.String()
})

// Product creation
const ProductSchema = Type.Object({
  name: Type.String(),
  price: Type.Number(),
  stock: Type.Integer(),
  category: Type.String(),
  imageUrl: Type.Optional(Type.String())
})

// Transaction creation
const TransactionSchema = Type.Object({
  items: Type.Array(Type.Object({
    productId: Type.Integer(),
    quantity: Type.Integer(),
    priceAtTimeOfSale: Type.Number()
  }))
})
```

### Authentication & Authorization Patterns
- Use `@elysiajs/jwt` for token generation and verification
- Implement middleware for protected routes
- Role-based access: ADMIN (full access), CASHIER (transactions only)
- Hash passwords with bcrypt before storing

### Critical Business Logic
- **Stock Deduction**: When creating transactions, automatically reduce product stock
- **Price Locking**: Store `priceAtTimeOfSale` in TransactionItem (price may change later)
- **Transaction Integrity**: Use database transactions for stock updates
- **Validation**: All inputs validated with TypeBox schemas before processing

## Development Workflows

### Common Commands
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm run test` - Run unit and integration tests
- `npm run lint` - Code linting and formatting
- `npx prisma migrate dev` - Run database migrations
- `npx prisma generate` - Generate Prisma client
- `npx prisma studio` - Open database browser

## ElysiaJS Specific Patterns

### Route Handler Example
```typescript
import { Elysia } from 'elysia'
import { jwt } from '@elysiajs/jwt'

const app = new Elysia()
  .use(jwt({ name: 'jwt', secret: process.env.JWT_SECRET }))
  .post('/api/products', async ({ body, jwt, set }) => {
    // Validation happens automatically with TypeBox
    const product = await prisma.product.create({ data: body })
    return { success: true, data: product }
  }, {
    body: ProductSchema,
    beforeHandle: [authMiddleware, adminOnlyMiddleware]
  })
```

### Error Response Format
```typescript
{
  success: false,
  message: "Error description",
  error?: "Development error details"
}
```

### Success Response Format
```typescript
{
  success: true,
  data: any, // The actual data
  message?: "Optional success message"
}
```

## Integration Points

### ReactJS Frontend Communication
- RESTful API endpoints as specified above
- JWT token in Authorization header: `Bearer <token>`
- Consistent JSON response format for all endpoints
- CORS configured for frontend origin

### Database Integration
- Prisma ORM for type-safe database operations
- PostgreSQL as primary database
- Use database transactions for critical operations (stock updates)
- Proper foreign key relationships between models

## Testing & Development

### Testing Patterns
- Unit tests for services and business logic
- Integration tests for API endpoints with test database
- Mock Prisma client for isolated unit tests
- Test authentication flows and role-based permissions
- Validate TypeBox schemas with various input scenarios

### Environment Setup
```bash
# Development
DATABASE_URL="postgresql://user:password@localhost:5432/pos_dev"
JWT_SECRET="your-secret-key"
NODE_ENV="development"

# Testing  
DATABASE_URL="postgresql://user:password@localhost:5432/pos_test"
```

### Key Development Commands
- `npx prisma db push` - Push schema changes without migration
- `npx prisma db seed` - Seed database with test data
- `npx prisma migrate reset` - Reset database and run all migrations
- `bun dev` or `npm run dev` - Start ElysiaJS development server

## Additional References

### ElysiaJS Documentation (llms-full.txt)
Comprehensive ElysiaJS documentation covering best practices, patterns, and common pitfalls. Key areas for code smell detection:

**Architecture Patterns:**
- ✅ Use Elysia instance as controller (not separate controller classes)
- ✅ Feature-based folder structure: `modules/{feature}/{index.ts,service.ts,model.ts}`
- ✅ Abstract away non-request dependent services
- ❌ Don't pass entire `Context` to services
- ❌ Don't create separate controller classes

**Service Layer Best Practices:**
- ✅ Use abstract classes for stateless services
- ✅ Request-dependent services as Elysia instances
- ✅ Decorate only request-dependent properties
- ⚠️ Infer Context types from Elysia instance

**Model & Validation:**
- ✅ Use Elysia's TypeBox validation system
- ✅ Define both DTO and TypeScript types from same schema
- ❌ Don't declare types separate from models
- ❌ Don't use class instances as models

**Plugin & Middleware Patterns:**
- ✅ Reuse plugins across different Elysia instances
- ✅ Use `beforeHandle` for authentication/authorization
- ✅ Proper error handling with `status()` function
- ✅ Group related routes with `group()` method

Reference: `/home/reginleif/Documents/NGODING/pos-backend/llms-full.txt`