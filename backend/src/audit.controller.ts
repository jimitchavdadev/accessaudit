import { Body, Controller, Get, Param, ParseIntPipe, Post, ServiceUnavailableException, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { AuditService } from './audit.service';
import { PrismaService } from './prisma.module';
import { AuthGuard, Roles, authenticateUser } from './auth.guard';
import { LoginDto, validateSnapshotDto } from './dto';

@ApiTags('AccessAudit')
@Controller('api')
export class AuditController {
  constructor(
    private readonly audit: AuditService,
    private readonly prisma: PrismaService,
    @InjectQueue('audit-campaigns') private readonly campaignQueue: Queue,
  ) {}

  @Post('auth/login')
  login(@Body() body: LoginDto) {
    return authenticateUser(String(body?.username ?? ''), String(body?.password ?? ''));
  }

  @Get('health')
  async health() {
    try {
      const identities = await this.prisma.identitySnapshot.count();
      const client = (await this.campaignQueue.client) as { ping?: () => Promise<string> };
      if (client.ping) await client.ping();
      return { status: 'ok', service: 'accessaudit-api', identities, redis: 'ok' };
    } catch {
      throw new ServiceUnavailableException({ status: 'degraded', service: 'accessaudit-api' });
    }
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Get('audit/overview')
  overview() {
    return this.audit.getOverview();
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Roles('REVIEWER', 'ADMIN')
  @Post('audit/snapshots')
  ingest(@Body() body: unknown) {
    return this.audit.ingestSnapshot(validateSnapshotDto(body));
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Roles('ADMIN')
  @Post('audit/identities/:id/revoke')
  revoke(@Param('id', ParseIntPipe) id: number) {
    return this.audit.revokeAccess(id);
  }
}
