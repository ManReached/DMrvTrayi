import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse,
} from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { UserService } from './services/helper/user.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  private isRefreshing = false;
  private refreshTokenSubject: BehaviorSubject<any> = new BehaviorSubject<any>(
    null
  );
  constructor(private router: Router, private userService: UserService) { }

  intercept(
    req: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<Object>> {
    let authReq = req;
    const token = localStorage.getItem('token');
    console.log('[Interceptor] Outgoing request:', req.url, '| Token present:', !!token);
    if (token != null) {
      authReq = this.addTokenHeader(req, token);
    }
    return next.handle(authReq).pipe(
      catchError((error) => {
        console.error('[Interceptor] HTTP Error on:', authReq.url, error);
        if (
          error instanceof HttpErrorResponse &&
          !authReq.url.includes('/login') &&
          error.status === 401
        ) {
        }
        return throwError(error);
      })
    );
  }


  private addTokenHeader(request: HttpRequest<any>, token: string) {
    if (!request.url.includes('refresh')) {
      return request.clone({
        headers: request.headers.set('Authorization', 'Bearer ' + token),
      });
    } else {
      return request;
    }
    // if (!request.url.includes('refresh')) {
    //   return request.clone({
    //     headers: request.headers.set('Authorization', 'Bearer ' + token).set('X-Requested-With', 'XMLHttpRequest')
    //   });
    // } else {
    //   return request;
    // }
  }

  // canActivate(next: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> {
  //   return this.userService.isLoggedIn.pipe(
  //     take(1),
  //     map((isLoggedIn: boolean) => {
  //       if (!isLoggedIn) {
  //         this.router.navigate(['/login']);
  //         return false;
  //       }
  //       return true;
  //     })
  //   );
  // }
}
