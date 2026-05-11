import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
})
export class SidebarComponent implements OnInit {
  @Input() isCollapsed = true;
  @Output() toggleEvent = new EventEmitter<boolean>();

  PerMi: any;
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

  ngOnInit(): void {
    this.PerMi = localStorage.getItem('userPermission') || '';
  }

  logout(): void {
    localStorage.clear();
    this.router.navigateByUrl('/');
  }
}
