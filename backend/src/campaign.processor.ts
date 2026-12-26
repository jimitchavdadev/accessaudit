import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';

@Processor('audit-campaigns')
export class CampaignProcessor extends WorkerHost {
  private readonly logger = new Logger(CampaignProcessor.name);
  processedCount = 0;

  async process(job: Job<{ principal: string; riskFlag: string }>): Promise<{ processed: boolean }> {
    this.processedCount += 1;
    this.logger.log(`Processed campaign job ${job.id}: principal=${job.data.principal} risk=${job.data.riskFlag}`);
    return { processed: true };
  }
}
