import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { InvoiceService } from '../invoice/invoice.service';

@Injectable()
export class SchedulerService implements OnModuleInit {
  constructor(
    @InjectQueue('blockchain-watcher') private watcherQueue: Queue,
    @InjectQueue('confirmations') private confirmationsQueue: Queue,
    @InjectQueue('treasury-sweeper') private sweeperQueue: Queue,
    private invoiceService: InvoiceService,
  ) {}

  async onModuleInit() {
    // Start blockchain watcher (every 30 seconds)
    setInterval(async () => {
      await this.watcherQueue.add('watch', {}, { repeat: { every: 30000 } });
    }, 30000);

    // Start confirmation checker (every 60 seconds)
    setInterval(async () => {
      await this.checkConfirmations();
    }, 60000);

    // Start invoice expiry checker (every 5 minutes)
    setInterval(async () => {
      await this.invoiceService.expireOldInvoices();
    }, 5 * 60 * 1000);

    // Start treasury sweeper (daily)
    setInterval(async () => {
      await this.sweeperQueue.add('sweep', {});
    }, 24 * 60 * 60 * 1000);

    console.log('✅ Scheduler initialized');
  }

  private async checkConfirmations() {
    // Get all detected payments that aren't confirmed yet
    const { PrismaService } = await import('../prisma/prisma.service');
    const prisma = new PrismaService();
    
    try {
      const payments = await prisma.payment.findMany({
        where: {
          confirmedAt: null,
        },
        include: {
          invoice: true,
        },
      });

      for (const payment of payments) {
        await this.confirmationsQueue.add('check', {
          paymentId: payment.id,
          txHash: payment.txHash,
          network: payment.invoice.network,
        });
      }
    } finally {
      await prisma.$disconnect();
    }
  }
}

