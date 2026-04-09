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
    route: any,
    state: RouterStateSnapshot
  ): boolean | Observable<boolean> | Promise<boolean> {
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        if (this.userService.checkParmission(event.urlAfterRedirects)) {
          return true;
        } else {
          localStorage.clear();
          this.router.navigateByUrl('/login');
          return false;
        }
      });
       return true;
  }

  canActivateChild(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean | Observable<boolean> | Promise<boolean> {
    return this.canActivate(route, state);
  }
}
