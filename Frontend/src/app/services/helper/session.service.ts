import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
@Injectable({
  providedIn: 'root',
})
export class SessionService {
  private messageSource = new BehaviorSubject("");
  private formData: any = {};
  currentMessage = this.messageSource.asObservable();

  constructor() {}

  setSesssion(keyValue: { [key: string]: string }): void {
    for (const prop in keyValue) {
      if (keyValue.hasOwnProperty(prop)) {
        window.localStorage.removeItem(prop);
        window.localStorage.setItem(prop, keyValue[prop]);
      }
    }
  }

  setNewUserInfo(message: string) {
    this.messageSource.next(message);
  }

  emptyData() {
    this.messageSource.next('');
  }

  getSession(key: string): string | null {
    return window.localStorage.getItem(key);
  }

  removeSession(key: string): void {
    if (window.localStorage.hasOwnProperty(key)) {
      window.localStorage.removeItem(key);
    }
  }

  removeSessions(): void {
    for (const key in window.localStorage) {
      if (window.localStorage.hasOwnProperty(key)) {
        window.localStorage.removeItem(key);
      }
    }
  }

  getFormData() {
    return this.formData;
  }

  setFormData(data: any) {
    this.formData = { ...this.formData, ...data };
  }
  
}
