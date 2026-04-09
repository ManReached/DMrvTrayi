import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private userInformation: any;

  constructor() {
    if (localStorage.getItem('userDetails')) {
      const details: any = localStorage.getItem('userDetails');
      this.userInformation = JSON.parse(details);
    }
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
      navigator.geolocation.getCurrentPosition(resp => {
          resolve({lng: resp.coords.longitude, lat: resp.coords.latitude});
        },
        err => {
          reject(err);
        });
    });
  }

}
