import { BadRequestException, ConflictException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { AuditService, evaluateIdentityRisk } from '../src/audit.service';
import { authenticateUser, verifyAuthToken } from '../src/auth.guard';
import { validateSnapshotDto } from '../src/dto';

describe('AccessAudit Policy, Validation, Auth & Service Rules', () => {
  it('flags SoD conflicts, excessive admin privileges, and dormant accounts cleanly', () => {
    expect(evaluateIdentityRisk('READ_ONLY', 95)).toBe('DORMANT');
    expect(evaluateIdentityRisk('READ_ONLY', 89)).toBe('NONE');
    expect(evaluateIdentityRisk('CREATE_VENDOR,APPROVE_PAYMENT', 2)).toBe('SOD_CONFLICT');
    expect(evaluateIdentityRisk('ADMIN_FULL', 120)).toBe('EXCESSIVE');
    expect(evaluateIdentityRisk('SUPER_ADMIN_FULL_TEST', 5)).toBe('NONE');
  });

  it('validates snapshot DTOs and rejects malformed/negative inputs', () => {
    expect(() => validateSnapshotDto(null)).toThrow(BadRequestException);
    expect(() => validateSnapshotDto({ principal: 'a@b.c', systemName: 'Okta', daysInactive: -1, roles: 'READ' })).toThrow(BadRequestException);
    expect(() => validateSnapshotDto({ principal: 'a@b.c', systemName: 'Okta', daysInactive: 5 })).toThrow(BadRequestException);
    const ok = validateSnapshotDto({ principal: ' a@b.c ', systemName: 'Okta', roles: 'ADMIN_FULL', daysInactive: 5 });
    expect(ok).toEqual({ principal: 'a@b.c', systemName: 'Okta', roles: 'ADMIN_FULL', daysInactive: 5 });
  });

  it('issues and verifies auth tokens and rejects invalid credentials', () => {
    expect(() => authenticateUser('admin', 'wrong')).toThrow(UnauthorizedException);
    const res = authenticateUser('admin', 'AdminPass#2026');
    const claims = verifyAuthToken(res.access_token);
    expect(claims.sub).toBe('admin');
    expect(claims.role).toBe('ADMIN');
  });

  it('preserves REVOKED status on re-ingest and throws 404/409 on revoke', async () => {
    const prisma: any = {
      identitySnapshot: {
        findUnique: jest.fn().mockResolvedValueOnce(null).mockResolvedValueOnce({ id: 2, status: 'REVOKED' }).mockResolvedValueOnce({ id: 3, status: 'REVOKED' }),
        update: jest.fn().mockResolvedValue({ id: 3, status: 'REVOKED', riskFlag: 'EXCESSIVE' }),
      },
    };
    const queue: any = { add: jest.fn() };
    const svc = new AuditService(prisma, queue);
    await expect(svc.revokeAccess(999)).rejects.toThrow(NotFoundException);
    await expect(svc.revokeAccess(2)).rejects.toThrow(ConflictException);
    const res = await svc.ingestSnapshot({ principal: 'x@corp.local', systemName: 'AWS', roles: 'ADMIN_FULL', daysInactive: 1 });
    expect(res.status).toBe('REVOKED');
  });
});
