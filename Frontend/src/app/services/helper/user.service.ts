import { Injectable } from '@angular/core';
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PERMISSION_MODULES } from 'src/app/shared/constants/permissions';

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
        if (permissions.includes(key)) {
          const allowedRoutes = obj[key];
          // Check if the current route matches exactly or is a sub-route of any allowed routes
          if (allowedRoutes.some((c: string) => route === c || route.startsWith(c + '/'))) {
            return true;
          }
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
      '/my-profile',
      '/help-support',
      '/warehouse-manager/login',
      '/warehouse-manager/profile',
    ];
    if (baseroutes.includes(route)) {
      return true;
    }

    if (localStorage.getItem('userDetails')) {
      const details: any = localStorage.getItem('userDetails');
      let userInformation = JSON.parse(details);
      
      // Allow everything for SuperAdmin
      if (userInformation?.data?.role === 'SuperAdmin') {
        return true;
      }

      let Obj: any = {};
      PERMISSION_MODULES.forEach((mod: any) => {
        if (mod.routes) {
          Obj[mod.id] = mod.routes;
          if (mod.legacyKeys) {
            mod.legacyKeys.forEach((lk: any) => {
              Obj[lk] = mod.routes!;
            });
          }
        }
      });

      // Allow WarehouseManager role to access their specific routes
      if (userInformation?.data?.roleName === 'WarehouseManager' ||
          userInformation?.data?.role === 'WarehouseManager') {
        const wmRoutes = [
          '/Dashboard',
          '/warehouse-manager/profile',
          '/my-profile',
          '/product-management',
        ];
        if (wmRoutes.some((r) => route === r || route.startsWith(r + '/'))) {
          return true;
        }
        if (
          userInformation?.data?.userPermissions &&
          userInformation.data.userPermissions?.length
        ) {
          const hasPermission = this.checkPermissions(
            Obj,
            userInformation?.data?.userPermissions,
            route
          );
          if (hasPermission) return true;
        }
        return false;
      }

      // Allow VerificationOfficer role to access their specific routes
      if (userInformation?.data?.roleName === 'VerificationOfficer' ||
          userInformation?.data?.role === 'VerificationOfficer') {
        const voRoutes = [
          '/Dashboard',
          '/VerificationOfficers',
          '/Farmers',
          '/FarmerVerification',
        ];
        if (voRoutes.some((r) => route === r || route.startsWith(r + '/'))) {
          return true;
        }
        if (
          userInformation?.data?.userPermissions &&
          userInformation.data.userPermissions?.length
        ) {
          const hasPermission = this.checkPermissions(
            Obj,
            userInformation?.data?.userPermissions,
            route
          );
          if (hasPermission) return true;
        }
        return false;
      }

      // Ensure Admin role or users with DataCollectors permission can access Verification Officers route
      if (userInformation?.data?.roleName === 'Admin' || userInformation?.data?.role === 'Admin' || 
          (userInformation?.data?.userPermissions && userInformation.data.userPermissions.includes('DataCollectors'))) {
        if (route === '/VerificationOfficers' || route.startsWith('/VerificationOfficers/')) {
          return true;
        }
      }

      if (
        userInformation?.data?.userPermissions &&
        userInformation.data.userPermissions?.length
      ) {
        const hasPermission = this.checkPermissions(
          Obj,
          userInformation?.data?.userPermissions,
          route
        );
        return hasPermission;
      }
      return false;
    }
    return false;
  }
}
