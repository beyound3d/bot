import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { WalletService, Network } from '../wallet/wallet.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { InvoiceStatus, Network as PrismaNetwork } from '@prisma/client';
import axios from 'axios';
import { Decimal } from '@prisma/client/runtime/library';

@Injectable()
export class InvoiceService {
  constructor(
    private prisma: PrismaService,
    private walletService: WalletService,
  ) {}

  /**
   * Get current USDT/USD rate from CoinGecko or similar
   */
  async getUSDTRate(): Promise<number> {
    try {
      const response = await axios.get(
        'https://api.coingecko.com/api/v3/simple/price?ids=tether&vs_currencies=usd',
      );
      return response.data.tether.usd;
    } catch (error) {
      // Fallback rate if API fails
      console.error('Failed to fetch USDT rate:', error);
      return 1.0;
    }
  }

  /**
   * Create a new invoice with unique address
   */
  async createInvoice(dto: CreateInvoiceDto) {
    // Get current USDT rate
    const rate = await this.getUSDTRate();
    const usdtAmount = dto.fiatAmountUsd / rate;

    // Get next invoice index (using count as index)
    const invoiceCount = await this.prisma.invoice.count();
    const invoiceIndex = invoiceCount;

    // Derive unique address
    const network = dto.network as Network;
    const { address, derivationPath } = await this.walletService.deriveAddress(
      invoiceIndex,
      network,
    );

    // Set expiry (default 30 minutes)
    const expiryMinutes = parseInt(process.env.INVOICE_EXPIRY_MINUTES || '30');
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + expiryMinutes);

    // Create invoice
    const invoice = await this.prisma.invoice.create({
      data: {
        customerId: dto.customerId,
        fiatAmountUsd: new Decimal(dto.fiatAmountUsd),
        usdtAmount: new Decimal(usdtAmount),
        network: dto.network,
        address,
        derivationPath,
        rateLockedAt: new Date(),
        status: InvoiceStatus.PENDING,
        expiresAt,
      },
    });

    // Create audit log
    await this.prisma.auditLog.create({
      data: {
        actor: dto.customerId || 'system',
        action: 'INVOICE_CREATED',
        entity: 'Invoice',
        entityId: invoice.id,
        after: invoice as any,
      },
    });

    return {
      id: invoice.id,
      usdtAmount: invoice.usdtAmount.toString(),
      address,
      network: invoice.network,
      expiresAt: invoice.expiresAt,
      rate: rate,
    };
  }

  /**
   * Get invoice by ID
   */
  async getInvoice(id: string) {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id },
      include: {
        payments: {
          orderBy: { detectedAt: 'desc' },
        },
      },
    });

    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    return invoice;
  }

  /**
   * Get invoice by address
   */
  async getInvoiceByAddress(address: string) {
    return this.prisma.invoice.findUnique({
      where: { address },
      include: {
        payments: {
          orderBy: { detectedAt: 'desc' },
        },
      },
    });
  }

  /**
   * Update invoice status
   */
  async updateInvoiceStatus(
    invoiceId: string,
    status: InvoiceStatus,
    before?: any,
  ) {
    const invoice = await this.prisma.invoice.update({
      where: { id: invoiceId },
      data: { status },
    });

    await this.prisma.auditLog.create({
      data: {
        actor: 'system',
        action: 'INVOICE_STATUS_UPDATED',
        entity: 'Invoice',
        entityId: invoiceId,
        before,
        after: invoice as any,
      },
    });

    return invoice;
  }

  /**
   * Check and expire old invoices
   */
  async expireOldInvoices() {
    const expired = await this.prisma.invoice.updateMany({
      where: {
        status: InvoiceStatus.PENDING,
        expiresAt: {
          lt: new Date(),
        },
      },
      data: {
        status: InvoiceStatus.EXPIRED,
      },
    });

    return expired.count;
  }
}

