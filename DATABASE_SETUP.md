# Database Setup Guide

This guide will help you set up the PostgreSQL database for the POS Backend application.

## Prerequisites

- PostgreSQL installed and running
- Node.js and Bun installed
- All project dependencies installed (`bun install`)

## Quick Setup

### Option 1: Automated Setup (Recommended)

Run the setup script that handles everything for you:

```bash
./scripts/setup-db.sh
```

### Option 2: Manual Setup

1. **Generate Prisma Client**
   ```bash
   npx prisma generate
   ```

2. **Create and Run Migration**
   ```bash
   npx prisma migrate dev --name init
   ```

3. **Seed the Database**
   ```bash
   bun run db:seed
   ```

## Database Configuration

Make sure your `.env` file has the correct database connection:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/database_name"
```

### Example configurations:

**Local PostgreSQL (default):**
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/pos_backend"
```

**Local PostgreSQL with custom database:**
```env
DATABASE_URL="postgresql://your_user:your_password@localhost:5432/pos_db"
```

## Available Database Commands

```bash
# Generate Prisma client
bun run db:generate

# Create and run new migration
bun run db:migrate

# Seed database with sample data
bun run db:seed

# Reset database (drops all data and re-runs migrations)
bun run db:reset

# Open Prisma Studio (database browser)
bun run db:studio
```

## What Gets Created

### Users (3 accounts)
- **Admin**: `username: admin`, `password: password123`
- **Cashier**: `username: cashier`, `password: password123`
- **Cashier2**: `username: cashier2`, `password: password123`

### Products (20 items across 6 categories)
- **Beverages**: Coca Cola, Pepsi, Sprite, Orange Juice, Water
- **Snacks**: Potato Chips, Chocolate Bar, Granola Bar, Mixed Nuts
- **Dairy**: Milk, Yogurt
- **Frozen**: Ice Cream, Frozen Pizza
- **Household**: Toilet Paper, Dish Soap, Paper Towels
- **Electronics**: Batteries, Phone Charger, Earbuds

### Sample Transactions (3 transactions)
- Small beverage and snack purchase
- Larger grocery shopping
- Electronics purchase

## Database Schema

### Tables Created:
- `users` - User accounts with roles (ADMIN/CASHIER)
- `products` - Product catalog with stock management
- `transactions` - Transaction records
- `transaction_items` - Individual items in each transaction

### Key Features:
- **Role-based Access**: Admin and Cashier roles
- **Stock Management**: Automatic stock deduction on sales
- **Price History**: Stores price at time of sale
- **Audit Trail**: Created/updated timestamps on all records

## Troubleshooting

### Connection Issues
```bash
# Test PostgreSQL connection
pg_isready -h localhost -p 5432

# Check if PostgreSQL is running
sudo systemctl status postgresql  # Linux
brew services list | grep postgres  # macOS
```

### Migration Issues
```bash
# Reset and start fresh
bun run db:reset

# Manual migration status check
npx prisma migrate status
```

### Seed Issues
```bash
# Clear data and re-seed
npx prisma db push --force-reset
bun run db:seed
```

## Production Considerations

1. **Change Default Passwords**: The seed data uses `password123` for all accounts
2. **Environment Variables**: Use strong secrets in production
3. **Database Backup**: Set up regular backups for production data
4. **SSL Connection**: Use SSL for database connections in production

## Development Workflow

1. Make schema changes in `prisma/schema.prisma`
2. Create migration: `npx prisma migrate dev --name your_change_name`
3. Generate client: `npx prisma generate`
4. Update seed data if needed in `prisma/seed.ts`
5. Test with: `bun run db:reset && bun run db:seed`