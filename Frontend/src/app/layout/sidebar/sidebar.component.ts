import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { hasUserPermission } from 'src/app/shared/constants/permissions';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
})
export class SidebarComponent implements OnInit {
  @Input() isCollapsed = true;
  @Output() toggleEvent = new EventEmitter<boolean>();

  PerMi: any;
  isAdmin = false;
  isWarehouseManager = false;
  activeSubMenuIndex: number | null = null;

  constructor(private router: Router) {}

  toggleSidebar(): void {
    this.isCollapsed = !this.isCollapsed;
    this.toggleEvent.emit(this.isCollapsed);
  }

  toggleSubMenu(index: number): void {
    this.activeSubMenuIndex = this.activeSubMenuIndex === index ? null : index;
  }

  isActive(route: string): boolean {
    return this.router.url.includes(route);
  }

  hasPermission(permissionId: string): boolean {
    if (this.PerMi === 'SuperAdmin' || this.isWarehouseManager) return true;
    return hasUserPermission(this.PerMi, permissionId);
  }

  ngOnInit(): void {
    this.PerMi = localStorage.getItem('userPermission') || '';
    const details = localStorage.getItem('userDetails') || localStorage.getItem('user');
    if (details) {
      try {
        const parsed = JSON.parse(details);
        const userObj = parsed?.data ?? parsed;
        const role = userObj?.role || userObj?.roleName;
        this.isAdmin = role === 'Admin';
        this.isWarehouseManager = role === 'WarehouseManager' || role === 'warehouseManager';
      } catch (e) {}
    }
  }

  logout(): void {
    localStorage.clear();
    this.router.navigateByUrl('/');
  }
}
