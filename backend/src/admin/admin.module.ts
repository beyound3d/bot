import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { InvoiceModule } from '../invoice/invoice.module';
import { TreasuryModule } from '../treasury/treasury.module';

@Module({
  imports: [InvoiceModule, TreasuryModule],
  controllers: [AdminController],
})
export class AdminModule {}

