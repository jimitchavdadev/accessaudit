import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LoginPanelComponent } from './login-panel.component';

interface Overview {
  metrics: { total_identities: number; flagged_risks: number; dormant_accounts: number; revoked: number };
  identities: Array<{ id: number; principal: string; systemName: string; roles: string; daysInactive: number; riskFlag: string; status: string }>;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, LoginPanelComponent],
  template: `
    <app-login-panel *ngIf="!token" [apiUrl]="apiUrl" (authenticated)="onAuthenticated($event)"></app-login-panel>
    <main *ngIf="token" style="max-width:1200px;margin:0 auto;padding:24px;">
      <header style="display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;align-items:center;margin-bottom:24px;">
        <div>
          <h1 style="margin:0;color:#f59e0b;font-size:28px;">AccessAudit</h1>
          <p style="margin:4px 0 0;color:#94a3b8;">Enterprise Permission Auditor — SoD Conflicts, Dormant Accounts &amp; Remediation</p>
        </div>
        <div style="display:flex;gap:10px;align-items:center;">
          <span style="font-size:13px;color:#cbd5e1;">{{ userLabel }}</span>
          <button type="button" (click)="signOut()" style="padding:8px 12px;border-radius:8px;background:#334155;color:white;border:none;cursor:pointer;">Sign Out</button>
        </div>
      </header>

      <div *ngIf="errorMsg" role="alert" style="padding:10px 14px;background:#450a0a;color:#fecaca;border-left:4px solid #ef4444;border-radius:6px;margin-bottom:16px;">{{ errorMsg }}</div>
      <div *ngIf="statusMsg" style="padding:10px 14px;background:#1e293b;border-left:4px solid #f59e0b;border-radius:6px;margin-bottom:16px;">{{ statusMsg }}</div>
      <p *ngIf="loading && !data" style="color:#94a3b8;">Loading identity campaign...</p>

      <section *ngIf="data" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:16px;margin-bottom:24px;">
        <div style="background:#111827;padding:16px;border-radius:12px;border:1px solid #1f2937;"><div style="color:#94a3b8;font-size:13px;">Identities</div><div style="font-size:28px;font-weight:700;">{{ data.metrics.total_identities }}</div></div>
        <div style="background:#111827;padding:16px;border-radius:12px;border:1px solid #1f2937;"><div style="color:#94a3b8;font-size:13px;">Flagged Risks</div><div style="font-size:28px;font-weight:700;color:#f87171;">{{ data.metrics.flagged_risks }}</div></div>
        <div style="background:#111827;padding:16px;border-radius:12px;border:1px solid #1f2937;"><div style="color:#94a3b8;font-size:13px;">Dormant (&ge;90d)</div><div style="font-size:28px;font-weight:700;color:#fbbf24;">{{ data.metrics.dormant_accounts }}</div></div>
        <div style="background:#111827;padding:16px;border-radius:12px;border:1px solid #1f2937;"><div style="color:#94a3b8;font-size:13px;">Revoked</div><div style="font-size:28px;font-weight:700;color:#34d399;">{{ data.metrics.revoked }}</div></div>
      </section>

      <section *ngIf="data" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:20px;">
        <div style="background:#111827;padding:16px;border-radius:12px;border:1px solid #1f2937;overflow-x:auto;">
          <h2 style="margin:0 0 12px;font-size:18px;">Privilege Review Campaign</h2>
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            <thead><tr style="text-align:left;color:#94a3b8;border-bottom:1px solid #1f2937;"><th style="padding:8px;">Principal</th><th style="padding:8px;">System</th><th style="padding:8px;">Roles</th><th style="padding:8px;">Inactive</th><th style="padding:8px;">Risk</th><th style="padding:8px;">Action</th></tr></thead>
            <tbody>
              <tr *ngFor="let i of data.identities" style="border-bottom:1px solid #1e293b;">
                <td style="padding:8px;font-weight:600;">{{ i.principal }}</td>
                <td style="padding:8px;">{{ i.systemName }}</td>
                <td style="padding:8px;">{{ i.roles }}</td>
                <td style="padding:8px;">{{ i.daysInactive }}d</td>
                <td style="padding:8px;" [style.color]="i.riskFlag === 'NONE' ? '#34d399' : '#f87171'">{{ i.riskFlag }}</td>
                <td style="padding:8px;">
                  <button *ngIf="i.status === 'ACTIVE' && i.riskFlag !== 'NONE' && userRole === 'ADMIN'" (click)="revoke(i.id, i.riskFlag)" style="padding:4px 10px;border-radius:6px;border:none;background:#dc2626;color:white;font-weight:700;cursor:pointer;">Revoke</button>
                  <span *ngIf="i.status === 'REVOKED'" style="color:#94a3b8;">REVOKED</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div style="background:#111827;padding:16px;border-radius:12px;border:1px solid #1f2937;">
          <h2 style="margin:0 0 12px;font-size:18px;">Ingest Identity Snapshot</h2>
          <div style="display:flex;flex-direction:column;gap:10px;">
            <input aria-label="Principal Email" [(ngModel)]="principal" placeholder="Principal Email" style="padding:8px;border-radius:6px;background:#1e293b;color:white;border:1px solid #334155;" />
            <input aria-label="System" [(ngModel)]="systemName" placeholder="System" style="padding:8px;border-radius:6px;background:#1e293b;color:white;border:1px solid #334155;" />
            <input aria-label="Roles" [(ngModel)]="roles" placeholder="Roles" style="padding:8px;border-radius:6px;background:#1e293b;color:white;border:1px solid #334155;" />
            <input aria-label="Days Inactive" type="number" min="0" [(ngModel)]="daysInactive" placeholder="Days Inactive" style="padding:8px;border-radius:6px;background:#1e293b;color:white;border:1px solid #334155;" />
            <button [disabled]="busy" (click)="ingest()" style="padding:10px;border-radius:8px;border:none;background:#f59e0b;color:#0f172a;font-weight:700;cursor:pointer;">Evaluate Snapshot</button>
          </div>
        </div>
      </section>
    </main>
  `
})
export class AppComponent implements OnInit {
  readonly apiUrl = (globalThis as { __ACCESSAUDIT_API_URL__?: string }).__ACCESSAUDIT_API_URL__ || 'http://127.0.0.1:14704';
  token = localStorage.getItem('aa_token') || '';
  userRole = localStorage.getItem('aa_role') || '';
  userLabel = localStorage.getItem('aa_user') || '';
  data: Overview | null = null;
  statusMsg = '';
  errorMsg = '';
  loading = false;
  busy = false;
  principal = 'm.ross@corp.local';
  systemName = 'GitHub-Enterprise';
  roles = 'ADMIN_FULL';
  daysInactive = 5;

  async ngOnInit(): Promise<void> {
    if (this.token) await this.refresh();
  }

  onAuthenticated(ev: { token: string; username: string; role: string }): void {
    localStorage.setItem('aa_token', ev.token);
    localStorage.setItem('aa_role', ev.role);
    localStorage.setItem('aa_user', `${ev.username} (${ev.role})`);
    this.token = ev.token;
    this.userRole = ev.role;
    this.userLabel = `${ev.username} (${ev.role})`;
    void this.refresh();
  }

  signOut(): void {
    localStorage.removeItem('aa_token');
    localStorage.removeItem('aa_role');
    localStorage.removeItem('aa_user');
    this.token = '';
    this.data = null;
  }

  async refresh(): Promise<void> {
    this.loading = true;
    this.errorMsg = '';
    try {
      const res = await fetch(`${this.apiUrl}/api/audit/overview`, { headers: { Authorization: `Bearer ${this.token}` } });
      if (res.status === 401) return this.signOut();
      if (!res.ok) throw new Error(`Failed to load overview (${res.status})`);
      this.data = await res.json();
    } catch (err) {
      this.errorMsg = err instanceof Error ? err.message : 'Unable to reach AccessAudit API';
    } finally {
      this.loading = false;
    }
  }

  async ingest(): Promise<void> {
    this.errorMsg = '';
    this.busy = true;
    try {
      const res = await fetch(`${this.apiUrl}/api/audit/snapshots`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${this.token}` },
        body: JSON.stringify({ principal: this.principal, systemName: this.systemName, roles: this.roles, daysInactive: Number(this.daysInactive) }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        this.errorMsg = body.message || `Snapshot failed (${res.status})`;
        return;
      }
      const body = await res.json();
      this.statusMsg = `Evaluated ${this.principal}: risk=${body.riskFlag}.`;
      await this.refresh();
    } catch {
      this.errorMsg = 'Network error while evaluating snapshot';
    } finally {
      this.busy = false;
    }
  }

  async revoke(id: number, riskFlag: string): Promise<void> {
    this.errorMsg = '';
    try {
      const res = await fetch(`${this.apiUrl}/api/audit/identities/${id}/revoke`, {
        method: 'POST', headers: { Authorization: `Bearer ${this.token}` },
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        this.errorMsg = body.message || `Revoke failed (${res.status})`;
        return;
      }
      this.statusMsg = `Revoked ${riskFlag} access for identity #${id}.`;
      await this.refresh();
    } catch {
      this.errorMsg = 'Network error while revoking access';
    }
  }
}
