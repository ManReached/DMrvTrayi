import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-layout',
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.scss'],
})
export class LayoutComponent implements OnInit {
  sidebarCollapsed = false;
  userName = 'Admin User';
  userRole = 'Super Admin';

  ngOnInit(): void {
    const name = localStorage.getItem('userName');
    const role = localStorage.getItem('userPermission');
    if (name) this.userName = name;
    if (role) this.userRole = role === 'SuperAdmin' ? 'Super Admin' : role;
  }

  toggleSidebar(): void {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }

  onSidebarToggle(collapsed: boolean): void {
    this.sidebarCollapsed = collapsed;
  }
}
