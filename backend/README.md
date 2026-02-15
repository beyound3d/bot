# USDT Payment Portal - Backend

NestJS backend for self-custody USDT payment processing.

## Project Structure

```
src/
├── main.ts                 # Application entry point
├── app.module.ts           # Root module
├── prisma/                 # Prisma ORM setup
├── redis/                  # Redis service
├── wallet/                 # HD wallet service
├── invoice/                # Invoice management
├── blockchain/             # Blockchain watcher & confirmation
├── treasury/               # Treasury sweeper
├── admin/                  # Admin API
└── scheduler/              # Background job scheduler
```

## Key Services

### WalletService
- HD wallet address derivation
- Multi-network support (TRC20, ERC20, Polygon)
- Secure key management (use KMS in production)

### InvoiceService
- Invoice creation with rate locking
- Address derivation per invoice
- Expiry management

### BlockchainService
- Real-time payment detection
- Multi-network support
- Transaction confirmation tracking

### TreasuryService
- Automated fund sweeping
- Ledger management
- Treasury statistics

## Environment Variables

See `.env.example` for all required variables.

## Database Migrations

```bash
# Create migration
npx prisma migrate dev --name migration_name

# Apply migrations
npx prisma migrate deploy

# Generate Prisma Client
npx prisma generate
```

## Running

```bash
# Development
npm run start:dev

# Production
npm run build
npm run start:prod
```

## Background Workers

Workers are automatically started with the application:
- Blockchain watcher (every 30s)
- Confirmation checker (every 60s)
- Invoice expiry (every 5min)
- Treasury sweeper (daily)

