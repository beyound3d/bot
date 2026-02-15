# USDT Payment Portal - Frontend

Next.js frontend for the USDT payment portal.

## Features

- Invoice creation with network selection
- QR code generation for payments
- Real-time payment status updates
- Admin dashboard for invoice management

## Pages

- `/` - Invoice creation and payment display
- `/admin` - Admin dashboard

## Components

- `CreateInvoiceForm` - Invoice creation form
- `InvoiceDisplay` - Payment invoice with QR code

## Running

```bash
# Development
npm run dev

# Production
npm run build
npm run start
```

## Environment Variables

Create `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

