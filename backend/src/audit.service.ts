import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { PrismaService } from './prisma.module';

export function evaluateIdentityRisk(roles: string, daysInactive: number): string {
  const upper = roles.toUpperCase();
  if (daysInactive >= 90) return 'DORMANT';
  if (upper.includes('CREATE_VENDOR') && upper.includes('APPROVE_PAYMENT')) return 'SOD_CONFLICT';
  if (upper.includes('ADMIN_FULL')) return 'EXCESSIVE';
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
        dormant_accounts: identities.filter((i) => i.riskFlag === 'DORMANT' && i.status === 'ACTIVE').length,
        revoked: identities.filter((i) => i.status === 'REVOKED').length,
      },
      identities,
    };
  }

  async ingestSnapshot(dto: { principal: string; systemName: string; roles: string; daysInactive: number }) {
    const riskFlag = evaluateIdentityRisk(dto.roles, dto.daysInactive);
    const rec = await this.prisma.identitySnapshot.upsert({
      where: { principal: dto.principal },
      update: { systemName: dto.systemName, roles: dto.roles, daysInactive: dto.daysInactive, riskFlag, status: 'ACTIVE' },
      create: { principal: dto.principal, systemName: dto.systemName, roles: dto.roles, daysInactive: dto.daysInactive, riskFlag, status: 'ACTIVE' },
    });
    await this.campaignQueue.add('policy-evaluated', { principal: rec.principal, riskFlag });
    return rec;
  }

  async revokeAccess(id: number) {
    return this.prisma.identitySnapshot.update({
      where: { id },
      data: { status: 'REVOKED', riskFlag: 'NONE' },
    });
  }
}
