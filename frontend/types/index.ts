export enum Network {
  TRC20 = 'TRC20',
  ERC20 = 'ERC20',
  POLYGON = 'POLYGON',
}

export enum InvoiceStatus {
  PENDING = 'PENDING',
  DETECTED = 'DETECTED',
  CONFIRMED = 'CONFIRMED',
  EXPIRED = 'EXPIRED',
  FAILED = 'FAILED',
}

export interface Invoice {
  id: string;
  usdtAmount: string;
  address: string;
  network: Network;
  expiresAt: string;
  rate: number;
  status?: InvoiceStatus;
}

export interface Payment {
  id: string;
  txHash: string;
  amount: string;
  confirmations: number;
  detectedAt: string;
  confirmedAt?: string;
}

