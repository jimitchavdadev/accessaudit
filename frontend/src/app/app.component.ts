import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Overview {
  metrics: { total_identities: number; flagged_risks: number; dormant_accounts: number; revoked: number };
  identities: Array<{
    id: number;
    principal: string;
    systemName: string;
    roles: string;
    daysInactive: number;
    riskFlag: string;
    status: string;
  }>;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <main style="max-width:1200px;margin:0 auto;padding:24px;">
      <header style="margin-bottom:24px;">
        <h1 style="margin:0;color:#f59e0b;font-size:28px;">AccessAudit</h1>
        <p style="margin:4px 0 0;color:#94a3b8;">Enterprise Permission Auditor — SoD Conflicts, Dormant Accounts &amp; Remediation</p>
      </header>

      <div *ngIf="statusMsg" style="padding:10px 14px;background:#1e293b;border-left:4px solid #f59e0b;border-radius:6px;margin-bottom:16px;">
        {{ statusMsg }}
      </div>

      <section *ngIf="data" style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:24px;">
        <div style="background:#111827;padding:16px;border-radius:12px;border:1px solid #1f2937;">
          <div style="color:#94a3b8;font-size:13px;">Identities</div>
          <div style="font-size:28px;font-weight:700;">{{ data.metrics.total_identities }}</div>
        </div>
        <div style="background:#111827;padding:16px;border-radius:12px;border:1px solid #1f2937;">
          <div style="color:#94a3b8;font-size:13px;">Flagged Risks</div>
          <div style="font-size:28px;font-weight:700;color:#f87171;">{{ data.metrics.flagged_risks }}</div>
        </div>
        <div style="background:#111827;padding:16px;border-radius:12px;border:1px solid #1f2937;">
          <div style="color:#94a3b8;font-size:13px;">Dormant (&ge;90d)</div>
          <div style="font-size:28px;font-weight:700;color:#fbbf24;">{{ data.metrics.dormant_accounts }}</div>
        </div>
        <div style="background:#111827;padding:16px;border-radius:12px;border:1px solid #1f2937;">
          <div style="color:#94a3b8;font-size:13px;">Revoked</div>
          <div style="font-size:28px;font-weight:700;color:#34d399;">{{ data.metrics.revoked }}</div>
        </div>
      </section>

      <section *ngIf="data" style="display:grid;grid-template-columns:1.7fr 1fr;gap:20px;">
        <div style="background:#111827;padding:16px;border-radius:12px;border:1px solid #1f2937;">
          <h2 style="margin:0 0 12px;font-size:18px;">Privilege Review Campaign</h2>
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            <thead>
              <tr style="text-align:left;color:#94a3b8;border-bottom:1px solid #1f2937;">
                <th style="padding:8px;">Principal</th>
                <th style="padding:8px;">System</th>
                <th style="padding:8px;">Roles</th>
                <th style="padding:8px;">Risk</th>
                <th style="padding:8px;">Action</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let i of data.identities" style="border-bottom:1px solid #1e293b;">
                <td style="padding:8px;font-weight:600;">{{ i.principal }}</td>
                <td style="padding:8px;">{{ i.systemName }}</td>
                <td style="padding:8px;">{{ i.roles }}</td>
                <td style="padding:8px;" [style.color]="i.riskFlag === 'NONE' ? '#34d399' : '#f87171'">{{ i.riskFlag }}</td>
                <td style="padding:8px;">
                  <button *ngIf="i.status === 'ACTIVE' && i.riskFlag !== 'NONE'" (click)="revoke(i.id)" style="padding:4px 10px;border-radius:6px;border:none;background:#dc2626;color:white;font-weight:700;cursor:pointer;">
                    Revoke
                  </button>
                  <span *ngIf="i.status === 'REVOKED'" style="color:#94a3b8;">REVOKED</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div style="background:#111827;padding:16px;border-radius:12px;border:1px solid #1f2937;">
          <h2 style="margin:0 0 12px;font-size:18px;">Ingest Identity Snapshot</h2>
          <div style="display:flex;flex-direction:column;gap:10px;">
            <input [(ngModel)]="principal" placeholder="Principal Email" style="padding:8px;border-radius:6px;background:#1e293b;color:white;border:1px solid #334155;" />
            <input [(ngModel)]="systemName" placeholder="System" style="padding:8px;border-radius:6px;background:#1e293b;color:white;border:1px solid #334155;" />
            <input [(ngModel)]="roles" placeholder="Roles" style="padding:8px;border-radius:6px;background:#1e293b;color:white;border:1px solid #334155;" />
            <input type="number" [(ngModel)]="daysInactive" placeholder="Days Inactive" style="padding:8px;border-radius:6px;background:#1e293b;color:white;border:1px solid #334155;" />
            <button (click)="ingest()" style="padding:10px;border-radius:8px;border:none;background:#f59e0b;color:#0f172a;font-weight:700;cursor:pointer;">
              Evaluate Snapshot
            </button>
          </div>
        </div>
      </section>
    </main>
  `
})
export class AppComponent implements OnInit {
  private readonly apiUrl = 'http://127.0.0.1:14704';
  data: Overview | null = null;
  statusMsg = '';
  principal = 'm.ross@corp.local';
  systemName = 'GitHub-Enterprise';
  roles = 'ADMIN_FULL';
  daysInactive = 5;

  async ngOnInit(): Promise<void> {
    await this.refresh();
  }

  async refresh(): Promise<void> {
    const res = await fetch(`${this.apiUrl}/api/audit/overview`);
    this.data = await res.json();
  }

  async ingest(): Promise<void> {
    const res = await fetch(`${this.apiUrl}/api/audit/snapshots`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        principal: this.principal,
        systemName: this.systemName,
        roles: this.roles,
        daysInactive: Number(this.daysInactive)
      })
    });
    if (res.ok) {
      const body = await res.json();
      this.statusMsg = `Evaluated ${this.principal}: risk=${body.riskFlag}.`;
      await this.refresh();
    }
  }

  async revoke(id: number): Promise<void> {
    const res = await fetch(`${this.apiUrl}/api/audit/identities/${id}/revoke`, { method: 'POST' });
    if (res.ok) {
      this.statusMsg = `Revoked excessive access for identity #${id}.`;
      await this.refresh();
    }
  }
}
