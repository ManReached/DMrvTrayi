import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
})
export class SidebarComponent implements OnInit {
  @ViewChild('scroller1') scroller: ElementRef;
  openSidebar: boolean = true;
  isCourtMenu = false;
  isCourtMenuToggled = false;
  PerMi: any;

  menuSidebar = [
    {
      link_name: 'Dashboard',
      link: '/dashboard',
      icon: 'dashIcon',
      sub_menu: [],
      PerMi : 'Dashboard',
    },
    {
      link_name: 'Profile',
      link: null,
      icon: 'profileIcon',
      sub_menu: [
        {
          link_name: 'Role',
          link: '/role',
        },
        {
          link_name: 'User',
          link: '/user',
        }
      ],
      PerMi : 'Profile'
    },
    {
      link_name: 'Region',
      link: null,
      icon: 'regionIcon',
      sub_menu: [
        {
          link_name: 'State',
          link: '/state'
        },
        {
          link_name: 'District',
          link: '/district'
        },
        {
          link_name: 'Block',
          link: '/block'
        },
        {
          link_name: 'Village',
          link: '/village'
        }
      ],
      PerMi : 'regions'
    },
    {
      link_name: 'Practices',
      link: '/model',
      icon: 'projectIcon',
      sub_menu: [],
      PerMi : 'projects'
    },
    {
      link_name: 'Project',
      link: '/project',
      icon: 'projectIcon',
      sub_menu: [],
      PerMi : 'projects'
    },
    {
      link_name: 'Clients',
      link: '/client',
      icon: 'clientIcon',
      sub_menu: [],
      PerMi : 'clients'
    },
    {
      link_name: 'Data Collector',
      link: '/data-collector',
      icon: 'dcIcon',
      sub_menu: [],
    },
    // {
    //   link_name: 'Configurations',
    //   link: null,
    //   icon: 'configIcon',
    //   sub_menu: [
    //     {
    //       link_name: 'Field',
    //       link: '/field',
    //     },
    //     {
    //       link_name: "Dropdowns",
    //       link: '/dropdown',
    //     }
    //   ],
    // },
    {
      link_name: 'Farmers',
      link: '/data-collection',
      icon: 'farmerIcon',
      sub_menu: [],
    },
    {
      link_name: 'Interventions',
      link: null,
      icon: 'interIcon',
      sub_menu: [
        {
          link_name: 'Crop Type',
          link: '/croptype',
        },
        {
          link_name: 'Crop',
          link: '/crop',
        },
        {
          link_name: 'Seed Varieties',
          link: '/seeds',
        },
        {
          link_name: 'Interventions',
          link: '/intervention',
        },
      ],
    },
    {
      link_name: 'Farmers Q&A',
      link: '/qa',
      icon: 'farmerIcon',
      sub_menu: [],
    },
    {
      link_name: 'Reports',
      link: '/report',
      icon: 'reportIcon',
      sub_menu: [],
    },
    {
      link_name: 'Notifications',
      link: '/notification',
      icon: 'notiIcon',
      sub_menu: [],
    },
    // {
    //   link_name: "Global",
    //   link: '/maps',
    //   icon: "globeIcon",
    //   sub_menu: []
    // }
  ];

  isMattersMenu = false;
  isRegionMenu = false;
  isConfigMenu = false;
  isInterMenu = false;
  isProfileMenu = false;
  userDetail = true;
  userName: any;
  isMattersMenuToggled = false;
  isInterMenuToggled = false;
  isConfigMenuToggled = false;
  isProfileMenuToggled = false;
  isMaxSidebar: boolean = true;


  constructor(private router: Router, private route: ActivatedRoute) {
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd));
    // .subscribe((res: any) => {
    //   this.isMattersMenuToggled = res.url.includes('/matter');
    // });
    // this.route.url.subscribe((params) => {
    //   if (this.router.url.includes('dashboard') || this.router.url.includes('location')) {
    //     this.userDetail = false;
    //   }
    // });
  }

  ngOnInit(): void {
    this.PerMi = localStorage.getItem('userPermission');
    // const div = this.scroller.nativeElement as HTMLDivElement;
    // div.addEventListener('mouseover', e => {
    //   console.log('Mouse Over');
    // });
    // div.addEventListener('mouseout', e => {
    //   console.log('Mouse Out');
    // });
  }

  logout(): void {
    localStorage.clear();
    this.router.navigateByUrl('/');
  }

  showSubmenu(itemEl: HTMLElement) {
    itemEl.classList.toggle('showMenu');
  }
}
