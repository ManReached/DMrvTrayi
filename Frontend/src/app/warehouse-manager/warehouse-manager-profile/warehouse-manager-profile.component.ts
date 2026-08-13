import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/services/api.service';
import { SessionService } from 'src/app/services/helper/session.service';

const phonepanRegex = /^(\d{10}|\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3}))$/;

@Component({
  selector: 'app-warehouse-manager-profile',
  templateUrl: './warehouse-manager-profile.component.html',
  styleUrls: ['./warehouse-manager-profile.component.scss']
})
export class WarehouseManagerProfileComponent implements OnInit {
  @ViewChild('updateProfileModal') updateProfileModal!: TemplateRef<any>;
  @ViewChild('changePasswordModal') changePasswordModal!: TemplateRef<any>;

  user: any = null;
  loading = true;
  submitting = false;

  updateProfileForm!: FormGroup;
  changePasswordForm!: FormGroup;

  updateSubmitted = false;
  passwordSubmitted = false;

  previewUrl: string = '';
  selectedFile: File | null = null;
  imageOriginalName: string = '';
  imageblobName: string = '';
  imageDataUrl: string = '';

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private apiService: ApiService,
    private toastr: ToastrService,
    private modalService: NgbModal,
    private sessionService: SessionService
  ) {
    this.initForms();
  }

  ngOnInit(): void {
    this.loadProfile();
  }

  private initForms(): void {
    this.updateProfileForm = this.fb.group({
      fullName: ['', [Validators.required, Validators.pattern("^[a-zA-Z -']+$")]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(phonepanRegex)]]
    });

    this.changePasswordForm = this.fb.group({
      newPassword: ['', [Validators.required, Validators.minLength(4)]],
      confirmPassword: ['', [Validators.required]]
    });
  }

  public loadProfile(): void {
    try {
      const raw = localStorage.getItem('userDetails') || localStorage.getItem('user');
      if (raw) {
        const parsed = JSON.parse(raw);
        this.user = parsed?.data ?? parsed;
      }
    } catch (e) {
      console.error('WarehouseManagerProfileComponent: error reading user', e);
    }
    this.loading = false;
  }

  public getInitials(): string {
    const name: string = this.user?.fullName || 'WM';
    return name
      .split(' ')
      .filter(Boolean)
      .map((w: string) => w[0].toUpperCase())
      .slice(0, 2)
      .join('');
  }

  // Open Update Profile Modal
  public openUpdateProfileModal(): void {
    if (!this.user) return;
    this.updateSubmitted = false;
    
    let rawPhone = this.user.phone || '';
    if (rawPhone.startsWith('+91')) {
      rawPhone = rawPhone.substring(3);
    } else if (rawPhone.startsWith('91') && rawPhone.length === 12) {
      rawPhone = rawPhone.substring(2);
    }

    this.updateProfileForm.patchValue({
      fullName: this.user.fullName || '',
      email: this.user.email || '',
      phone: rawPhone
    });

    if (this.user.photo?.url) {
      this.previewUrl = this.user.photo.url;
      this.imageDataUrl = this.user.photo.url;
      this.imageOriginalName = this.user.photo.originalName || '';
      this.imageblobName = this.user.photo.blobName || '';
    } else {
      this.previewUrl = '';
      this.imageDataUrl = '';
    }

    this.modalService.open(this.updateProfileModal, { centered: true, size: 'md' });
  }

  // Handle Photo selection
  public onFileSelected(event: any): void {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      this.toastr.error('Please select a valid image file', 'Error');
      return;
    }

    this.selectedFile = file;
    this.previewUrl = URL.createObjectURL(file);

    const formData = new FormData();
    formData.append('image', file);
    this.apiService.addImages(formData).subscribe({
      next: (res: any) => {
        if (res?.data) {
          this.imageOriginalName = res.data.originalName;
          this.imageblobName = res.data.blobName;
          this.imageDataUrl = res.data.url;
        }
      },
      error: () => {
        this.toastr.error('Failed to upload image', 'Error');
      }
    });
  }

  // Submit Update Profile
  public submitUpdateProfile(): void {
    this.updateSubmitted = true;
    if (this.updateProfileForm.invalid) return;

    this.submitting = true;
    const formVal = this.updateProfileForm.value;
    const userId = this.user?.id || this.user?._id;

    const payload: any = {
      fullName: formVal.fullName,
      email: formVal.email,
      phone: formVal.phone,
      photo: {
        originalName: this.imageOriginalName || this.user?.photo?.originalName || '',
        blobName: this.imageblobName || this.user?.photo?.blobName || '',
        url: this.imageDataUrl || this.user?.photo?.url || ''
      }
    };

    this.apiService.warehouseManagerUpdate(payload, userId).subscribe({
      next: (res: any) => {
        this.submitting = false;
        if (res?.status === true || res?.msg?.toLowerCase().includes('success')) {
          this.toastr.success(res?.msg || 'Profile updated successfully');
          this.modalService.dismissAll();

          // Update local user state
          const updatedUser = { ...this.user, ...payload };
          this.user = updatedUser;
          
          const detailsRaw = localStorage.getItem('userDetails');
          if (detailsRaw) {
            try {
              const detailsObj = JSON.parse(detailsRaw);
              if (detailsObj?.data) {
                detailsObj.data = updatedUser;
                localStorage.setItem('userDetails', JSON.stringify(detailsObj));
              } else {
                localStorage.setItem('userDetails', JSON.stringify(updatedUser));
              }
            } catch (e) {}
          }
          localStorage.setItem('user', JSON.stringify(updatedUser));
        } else {
          this.toastr.error(res?.msg || 'Failed to update profile');
        }
      },
      error: (err) => {
        this.submitting = false;
        this.toastr.error(err?.error?.error || err?.error?.msg || 'Failed to update profile');
      }
    });
  }

  // Open Change Password Modal
  public openChangePasswordModal(): void {
    this.passwordSubmitted = false;
    this.changePasswordForm.reset();
    this.modalService.open(this.changePasswordModal, { centered: true, size: 'md' });
  }

  // Submit Change Password
  public submitChangePassword(): void {
    this.passwordSubmitted = true;
    if (this.changePasswordForm.invalid) return;

    const { newPassword, confirmPassword } = this.changePasswordForm.value;
    if (newPassword !== confirmPassword) {
      this.toastr.error('Passwords do not match');
      return;
    }

    this.submitting = true;
    const userId = this.user?.id || this.user?._id;

    this.apiService.warehouseManagerUpdate({ password: newPassword }, userId).subscribe({
      next: (res: any) => {
        this.submitting = false;
        if (res?.status === true || res?.msg?.toLowerCase().includes('success')) {
          this.toastr.success(res?.msg || 'Password updated successfully');
          this.modalService.dismissAll();
        } else {
          this.toastr.error(res?.msg || 'Failed to update password');
        }
      },
      error: (err) => {
        this.submitting = false;
        this.toastr.error(err?.error?.error || err?.error?.msg || 'Failed to update password');
      }
    });
  }

  // Logout Function
  public logout(): void {
    localStorage.clear();
    this.sessionService.emptyData();
    this.router.navigate(['/login']);
    this.toastr.success('Logged out successfully');
  }

  public dismissModal(): void {
    this.modalService.dismissAll();
  }
}
