import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit {
  user: any = null;
  loading = true;

  ngOnInit(): void {
    this.loadProfile();
  }

  public loadProfile(): void {
    try {
      // Support both storage keys: 'userDetails' (admin) and 'user' (verification officer)
      const raw = localStorage.getItem('userDetails') || localStorage.getItem('user');
      if (raw) {
        const parsed = JSON.parse(raw);
        // userDetails wraps in { data: { ... } }, 'user' stores directly
        this.user = parsed?.data ?? parsed;
      }
    } catch (e) {
      console.error('ProfileComponent: error reading user', e);
    }
    this.loading = false;
  }

  public getInitials(): string {
    const name: string = this.user?.fullName || '';
    return name
      .split(' ')
      .filter(Boolean)
      .map((w: string) => w[0].toUpperCase())
      .slice(0, 2)
      .join('');
  }

  public formatDate(dateStr: string): string {
    if (!dateStr) return 'N/A';
    try {
      return new Date(dateStr).toLocaleDateString('en-IN', {
        year: 'numeric', month: 'long', day: 'numeric'
      });
    } catch { return dateStr; }
  }

  public getBlocks(): string[] {
    const blocks = this.user?.blocks || [];
    return blocks.map((b: any) => b.blockName || b.Name || '').filter(Boolean);
  }

  public getVillages(): string[] {
    const villages = this.user?.villages || [];
    return villages.map((v: any) => v.villageName || v.Name || '').filter(Boolean);
  }

  public getPermissions(): string[] {
    return this.user?.userPermissions || [];
  }
}

