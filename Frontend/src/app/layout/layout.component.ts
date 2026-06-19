import { Component, OnInit, HostListener, ElementRef } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-layout',
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.scss'],
})
export class LayoutComponent implements OnInit {
  sidebarCollapsed = true;

  // User data
  user: any = null;
  userInitials = '';
  profileDropdownOpen = false;

  constructor(private router: Router, private eRef: ElementRef) {}

  ngOnInit(): void {
    this.loadUser();
  }

  loadUser(): void {
    try {
      const raw = localStorage.getItem('userDetails');
      if (raw) {
        const parsed = JSON.parse(raw);
        this.user = parsed?.data ?? parsed;
        this.userInitials = this.computeInitials(this.user?.fullName || '');
      }
    } catch (e) {}
  }

  computeInitials(name: string): string {
    return name
      .split(' ')
      .filter(Boolean)
      .map((w: string) => w[0].toUpperCase())
      .slice(0, 2)
      .join('');
  }

  toggleSidebar(): void {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }

  onSidebarToggle(collapsed: boolean): void {
    this.sidebarCollapsed = collapsed;
  }

  toggleProfileDropdown(): void {
    this.profileDropdownOpen = !this.profileDropdownOpen;
  }

  goToProfile(): void {
    this.profileDropdownOpen = false;
    this.router.navigateByUrl('/my-profile');
  }

  goToHelp(): void {
    this.profileDropdownOpen = false;
    this.router.navigateByUrl('/help-support');
  }

  logout(): void {
    this.profileDropdownOpen = false;
    localStorage.clear();
    this.router.navigateByUrl('/login');
  }

  /** Close dropdown when clicking outside */
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.eRef.nativeElement.contains(event.target)) {
      this.profileDropdownOpen = false;
    }
  }
}
