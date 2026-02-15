import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { TreasuryService } from './treasury.service';
import { Logger } from '@nestjs/common';

@Processor('treasury-sweeper')
export class TreasurySweeperProcessor extends WorkerHost {
  private readonly logger = new Logger(TreasurySweeperProcessor.name);

  constructor(private treasuryService: TreasuryService) {
    super();
  }

  async process(job: Job) {
    this.logger.log('Running treasury sweeper job');
    return this.treasuryService.sweepFunds();
  }
}

