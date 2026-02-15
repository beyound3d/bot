import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { BlockchainService } from './blockchain.service';
import { Logger } from '@nestjs/common';

@Processor('blockchain-watcher')
export class BlockchainWatcherProcessor extends WorkerHost {
  private readonly logger = new Logger(BlockchainWatcherProcessor.name);

  constructor(private blockchainService: BlockchainService) {
    super();
  }

  async process(job: Job) {
    this.logger.log('Running blockchain watcher job');
    await this.blockchainService.watchInvoiceAddresses();
  }
}

