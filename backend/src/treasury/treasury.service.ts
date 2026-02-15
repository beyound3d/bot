import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { WalletService, Network } from '../wallet/wallet.service';
import { InvoiceStatus } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';

@Injectable()
export class TreasuryService {
  private readonly logger = new Logger(TreasuryService.name);

  constructor(
    private prisma: PrismaService,
    private walletService: WalletService,
    private configService: ConfigService,
  ) {}

  /**
   * Sweep funds from confirmed invoice addresses to treasury
   */
  async sweepFunds() {
    this.logger.log('Starting treasury sweep');

    // Get all confirmed invoices with addresses that may have balances
    const confirmedInvoices = await this.prisma.invoice.findMany({
      where: {
        status: InvoiceStatus.CONFIRMED,
      },
      include: {
        payments: {
          where: {
            confirmedAt: {
              not: null,
            },
          },
        },
      },
    });

    const treasuryHotWallet = this.configService.get<string>('TREASURY_HOT_WALLET_ADDRESS');
    if (!treasuryHotWallet) {
      this.logger.warn('TREASURY_HOT_WALLET_ADDRESS not configured');
      return;
    }

    let totalSwept = new Decimal(0);
    let sweptCount = 0;

    for (const invoice of confirmedInvoices) {
      try {
        // Check balance on the invoice address
        const balance = await this.getAddressBalance(invoice.address, invoice.network);
        
        if (balance.gt(0)) {
          // In production, you would create a transaction here
          // For now, we'll just log it
          this.logger.log(
            `Would sweep ${balance.toString()} USDT from ${invoice.address} to ${treasuryHotWallet}`,
          );

          // Create ledger entry for sweep
          await this.prisma.ledgerEntry.create({
            data: {
              type: 'DEBIT',
              account: 'USER_FUNDS',
              amount: balance,
              currency: 'USDT',
              referenceId: invoice.id,
              invoiceId: invoice.id,
            },
          });

          await this.prisma.ledgerEntry.create({
            data: {
              type: 'CREDIT',
              account: 'TREASURY',
              amount: balance,
              currency: 'USDT',
              referenceId: invoice.id,
            },
          });

          totalSwept = totalSwept.add(balance);
          sweptCount++;
        }
      } catch (error) {
        this.logger.error(`Error sweeping invoice ${invoice.id}:`, error);
      }
    }

    this.logger.log(`Sweep complete: ${sweptCount} addresses, ${totalSwept.toString()} USDT`);
    return { sweptCount, totalSwept: totalSwept.toString() };
  }

  /**
   * Get USDT balance for an address
   */
  private async getAddressBalance(address: string, network: string): Promise<Decimal> {
    // This is a placeholder - in production, implement actual balance checking
    // For TRC20, use TronWeb
    // For EVM, use ethers contract balanceOf
    
    // For now, return 0 - implement based on your needs
    return new Decimal(0);
  }

  /**
   * Get treasury statistics
   */
  async getTreasuryStats() {
    const userFunds = await this.prisma.ledgerEntry.aggregate({
      where: {
        account: 'USER_FUNDS',
      },
      _sum: {
        amount: true,
      },
    });

    const treasury = await this.prisma.ledgerEntry.aggregate({
      where: {
        account: 'TREASURY',
      },
      _sum: {
        amount: true,
      },
    });

    return {
      userFunds: userFunds._sum.amount?.toString() || '0',
      treasury: treasury._sum.amount?.toString() || '0',
    };
  }
}

