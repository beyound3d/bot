import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { SchedulerService } from './scheduler.service';
import { InvoiceModule } from '../invoice/invoice.module';
import { BlockchainModule } from '../blockchain/blockchain.module';
import { TreasuryModule } from '../treasury/treasury.module';

@Module({
  imports: [
    BullModule.registerQueue(
      { name: 'blockchain-watcher' },
      { name: 'confirmations' },
      { name: 'treasury-sweeper' },
    ),
    InvoiceModule,
    BlockchainModule,
    TreasuryModule,
  ],
  providers: [SchedulerService],
})
export class SchedulerModule {}

