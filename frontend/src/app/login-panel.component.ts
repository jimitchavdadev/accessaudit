import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-login-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <main style="max-width:420px;margin:80px auto;padding:24px;background:#111827;border-radius:12px;border:1px solid #1f2937;">
      <h1 style="margin:0 0 6px;color:#f59e0b;font-size:26px;">AccessAudit</h1>
      <p style="margin:0 0 18px;color:#94a3b8;font-size:14px;">Auditor Authentication Required</p>
      <div *ngIf="error" role="alert" style="padding:10px;background:#450a0a;color:#fecaca;border-radius:6px;margin-bottom:12px;font-size:13px;">{{ error }}</div>
      <form (ngSubmit)="submit()" style="display:flex;flex-direction:column;gap:10px;">
        <label style="font-size:13px;color:#cbd5e1;">Username
          <input aria-label="Username" name="username" [(ngModel)]="username" required style="width:100%;margin-top:4px;padding:8px;border-radius:6px;background:#1e293b;color:white;border:1px solid #334155;box-sizing:border-box;" />
        </label>
        <label style="font-size:13px;color:#cbd5e1;">Password
          <input aria-label="Password" name="password" type="password" [(ngModel)]="password" required style="width:100%;margin-top:4px;padding:8px;border-radius:6px;background:#1e293b;color:white;border:1px solid #334155;box-sizing:border-box;" />
        </label>
        <button type="submit" [disabled]="busy" style="padding:10px;border-radius:8px;border:none;background:#f59e0b;color:#0f172a;font-weight:700;cursor:pointer;">
          {{ busy ? 'Signing in...' : 'Sign In' }}
        </button>
      </form>
    </main>
  `,
})
export class LoginPanelComponent {
  @Input() apiUrl = '';
  @Output() authenticated = new EventEmitter<{ token: string; username: string; role: string }>();
  username = 'admin';
  password = 'AdminPass#2026';
  error = '';
  busy = false;

  async submit(): Promise<void> {
    this.error = '';
    this.busy = true;
    try {
      const res = await fetch(`${this.apiUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: this.username, password: this.password }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        this.error = body.message || 'Authentication failed';
        return;
      }
      const data = await res.json();
      this.authenticated.emit({ token: data.access_token, username: data.username, role: data.role });
    } catch {
      this.error = 'Unable to reach AccessAudit API';
    } finally {
      this.busy = false;
    }
  }
}
