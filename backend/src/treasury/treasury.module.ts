import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { TreasuryService } from './treasury.service';
import { TreasurySweeperProcessor } from './treasury-sweeper.processor';
import { WalletModule } from '../wallet/wallet.module';

@Module({
  imports: [
    BullModule.registerQueue({ name: 'treasury-sweeper' }),
    WalletModule,
  ],
  providers: [TreasuryService, TreasurySweeperProcessor],
  exports: [TreasuryService],
})
export class TreasuryModule {}

