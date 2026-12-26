import { BadRequestException } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty() username!: string;
  @ApiProperty() password!: string;
}

export class SnapshotDto {
  @ApiProperty() principal!: string;
  @ApiProperty() systemName!: string;
  @ApiProperty() roles!: string;
  @ApiProperty() daysInactive!: number;
}

export function validateSnapshotDto(raw: unknown): SnapshotDto {
  if (!raw || typeof raw !== 'object') throw new BadRequestException('Invalid JSON payload');
  const body = raw as Record<string, unknown>;
  const principal = typeof body.principal === 'string' ? body.principal.trim() : '';
  const systemName = typeof body.systemName === 'string' ? body.systemName.trim() : '';
  const roles = typeof body.roles === 'string' ? body.roles.trim() : '';
  const daysInactive = Number(body.daysInactive);

  if (!principal || principal.length > 160) throw new BadRequestException('principal is required (max 160 chars)');
  if (!systemName || systemName.length > 80) throw new BadRequestException('systemName is required (max 80 chars)');
  if (!roles || roles.length > 500) throw new BadRequestException('roles is required (max 500 chars)');
  if (!Number.isFinite(daysInactive) || daysInactive < 0 || daysInactive > 36500) {
    throw new BadRequestException('daysInactive must be between 0 and 36500');
  }
  return { principal, systemName, roles, daysInactive: Math.trunc(daysInactive) };
}
