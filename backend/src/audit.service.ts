import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { PrismaService } from './prisma.module';
import { SnapshotDto } from './dto';

export function evaluateIdentityRisk(roles: string, daysInactive: number): string {
  const tokens = roles
    .split(',')
    .map((r) => r.trim().toUpperCase())
    .filter(Boolean);
  if (tokens.includes('CREATE_VENDOR') && tokens.includes('APPROVE_PAYMENT')) return 'SOD_CONFLICT';
  if (tokens.includes('ADMIN_FULL')) return 'EXCESSIVE';
  if (daysInactive >= 90) return 'DORMANT';
  return 'NONE';
}

@Injectable()
export class AuditService {
  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue('audit-campaigns') private readonly campaignQueue: Queue,
  ) {}

  async getOverview() {
    const identities = await this.prisma.identitySnapshot.findMany({ orderBy: { id: 'asc' } });
    return {
      metrics: {
        total_identities: identities.length,
        flagged_risks: identities.filter((i) => i.riskFlag !== 'NONE' && i.status === 'ACTIVE').length,
        dormant_accounts: identities.filter((i) => (i.riskFlag === 'DORMANT' || i.daysInactive >= 90) && i.status === 'ACTIVE').length,
        revoked: identities.filter((i) => i.status === 'REVOKED').length,
      },
      identities,
    };
  }

  async ingestSnapshot(dto: SnapshotDto) {
    const riskFlag = evaluateIdentityRisk(dto.roles, dto.daysInactive);
    const existing = await this.prisma.identitySnapshot.findUnique({
      where: { principal_systemName: { principal: dto.principal, systemName: dto.systemName } },
    });
    const rec = existing
      ? await this.prisma.identitySnapshot.update({
          where: { id: existing.id },
          data: { roles: dto.roles, daysInactive: dto.daysInactive, riskFlag },
        })
      : await this.prisma.identitySnapshot.create({
          data: { principal: dto.principal, systemName: dto.systemName, roles: dto.roles, daysInactive: dto.daysInactive, riskFlag, status: 'ACTIVE' },
        });
    if (riskFlag !== 'NONE') {
      await this.campaignQueue.add('policy-evaluated', { principal: rec.principal, riskFlag });
    }
    return rec;
  }

  async revokeAccess(id: number) {
    const existing = await this.prisma.identitySnapshot.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException(`Identity #${id} not found`);
    if (existing.status === 'REVOKED') throw new ConflictException(`Identity #${id} is already revoked`);
    return this.prisma.identitySnapshot.update({
      where: { id },
      data: { status: 'REVOKED' },
    });
  }
}
