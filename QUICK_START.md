# Quick Start Guide

## 5-Minute Setup

### 1. Install Dependencies

```bash
# Backend
cd bot/backend
npm install

# Frontend (new terminal)
cd bot/frontend
npm install
```

### 2. Setup Database & Redis

```bash
# PostgreSQL
createdb usdt_payments

# Redis (if not running)
redis-server
```

### 3. Configure Backend

```bash
cd bot/backend

# Create .env file
cat > .env << EOF
DATABASE_URL="postgresql://postgres:password@localhost:5432/usdt_payments?schema=public"
REDIS_HOST=localhost
REDIS_PORT=6379
PORT=3000
HD_WALLET_MASTER_SEED=$(openssl rand -hex 32)
TRONGRID_API_KEY=your-key-here
TRON_NETWORK=mainnet
USDT_TRC20_CONTRACT=TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t
EOF

# Run migrations
npm run prisma:generate
npm run prisma:migrate
```

### 4. Start Services

```bash
# Terminal 1: Backend
cd bot/backend
npm run start:dev

# Terminal 2: Frontend
cd bot/frontend
echo "NEXT_PUBLIC_API_URL=http://localhost:3000" > .env.local
npm run dev
```

### 5. Test It

1. Open http://localhost:3001
2. Create an invoice (10 USD, TRC20)
3. View admin dashboard: http://localhost:3001/admin

## What's Next?

- Configure production RPC endpoints
- Set up secure key management (KMS)
- Review security checklist in README.md
- Customize for your use case

## Troubleshooting

**Backend won't start?**
- Check PostgreSQL is running: `pg_isready`
- Check Redis: `redis-cli ping`
- Verify .env file exists

**Frontend can't connect?**
- Check backend is running on port 3000
- Verify NEXT_PUBLIC_API_URL in .env.local

**Database errors?**
- Run: `npm run prisma:generate`
- Then: `npm run prisma:migrate`

