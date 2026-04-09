import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor, HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, filter, switchMap, take } from 'rxjs/operators';
import { ApiService } from './services/api.service';
import { Router } from '@angular/router';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  private isRefreshing = false;
  private refreshTokenSubject: BehaviorSubject<any> = new BehaviorSubject<any>(null);
  constructor(private router: Router, private authService: ApiService) { }
  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<Object>> {
    let authReq = req;
    const token = localStorage.getItem('token');
    if (token != null) {
      authReq = this.addTokenHeader(req, token);
    }
    return next.handle(authReq)
      .pipe(catchError(error => {
        if (error instanceof HttpErrorResponse && !authReq.url.includes('signin') && error.status === 401) {
        }
        return throwError(error);
      }));
  }


  private addTokenHeader(request: HttpRequest<any>, token: string) {
    if (!request.url.includes('refresh')) {
      return request.clone({ headers: request.headers.set('Authorization', "Bearer " + token) });
    }
    else {
      return request;
    }
  }
}
