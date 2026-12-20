import { evaluateIdentityRisk } from '../src/audit.service';

describe('AccessAudit Policy Rules', () => {
  it('flags dormant, SoD conflicts, and excessive admin privileges', () => {
    expect(evaluateIdentityRisk('APP_USER', 95)).toBe('DORMANT');
    expect(evaluateIdentityRisk('CREATE_VENDOR,APPROVE_PAYMENT', 2)).toBe('SOD_CONFLICT');
    expect(evaluateIdentityRisk('ADMIN_FULL', 5)).toBe('EXCESSIVE');
    expect(evaluateIdentityRisk('READ_ONLY', 3)).toBe('NONE');
  });
});
