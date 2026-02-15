import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { BlockchainService } from './blockchain.service';
import { PrismaService } from '../prisma/prisma.service';
import { InvoiceService } from '../invoice/invoice.service';
import { Logger } from '@nestjs/common';
import { InvoiceStatus, Network } from '@prisma/client';
import { ConfigService } from '@nestjs/config';

interface ConfirmationJobData {
  paymentId: string;
  txHash: string;
  network: Network;
}

@Processor('confirmations')
export class ConfirmationProcessor extends WorkerHost {
  private readonly logger = new Logger(ConfirmationProcessor.name);

  constructor(
    private blockchainService: BlockchainService,
    private prisma: PrismaService,
    private invoiceService: InvoiceService,
    private configService: ConfigService,
  ) {
    super();
  }

  async process(job: Job<ConfirmationJobData>) {
    const { paymentId, txHash, network } = job.data;

    this.logger.log(`Checking confirmations for payment ${paymentId}`);

    const confirmations = await this.blockchainService.getConfirmations(txHash, network);
    
    // Get required confirmations
    const requiredConfirmations = this.getRequiredConfirmations(network);

    // Update payment confirmations
    await this.prisma.payment.update({
      where: { id: paymentId },
      data: {
        confirmations,
        ...(confirmations >= requiredConfirmations && !job.data['confirmedAt']
          ? { confirmedAt: new Date() }
          : {}),
      },
    });

    // If confirmed, update invoice
    if (confirmations >= requiredConfirmations) {
      const payment = await this.prisma.payment.findUnique({
        where: { id: paymentId },
        include: { invoice: true },
      });

      if (payment && payment.invoice.status !== InvoiceStatus.CONFIRMED) {
        await this.invoiceService.updateInvoiceStatus(
          payment.invoiceId,
          InvoiceStatus.CONFIRMED,
          payment.invoice,
        );

        // Create ledger entry
        await this.prisma.ledgerEntry.create({
          data: {
            type: 'CREDIT',
            account: 'USER_FUNDS',
            amount: payment.amount,
            currency: 'USDT',
            referenceId: payment.id,
            invoiceId: payment.invoiceId,
          },
        });

        this.logger.log(`Payment ${paymentId} confirmed with ${confirmations} confirmations`);
      }
    }

    return { confirmations, required: requiredConfirmations };
  }

  private getRequiredConfirmations(network: Network): number {
    switch (network) {
      case Network.TRC20:
        return parseInt(this.configService.get<string>('TRON_CONFIRMATIONS') || '19');
      case Network.ERC20:
        return parseInt(this.configService.get<string>('ETHEREUM_CONFIRMATIONS') || '12');
      case Network.POLYGON:
        return parseInt(this.configService.get<string>('POLYGON_CONFIRMATIONS') || '50');
      default:
        return 12;
    }
  }
}

