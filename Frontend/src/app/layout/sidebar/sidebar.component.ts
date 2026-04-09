import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
})

export class SidebarComponent implements OnInit {
  @ViewChild('scroller1') scroller: ElementRef;
  openSidebar: boolean = true;
  PerMi: any;
  activeSubMenuIndex: number | null = null;

  constructor(private router: Router) {
  }

  
  toggleSubMenu(index: number): void {
    if (this.activeSubMenuIndex === index) {
      this.activeSubMenuIndex = null;
    } else {
      this.activeSubMenuIndex = index;
    }
  }
  
  toggleMain(index: number): void {
    if (this.activeSubMenuIndex === index) {
      this.activeSubMenuIndex = null;
    } else {
      this.activeSubMenuIndex = null;
    }
  }

  openside() {
    this.openSidebar = false;
  }

  ngOnInit(): void {
    this.PerMi = localStorage.getItem('userPermission');
    console.log(this.PerMi);
  }

  logout(): void {
    localStorage.clear();
    this.router.navigateByUrl('/');
  }
}
