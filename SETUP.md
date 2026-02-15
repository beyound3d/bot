# Setup Guide

## Step-by-Step Setup Instructions

### 1. Prerequisites Installation

Install required software:
- Node.js 18+ ([Download](https://nodejs.org/))
- PostgreSQL 14+ ([Download](https://www.postgresql.org/download/))
- Redis 6+ ([Download](https://redis.io/download))

### 2. Database Setup

Create PostgreSQL database:
```sql
CREATE DATABASE usdt_payments;
```

### 3. Backend Setup

```bash
cd bot/backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your configuration
# IMPORTANT: Generate HD wallet seed
openssl rand -hex 32
# Add this to HD_WALLET_MASTER_SEED in .env

# Generate Prisma Client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Start Redis (in separate terminal)
redis-server

# Start backend
npm run start:dev
```

### 4. Frontend Setup

```bash
cd bot/frontend

# Install dependencies
npm install

# Create environment file
echo "NEXT_PUBLIC_API_URL=http://localhost:3000" > .env.local

# Start frontend
npm run dev
```

### 5. Verify Installation

1. Open http://localhost:3001
2. Create a test invoice
3. Check admin dashboard at http://localhost:3001/admin

## Configuration Checklist

- [ ] PostgreSQL database created
- [ ] Redis server running
- [ ] Backend .env configured
- [ ] HD wallet seed generated and stored securely
- [ ] Blockchain RPC endpoints configured
- [ ] USDT contract addresses verified
- [ ] Treasury wallet addresses set (optional for testing)

## Testing the System

### Create Test Invoice

1. Go to http://localhost:3001
2. Enter amount (e.g., 10 USD)
3. Select network (TRC20 recommended for testing)
4. Click "Create Invoice"
5. Copy the address or scan QR code

### Monitor Payments

1. Go to http://localhost:3001/admin
2. View invoice list
3. Check payment status

## Troubleshooting

### Backend won't start
- Check PostgreSQL is running
- Verify DATABASE_URL in .env
- Check Redis is running
- Verify all environment variables are set

### Frontend can't connect to API
- Verify NEXT_PUBLIC_API_URL in .env.local
- Check backend is running on port 3000
- Check CORS settings in backend

### Payments not detected
- Verify blockchain RPC endpoints are accessible
- Check network configuration
- Verify USDT contract addresses are correct
- Check blockchain watcher logs

## Next Steps

1. Configure production RPC endpoints
2. Set up secure key management (KMS)
3. Configure treasury wallets
4. Set up monitoring and alerts
5. Review security checklist in main README

