import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { BlockchainService } from './blockchain.service';
import { BlockchainWatcherProcessor } from './blockchain-watcher.processor';
import { ConfirmationProcessor } from './confirmation.processor';
import { WalletModule } from '../wallet/wallet.module';
import { InvoiceModule } from '../invoice/invoice.module';

@Module({
  imports: [
    BullModule.registerQueue(
      { name: 'blockchain-watcher' },
      { name: 'confirmations' },
    ),
    WalletModule,
    InvoiceModule,
  ],
  providers: [
    BlockchainService,
    BlockchainWatcherProcessor,
    ConfirmationProcessor,
  ],
  exports: [BlockchainService],
})
export class BlockchainModule {}

