import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AuditService } from './audit.service';
import { PrismaService } from './prisma.module';

@ApiTags('AccessAudit')
@Controller('api')
export class AuditController {
  constructor(
    private readonly audit: AuditService,
    private readonly prisma: PrismaService,
  ) {}

  @Get('health')
  async health() {
    return { status: 'ok', service: 'accessaudit-api', identities: await this.prisma.identitySnapshot.count() };
  }

  @Get('audit/overview')
  overview() {
    return this.audit.getOverview();
  }

  @Post('audit/snapshots')
  ingest(@Body() body: { principal: string; systemName: string; roles: string; daysInactive: number }) {
    return this.audit.ingestSnapshot(body);
  }

  @Post('audit/identities/:id/revoke')
  revoke(@Param('id', ParseIntPipe) id: number) {
    return this.audit.revokeAccess(id);
  }
}
