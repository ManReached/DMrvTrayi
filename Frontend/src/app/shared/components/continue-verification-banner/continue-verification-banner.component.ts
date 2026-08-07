import {
  Component,
  Input,
  Output,
  EventEmitter,
  HostListener,
  ViewEncapsulation,
} from '@angular/core';
import { RecentlyWorkedItem } from 'src/app/services/recently-worked.service';

@Component({
  selector: 'app-continue-verification-banner',
  templateUrl: './continue-verification-banner.component.html',
  styleUrls: ['./continue-verification-banner.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class ContinueVerificationBannerComponent {
  @Input() farmer: RecentlyWorkedItem | null = null;
  @Input() progress: { verified: number; total: number; percentage: number } = {
    verified: 0,
    total: 0,
    percentage: 0,
  };
  @Input() lastWorkedText: string = '';

  @Output() continue = new EventEmitter<void>();
  @Output() dismiss = new EventEmitter<void>();

  isDismissing = false;

  @HostListener('window:keydown.escape', ['$event'])
  onEscapeKey(event: KeyboardEvent): void {
    if (this.farmer) {
      this.dismissNotification();
    }
  }

  onContinueClick(): void {
    this.continue.emit();
  }

  dismissNotification(): void {
    this.isDismissing = true;
    setTimeout(() => {
      this.dismiss.emit();
    }, 250);
  }
}
