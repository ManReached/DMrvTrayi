import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { GoogleMapsModule } from '@angular/google-maps';
import { LoginComponent } from './login/login.component';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MatDialogModule } from '@angular/material/dialog';
import { ToastrModule } from 'ngx-toastr';
import { CarouselModule } from 'ngx-owl-carousel-o';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { AuthInterceptor } from './auth.interceptor';
import { VerifyPhoneComponent } from './verify-phone/verify-phone.component';
import { CsvService } from './services/helper/CsvService';
import { ForgotPasswordComponent } from './forgot-password/forgot-password.component';
import { BackButtonDisableModule } from 'angular-disable-browser-back-button';
import { NgxPaginationModule } from 'ngx-pagination';
import { ResetPasswordComponent } from './reset-password/reset-password.component';
import { MatTabsModule } from '@angular/material/tabs';
import { SharedModule } from './shared/shared.module';


@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    VerifyPhoneComponent,
    ForgotPasswordComponent,
    ResetPasswordComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    GoogleMapsModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    BrowserAnimationsModule,
    MatDialogModule,
    NgxPaginationModule ,
    MatTabsModule,
    ToastrModule.forRoot({
      timeOut: 3000, // 5 seconds
      closeButton: true,
      progressBar: false,
    }),
    CarouselModule,
    HttpClientModule,
    BackButtonDisableModule.forRoot({
      preserveScroll: true
    }),
    SharedModule
  ],
  providers: [
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
    CsvService
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
