import { Directive, Input, ElementRef, OnChanges, AfterViewChecked, OnDestroy, SimpleChanges } from '@angular/core';
import { Subscription } from 'rxjs';
import { VerificationService } from '../../services/verification.service';

@Directive({
  selector: '[appVerificationFilterSection]'
})
export class VerificationFilterSectionDirective implements OnChanges, AfterViewChecked, OnDestroy {
  @Input('appVerificationFilterSection') activeFilter: 'ALL' | 'VERIFIED' | 'PENDING' | 'UNVERIFIED' = 'ALL';
  @Input() appVerificationEnabled: boolean = true;

  private statusSub: Subscription;

  constructor(
    private el: ElementRef,
    private verificationService: VerificationService
  ) {
    this.statusSub = this.verificationService.statusChanged$.subscribe(() => {
      this.applyFilter();
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['activeFilter'] || changes['appVerificationEnabled']) {
      this.applyFilter();
    }
  }

  ngAfterViewChecked(): void {
    this.applyFilter();
  }

  ngOnDestroy(): void {
    if (this.statusSub) {
      this.statusSub.unsubscribe();
    }
  }

  private applyFilter(): void {
    const host = this.el.nativeElement as HTMLElement;
    const cards = host.querySelectorAll('.fd-field-card, .fd-doc-card');
    
    if (!this.appVerificationEnabled || !this.activeFilter || this.activeFilter === 'ALL') {
      cards.forEach((card: any) => {
        card.style.display = '';
      });
      return;
    }

    cards.forEach((card: any) => {
      const trigger = card.querySelector('.fvs-trigger');
      if (!trigger) {
        card.style.display = 'none';
        return;
      }

      const isVerified = trigger.classList.contains('fvs-trigger--verified');
      const isPending = trigger.classList.contains('fvs-trigger--pending');
      const isUnverified = trigger.classList.contains('fvs-trigger--unverified');

      let matches = false;
      if (this.activeFilter === 'VERIFIED' && isVerified) matches = true;
      else if (this.activeFilter === 'PENDING' && isPending) matches = true;
      else if (this.activeFilter === 'UNVERIFIED' && isUnverified) matches = true;

      if (matches) {
        card.style.display = '';
      } else {
        card.style.display = 'none';
      }
    });
  }
}
