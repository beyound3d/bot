# Project Structure

## Overview

This is a complete self-custody USDT payment portal with backend (NestJS) and frontend (Next.js).

## Directory Structure

```
bot/
├── backend/                 # NestJS Backend API
│   ├── src/
│   │   ├── admin/           # Admin dashboard API
│   │   ├── blockchain/      # Blockchain watcher & confirmation workers
│   │   ├── invoice/         # Invoice management
│   │   ├── prisma/          # Database ORM
│   │   ├── redis/           # Redis service
│   │   ├── scheduler/       # Background job scheduler
│   │   ├── treasury/        # Treasury sweeper service
│   │   ├── wallet/          # HD wallet service
│   │   ├── app.module.ts    # Root module
│   │   └── main.ts          # Entry point
│   ├── prisma/
│   │   └── schema.prisma    # Database schema
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                 # Next.js Frontend
│   ├── app/                 # Next.js app directory
│   │   ├── admin/           # Admin dashboard page
│   │   ├── page.tsx         # Main invoice page
│   │   └── layout.tsx       # Root layout
│   ├── components/          # React components
│   │   ├── CreateInvoiceForm.tsx
│   │   └── InvoiceDisplay.tsx
│   ├── lib/                 # Utilities
│   │   └── api.ts           # API client
│   ├── types/               # TypeScript types
│   │   └── index.ts
│   ├── package.json
│   └── tsconfig.json
│
├── README.md                # Main documentation
├── SETUP.md                 # Setup instructions
└── PROJECT_STRUCTURE.md     # This file
```

## Key Components

### Backend Services

1. **WalletService** (`backend/src/wallet/`)
   - HD wallet address derivation
   - Multi-network support (TRC20, ERC20, Polygon)
   - BIP-32/BIP-44 implementation

2. **InvoiceService** (`backend/src/invoice/`)
   - Invoice creation with rate locking
   - Unique address generation per invoice
   - Expiry management

3. **BlockchainService** (`backend/src/blockchain/`)
   - Real-time payment detection
   - Multi-network blockchain monitoring
   - Transaction confirmation tracking

4. **TreasuryService** (`backend/src/treasury/`)
   - Automated fund sweeping
   - Ledger management
   - Treasury statistics

5. **SchedulerService** (`backend/src/scheduler/`)
   - Background job orchestration
   - Automated task scheduling

### Frontend Components

1. **CreateInvoiceForm** - Invoice creation interface
2. **InvoiceDisplay** - Payment invoice with QR code
3. **Admin Dashboard** - Invoice and payment management

## Database Schema

- **invoices** - Payment invoices
- **payments** - Detected transactions
- **ledger_entries** - Double-entry accounting
- **audit_logs** - Complete audit trail

## Background Workers

- **blockchain-watcher** - Scans blockchain every 30s
- **confirmations** - Checks confirmations every 60s
- **treasury-sweeper** - Runs daily

## API Endpoints

### Public
- `POST /invoices` - Create invoice
- `GET /invoices/:id` - Get invoice
- `GET /invoices/address/:address` - Get by address

### Admin
- `GET /admin/invoices` - List invoices
- `GET /admin/payments` - List payments
- `GET /admin/treasury/stats` - Treasury stats
- `GET /admin/audit-logs` - Audit logs
- `POST /admin/invoices/:id/refund` - Refund
- `POST /admin/invoices/:id/override-status` - Override status

## Environment Variables

See `backend/.env.example` (create from template in README.md)

Required:
- Database connection
- Redis connection
- Blockchain RPC endpoints
- HD wallet master seed
- USDT contract addresses

## Next Steps

1. Follow SETUP.md for installation
2. Configure environment variables
3. Run database migrations
4. Start backend and frontend
5. Test invoice creation
6. Configure production settings




Project structure
Backend (NestJS)
HD wallet service with BIP-32/BIP-44 address derivation
Invoice management with rate locking and expiry
Blockchain watcher for real-time payment detection
Confirmation worker for transaction tracking
Treasury sweeper for fund collection
Admin API for invoice/payment management
Scheduler for background jobs
Prisma schema with invoices, payments, ledger, audit logs
Frontend (Next.js)
Invoice creation form with network selection
Payment display with QR code generation
Real-time payment status updates
Admin dashboard for invoice management
Tailwind CSS styling
Features
Multi-network support: TRC20, ERC20, Polygon
Unique address per invoice using HD wallets
Real-time blockchain monitoring
Network-specific confirmation requirements
Double-entry ledger system
Audit logging
Treasury management
Invoice expiry handling
Next steps
Install dependencies:
   cd bot/backend && npm install   cd bot/frontend && npm install
Set up environment:
Create bot/backend/.env (see README for template)
Generate HD wallet seed: openssl rand -hex 32
Configure database and Redis connections
Set blockchain RPC endpoints
Initialize database:
   cd bot/backend   npm run prisma:generate   npm run prisma:migrate
Start services:
Backend: npm run start:dev (port 3000)
Frontend: npm run dev (port 3001)
Important security notes
Never commit private keys or seeds to git
Use AWS KMS or similar for production key management
Store HD wallet seed securely (Secrets Manager, Vault, etc.)
Review compliance requirements before production use
Documentation
README.md - Complete documentation
SETUP.md - Detailed setup instructions
QUICK_START.md - 5-minute quick start
PROJECT_STRUCTURE.md - Architecture overview
The project is ready for development and testing. Customize as needed for your use case.  




























Creating the initial todo list and starting the project structure.


[2 tools called]


Creating the project structure and initializing the backend and frontend:


[3 tools called]


Setting up the backend structure and core files:


[6 tools called]


Creating the backend source files:


[8 tools called]


Fixing the wallet service to use the correct HD wallet library, then continuing with the invoice and blockchain services:


[8 tools called]


Creating the blockchain watcher and confirmation worker:


[4 tools called]


Creating the treasury sweeper and admin modules, then setting up the frontend:


[9 tools called]


Creating the Next.js frontend:


[15 tools called]


Fixing issues and adding README files:


[9 tools called]


Fixing the QR code implementation:


[4 tools called]


Creating a project summary and verifying the structure:


[3 tools called]


Creating a project summary document:


[2 tools called]


Removing the unused import and adding a final summary:


[2 tools called]


## Project structure

**Backend (NestJS)**
- HD wallet service with BIP-32/BIP-44 address derivation
- Invoice management with rate locking and expiry
- Blockchain watcher for real-time payment detection
- Confirmation worker for transaction tracking
- Treasury sweeper for fund collection
- Admin API for invoice/payment management
- Scheduler for background jobs
- Prisma schema with invoices, payments, ledger, audit logs

**Frontend (Next.js)**
- Invoice creation form with network selection
- Payment display with QR code generation
- Real-time payment status updates
- Admin dashboard for invoice management
- Tailwind CSS styling

## Features

- Multi-network support: TRC20, ERC20, Polygon
- Unique address per invoice using HD wallets
- Real-time blockchain monitoring
- Network-specific confirmation requirements
- Double-entry ledger system
- Audit logging
- Treasury management
- Invoice expiry handling

## Next steps

1. Install dependencies:
   ```bash
   cd bot/backend && npm install
   cd bot/frontend && npm install
   ```

2. Set up environment:
   - Create `bot/backend/.env` (see README for template)
   - Generate HD wallet seed: `openssl rand -hex 32`
   - Configure database and Redis connections
   - Set blockchain RPC endpoints

3. Initialize database:
   ```bash
   cd bot/backend
   npm run prisma:generate
   npm run prisma:migrate
   ```

4. Start services:
   - Backend: `npm run start:dev` (port 3000)
   - Frontend: `npm run dev` (port 3001)

## Important security notes

- Never commit private keys or seeds to git
- Use AWS KMS or similar for production key management
- Store HD wallet seed securely (Secrets Manager, Vault, etc.)
- Review compliance requirements before production use

## Documentation

- `README.md` - Complete documentation
- `SETUP.md` - Detailed setup instructions
- `QUICK_START.md` - 5-minute quick start
- `PROJECT_STRUCTURE.md` - Architecture overview

The project is ready for development and testing. Customize as needed for your use case.