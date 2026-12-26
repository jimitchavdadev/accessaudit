import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { PrismaModule } from './prisma.module';
import { AuditController } from './audit.controller';
import { AuditService } from './audit.service';
import { CampaignProcessor } from './campaign.processor';
import { AuthGuard } from './auth.guard';

@Module({
  imports: [
    PrismaModule,
    BullModule.forRoot({
      connection: {
        host: process.env.REDIS_HOST || '127.0.0.1',
        port: Number(process.env.REDIS_PORT || 17004),
      },
    }),
    BullModule.registerQueue({ name: 'audit-campaigns' }),
  ],
  controllers: [AuditController],
  providers: [AuditService, CampaignProcessor, AuthGuard],
})
export class AppModule {}
