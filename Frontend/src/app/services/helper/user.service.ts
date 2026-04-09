import { Injectable } from '@angular/core';
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private userInformation: any;
  urlPath: any;
  PerMi: any;
  constructor(private router: Router, private activatedRoute: ActivatedRoute) {
    if (localStorage.getItem('userDetails')) {
      const details: any = localStorage.getItem('userDetails');
      this.userInformation = JSON.parse(details);
    }
    this.urlPath = localStorage.getItem('urlConvert');
    console.log(this.urlPath);
    this.PerMi = localStorage.getItem('userPermission');
  }

  getUserData() {
    return localStorage.getItem('userData');
  }

  get userInfo(): any {
    return this.userInformation;
  }

  set userInfo(value: any) {
    this.userInformation = value;
  }

  getPosition(): Promise<any> {
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (resp) => {
          resolve({ lng: resp.coords.longitude, lat: resp.coords.latitude });
        },
        (err) => {
          reject(err);
        }
      );
    });
  }

  noWhitespaceValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const isWhitespace = (control.value || '').trim().length === 0;
      return isWhitespace ? { whitespace: true } : null;
    };
  }

  checkPermissions(obj: any, permissions: string[], route: any): boolean {
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        if (
          permissions.includes(key) &&
          obj[key].find((c: any) => c == route)
        ) {
          return true;
        }
      }
    }
    return false;
  }

  getRouteUrl() {
    this.router.events.subscribe((res) => {
      debugger;
      return this.router.url;
    });
  }

  checkParmission(route: any) {
    let baseroutes = [
      '/login',
      '/privacy',
      '/verify-phone',
      '/forgot-password',
      '/reset-password',
    ];
    if (baseroutes.includes(route)) {
      return true;
    }
    let Obj: any = {
      Dashboard: ['/Dashboard'],
      Profile: ['/Role', '/User'],
      Regions: ['/State', '/District', '/Block', '/Village'],
      Practice: ['/Practice'],
      Projects: ['/Projects'],
      Farmers: ['/Farmers'],
      Clients: ['/Clients'],
      DataCollectors: ['/DataCollectors'],
      Configurations: ['/CropType', '/Crop', '/Seeds', '/Intervention'],
      MasterScreens: [
        '/Machinetype',
        '/Machinebrand',
        '/Fertilizer',
        '/SeedTreatment',
        '/SeedTreatmentnames',
        '/Chemicalname',
      ],
      Reports: ['/Reports'],
      Notifications: ['/Notifications'],
      DataCollectorTransfer: ['/dctransfer'],
    };
    if (localStorage.getItem('userDetails')) {
      const details: any = localStorage.getItem('userDetails');
      let userInformation = JSON.parse(details);
      console.log(userInformation, "===userInformation")
      if (
        userInformation?.data?.userPermissions &&
        userInformation.data.userPermissions?.length
      ) {
        const hasPermission = this.checkPermissions(
          Obj,
          userInformation?.data?.userPermissions,
          route
        );
        if (hasPermission) {
          return true;
        } else {
          return false;
        }
      }
      return false;
    }
    return false;
  }
}
