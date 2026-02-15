# Self-Custody USDT Payment Portal

A production-ready self-custody USDT payment portal built with NestJS (backend) and Next.js (frontend). This system allows you to accept USDT payments while maintaining full custody of funds using HD wallet technology.

## 🏗️ Architecture

```
Client (Web) → API Server → Address Generator (HD Wallet) → Blockchain Watcher 
→ Confirmations Worker → Ledger + Order Fulfillment → Treasury Sweeper → Cold Wallet
```

## 📋 Features

- ✅ **HD Wallet Integration** - Unique address per invoice using BIP-32/BIP-44
- ✅ **Multi-Network Support** - TRC20 (Tron), ERC20 (Ethereum), Polygon
- ✅ **Real-time Payment Detection** - Automatic blockchain monitoring
- ✅ **Confirmation Tracking** - Network-specific confirmation requirements
- ✅ **Invoice Management** - Expiry, rate locking, status tracking
- ✅ **Admin Dashboard** - Invoice management, payment tracking, audit logs
- ✅ **Treasury Management** - Automated fund sweeping
- ✅ **Double-Entry Ledger** - Complete accounting system
- ✅ **Audit Logging** - Full transaction history

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- PostgreSQL
- Redis
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd bot/backend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
- Database connection string
- Redis connection details
- Blockchain RPC endpoints (TronGrid, Alchemy, etc.)
- HD Wallet master seed (generate with: `openssl rand -hex 32`)
- Treasury wallet addresses

4. Set up database:
```bash
npx prisma generate
npx prisma migrate dev
```

5. Start the backend:
```bash
npm run start:dev
```

The API will be available at `http://localhost:3000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd bot/frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

4. Start the frontend:
```bash
npm run dev
```

The frontend will be available at `http://localhost:3001`

## 🔐 Security Considerations

### ⚠️ CRITICAL: Private Key Management

**NEVER** store private keys in:
- Database
- Environment variables
- Code repositories
- Server memory (for extended periods)

**Recommended for Production:**
- AWS KMS / GCP KMS for key signing
- Hardware Security Modules (HSM)
- Air-gapped key generation
- Multi-signature wallets for treasury

### HD Wallet Seed

Generate a secure master seed:
```bash
openssl rand -hex 32
```

Store this seed securely (e.g., AWS Secrets Manager, HashiCorp Vault).

## 📊 Database Schema

### Core Tables

- **invoices** - Payment invoices with unique addresses
- **payments** - Detected blockchain transactions
- **ledger_entries** - Double-entry accounting ledger
- **audit_logs** - Complete audit trail

See `backend/prisma/schema.prisma` for full schema.

## 🔄 Workflow

1. **Invoice Creation**
   - Client requests invoice with USD amount
   - Backend fetches USDT/USD rate and locks it
   - Derives unique address from HD wallet
   - Returns invoice with address and QR code

2. **Payment Detection**
   - Blockchain watcher scans for USDT transfers
   - Matches transfers to invoice addresses
   - Creates payment record with status DETECTED

3. **Confirmation**
   - Worker checks transaction confirmations
   - When threshold met, marks payment CONFIRMED
   - Updates invoice status
   - Creates ledger entries

4. **Treasury Sweep**
   - Scheduled job collects funds from invoice addresses
   - Transfers to treasury hot wallet
   - Creates ledger entries

## 🌐 Supported Networks

### TRC20 (Tron) - Recommended for MVP
- Lowest fees
- Highest USDT volume
- 19-30 confirmations required

### ERC20 (Ethereum)
- Standard network
- Higher gas fees
- 12 confirmations required

### Polygon
- EVM compatible
- Low fees
- 50-100 confirmations required

## 📡 API Endpoints

### Public Endpoints

- `POST /invoices` - Create new invoice
- `GET /invoices/:id` - Get invoice details
- `GET /invoices/address/:address` - Get invoice by address

### Admin Endpoints

- `GET /admin/invoices` - List all invoices (with filters)
- `GET /admin/invoices/:id` - Get invoice details
- `POST /admin/invoices/:id/refund` - Initiate refund
- `POST /admin/invoices/:id/override-status` - Override invoice status
- `GET /admin/payments` - List all payments
- `GET /admin/treasury/stats` - Treasury statistics
- `GET /admin/audit-logs` - Audit log history

## 🔧 Configuration

### Confirmation Requirements

Set in `.env`:
```env
TRON_CONFIRMATIONS=19
ETHEREUM_CONFIRMATIONS=12
POLYGON_CONFIRMATIONS=50
```

### Invoice Settings

```env
INVOICE_EXPIRY_MINUTES=30
INVOICE_RATE_LOCK_SECONDS=300
```

## 📝 Background Jobs

The system uses BullMQ for background processing:

- **blockchain-watcher** - Scans blockchain every 30 seconds
- **confirmations** - Checks payment confirmations every 60 seconds
- **treasury-sweeper** - Runs daily to collect funds

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# E2E tests
npm run test:e2e
```

## 🚢 Deployment

### Production Checklist

- [ ] Secure HD wallet seed storage (KMS/Vault)
- [ ] Configure production RPC endpoints
- [ ] Set up monitoring and alerts
- [ ] Configure treasury cold wallet
- [ ] Set up automated backups
- [ ] Enable audit logging
- [ ] Configure rate limiting
- [ ] Set up SSL/TLS certificates
- [ ] Configure CORS properly
- [ ] Set up error tracking (Sentry, etc.)

### Environment Variables

Ensure all production environment variables are set:
- Database connection (use connection pooling)
- Redis connection (use Redis Cluster for HA)
- Blockchain RPC endpoints (use premium providers)
- KMS configuration (if using AWS/GCP KMS)

## 📚 Additional Resources

- [Prisma Documentation](https://www.prisma.io/docs)
- [NestJS Documentation](https://docs.nestjs.com)
- [Next.js Documentation](https://nextjs.org/docs)
- [BullMQ Documentation](https://docs.bullmq.io)

## ⚖️ Compliance

This system may trigger compliance requirements if:
- You custody funds for others
- You convert crypto to fiat
- You process payments for third parties

**Minimum Safeguards:**
- OFAC wallet screening
- Transaction monitoring
- Full audit logs
- Clear Terms of Service

## 🐛 Troubleshooting

### Payment Not Detected

1. Check blockchain watcher is running
2. Verify RPC endpoint is accessible
3. Check invoice address matches payment recipient
4. Verify USDT contract address is correct

### Confirmations Not Updating

1. Check confirmation worker is running
2. Verify RPC endpoint connectivity
3. Check Redis connection

### Address Generation Issues

1. Verify HD_WALLET_MASTER_SEED is set
2. Check derivation path is correct
3. Verify network support

## 📄 License

MIT

## 🤝 Contributing

This is a production blueprint. Customize as needed for your use case.

---

**⚠️ WARNING**: This is self-custody software. You are responsible for:
- Securing private keys
- Compliance with local regulations
- Proper backup and disaster recovery
- Security audits before production use

