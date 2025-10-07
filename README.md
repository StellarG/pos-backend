# POS Backend API

A RESTful API backend for a Point of Sale (POS) application built with ElysiaJS, PostgreSQL, and Prisma.

## Features

- 🔐 **JWT Authentication** - Secure login with role-based access control
- 👥 **User Management** - Admin can create and manage users (Admin/Cashier roles)
- 📦 **Product Management** - CRUD operations with search and filtering
- 💰 **Transaction Processing** - Automatic stock deduction and transaction history
- 🛡️ **Role-Based Access Control** - Different permissions for Admin and Cashier users
- ✅ **Input Validation** - TypeBox schemas for request/response validation
- 🔄 **Database Transactions** - Ensures data consistency during stock updates

## Architecture

This API follows **ElysiaJS best practices** for optimal performance and maintainability:

### ✅ ElysiaJS Best Practices Implemented

- **Feature-based modules**: Organized by domain (auth, products, transactions, users) instead of technical layers
- **Plugin system**: Reusable plugins for JWT, authentication, and error handling
- **Abstract services**: Stateless business logic separated from request handling
- **Proper middleware**: No passing of entire Context objects, only specific properties
- **TypeBox integration**: Schemas co-located with features for better maintainability
- **Error handling**: Centralized error handling with proper status codes

### 🏗️ Module Structure

Each feature module follows the pattern:
- `index.ts` - Elysia instance with route definitions (acts as controller)
- `model.ts` - TypeBox schemas for validation and types
- `service.ts` - Abstract class with static methods for business logic

### 🔌 Plugin Architecture

- **jwtPlugin**: JWT configuration shared across modules
- **authPlugin**: Authentication middleware with user context
- **adminOnlyPlugin**: Role-based access control
- **errorPlugin**: Centralized error handling and formatting

## Tech Stack

- **Framework**: [ElysiaJS](https://elysiajs.com/)
- **Database**: PostgreSQL
- **ORM**: [Prisma](https://www.prisma.io/)
- **Authentication**: @elysiajs/jwt
- **Validation**: TypeBox (@sinclair/typebox)
- **Password Hashing**: bcrypt
- **Runtime**: Bun

## Quick Start

### Prerequisites

- [Bun](https://bun.sh/) installed
- PostgreSQL database running
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd pos-backend
   ```

2. **Install dependencies**
   ```bash
   bun install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your database credentials:
   ```env
   DATABASE_URL="postgresql://username:password@localhost:5432/pos_database"
   JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
   NODE_ENV="development"
   PORT=3001
   FRONTEND_URL="http://localhost:3000"
   ```

4. **Set up the database**
   ```bash
   # Generate Prisma client
   bun run db:generate
   
   # Run migrations
   bun run db:migrate
   
   # Seed with sample data
   bun run db:seed
   ```

5. **Start the development server**
   ```bash
   bun run dev
   ```

The API will be available at `http://localhost:3001`

## API Endpoints

### Authentication (`/api/auth`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/login` | Login with username/password | No |
| GET | `/api/auth/me` | Get current user info | Yes |

### Products (`/api/products`)

| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| GET | `/api/products` | Get all products (with search/filter) | Yes | Any |
| GET | `/api/products/:id` | Get product by ID | Yes | Any |
| POST | `/api/products` | Create new product | Yes | Admin |
| PUT | `/api/products/:id` | Update product | Yes | Admin |
| DELETE | `/api/products/:id` | Delete product | Yes | Admin |

### Transactions (`/api/transactions`)

| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| POST | `/api/transactions` | Create new transaction | Yes | Any |
| GET | `/api/transactions` | Get transaction history | Yes | Any |

### Users (`/api/users`)

| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| GET | `/api/users` | Get all users | Yes | Admin |
| POST | `/api/users` | Create new user | Yes | Admin |

## Request/Response Examples

### Login
```bash
curl -X POST http://localhost:3001/api/auth/login \\
  -H "Content-Type: application/json" \\
  -d '{
    "username": "admin",
    "password": "admin123"
  }'
```

### Create Product
```bash
curl -X POST http://localhost:3001/api/products \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \\
  -d '{
    "name": "New Product",
    "price": 9.99,
    "stock": 50,
    "category": "Electronics",
    "imageUrl": "https://example.com/image.jpg"
  }'
```

### Create Transaction
```bash
curl -X POST http://localhost:3001/api/transactions \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \\
  -d '{
    "items": [
      {
        "productId": 1,
        "quantity": 2,
        "priceAtTimeOfSale": 2.50
      }
    ]
  }'
```

## Database Schema

### User
- `id`: Primary key
- `username`: Unique username
- `password`: Bcrypt hashed password
- `role`: ADMIN or CASHIER
- `createdAt`, `updatedAt`: Timestamps

### Product
- `id`: Primary key
- `name`: Product name
- `price`: Product price (Decimal)
- `stock`: Available quantity
- `category`: Product category
- `imageUrl`: Optional image URL
- `createdAt`, `updatedAt`: Timestamps

### Transaction
- `id`: Primary key
- `totalAmount`: Total transaction amount
- `createdAt`: Transaction timestamp
- `userId`: Foreign key to User
- `items`: Related TransactionItems

### TransactionItem
- `id`: Primary key
- `quantity`: Item quantity
- `priceAtTimeOfSale`: Price at transaction time
- `productId`: Foreign key to Product
- `transactionId`: Foreign key to Transaction

## Business Logic

### Stock Management
- When a transaction is created, product stock is automatically reduced
- Stock validation ensures sufficient quantity before transaction
- Uses database transactions for data consistency

### Authentication & Authorization
- JWT tokens for stateless authentication
- Role-based access control (RBAC)
- Admin: Full access to all endpoints
- Cashier: Can only create transactions and view products

### Error Handling
- Consistent error response format
- Proper HTTP status codes
- Development vs production error details

## Development

### Available Scripts

```bash
# Development
bun run dev          # Start development server with hot reload
bun run build        # Build for production
bun run start        # Start production server

# Database
bun run db:generate  # Generate Prisma client
bun run db:migrate   # Run database migrations
bun run db:studio    # Open Prisma Studio
bun run db:seed      # Seed database with sample data

# Code Quality
bun run lint         # Run ESLint
bun run format       # Format code with Prettier
bun run test         # Run tests
```

### Project Structure

```
src/
├── modules/         # Feature-based modules (ElysiaJS best practice)
│   ├── auth/        # Authentication module
│   │   ├── index.ts # Elysia instance with routes
│   │   ├── model.ts # TypeBox schemas
│   │   └── service.ts # Abstract business logic
│   ├── products/    # Product management module
│   │   ├── index.ts
│   │   ├── model.ts
│   │   └── service.ts
│   ├── transactions/ # Transaction processing module
│   │   ├── index.ts
│   │   ├── model.ts
│   │   └── service.ts
│   └── users/       # User management module
│       ├── index.ts
│       ├── model.ts
│       └── service.ts
├── plugins/         # Reusable Elysia plugins
│   ├── auth.ts      # Authentication plugin
│   ├── jwt.ts       # JWT configuration plugin
│   └── error.ts     # Global error handling plugin
├── types/           # Shared TypeBox schemas
│   └── schemas.ts   # Common response schemas
├── utils/           # Utility functions
│   ├── database.ts  # Prisma client
│   ├── bcrypt.ts    # Password hashing
│   └── seed.ts      # Database seeding
└── index.ts         # Main application entry
```

## Default Users

After seeding, you can use these accounts:

- **Admin**: username=`admin`, password=`admin123`
- **Cashier**: username=`cashier`, password=`cashier123`

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | Required |
| `JWT_SECRET` | Secret key for JWT signing | Required |
| `NODE_ENV` | Environment (development/production) | development |
| `PORT` | Server port | 3001 |
| `FRONTEND_URL` | Frontend URL for CORS | http://localhost:3000 |

## License

MIT License