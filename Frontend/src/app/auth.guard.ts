import { Injectable } from '@angular/core';
import {
  Router,
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  CanActivate,
  CanActivateChild,
  NavigationEnd,
  ActivatedRoute,
} from '@angular/router';
import { Observable, filter } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { UserService } from './services/helper/user.service';

@Injectable({
  providedIn: 'root',
})
export class AuthGuard implements CanActivate, CanActivateChild {
  urlNew: any;

  constructor(
    private router: Router,
    private userService: UserService,
    private toastrService: ToastrService,
    private activatedRoute: ActivatedRoute
  ) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean {
    const tokenExists = !!localStorage.getItem('Token');
    let authState: any = null;
    try {
      const details = localStorage.getItem('userDetails');
      if (details) {
        authState = JSON.parse(details);
      }
    } catch (e) {}

    console.log('Clicked Menu:', route.routeConfig?.path);
    console.log('Route:', route);
    console.log('Current Path:', this.router.url);
    console.log('Target Path:', state.url);
    console.log('Auth State:', authState);
    console.log('Token Exists:', tokenExists);

    if (this.userService.checkParmission(state.url)) {
      return true;
    } else {
      console.warn('AuthGuard: Access denied for', state.url);
      if (tokenExists) {
        this.toastrService.error('You do not have permission to access this page.');
        this.router.navigate(['/Dashboard']);
        return false;
      } else {
        localStorage.clear();
        this.router.navigate(['/login']);
        return false;
      }
    }
  }

  canActivateChild(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean | Observable<boolean> | Promise<boolean> {
    return this.canActivate(route, state);
  }
}
