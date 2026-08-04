import { Component, Input, ChangeDetectionStrategy, OnChanges, SimpleChanges, ElementRef } from '@angular/core';

export interface VerificationStatisticsInput {
  verified?: number;
  pending?: number;
  unverified?: number;
  readOnly?: number;
  total?: number;
  percentage?: number;
}

@Component({
  selector: 'app-resource-progress-ring',
  templateUrl: './resource-progress-ring.component.html',
  styleUrls: ['./resource-progress-ring.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResourceProgressRingComponent implements OnChanges {
  @Input() statistics?: VerificationStatisticsInput;
  @Input() verified: number = 0;
  @Input() pending: number = 0;
  @Input() unverified: number = 0;
  @Input() readOnly: number = 0;
  @Input() total: number = 0;
  @Input() size: number = 24; // 22-24px standard
  @Input() strokeWidth: number = 3;
  @Input() showPercentage: boolean = true;
  @Input() resourceName: string = '';
  @Input() loading: boolean = false;
  @Input() active: boolean = false;

  percentage: number = 0;
  center: number = 12;
  radius: number = 0;
  circumference: number = 0;
  color: string = '#9CA3AF'; // default grey

  // Arc segments calculation for SVG ring
  dashVerified: string = '0 1000';
  offsetVerified: number = 0;

  dashPending: string = '0 1000';
  offsetPending: number = 0;

  dashUnverified: string = '0 1000';
  offsetUnverified: number = 0;

  dashReadOnly: string = '0 1000';
  offsetReadOnly: number = 0;

  showTooltip: boolean = false;
  tooltipStyle: { [key: string]: string } = {};
  tooltipPlacement: 'top' | 'bottom' = 'top';

  constructor(private el: ElementRef) {}

  ngOnChanges(changes: SimpleChanges): void {
    this.calculateRing();
  }

  get effectiveVerified(): number {
    if (this.statistics && typeof this.statistics.verified === 'number') {
      return this.statistics.verified;
    }
    return Number(this.verified) || 0;
  }

  get effectivePending(): number {
    if (this.statistics && typeof this.statistics.pending === 'number') {
      return this.statistics.pending;
    }
    return Number(this.pending) || 0;
  }

  get effectiveUnverified(): number {
    if (this.statistics && typeof this.statistics.unverified === 'number') {
      return this.statistics.unverified;
    }
    return Number(this.unverified) || 0;
  }

  get effectiveReadOnly(): number {
    if (this.statistics && typeof this.statistics.readOnly === 'number') {
      return this.statistics.readOnly;
    }
    return Number(this.readOnly) || 0;
  }

  get effectiveTotal(): number {
    if (this.statistics && typeof this.statistics.total === 'number') {
      return this.statistics.total;
    }
    const sum = this.effectiveVerified + this.effectivePending + this.effectiveUnverified + this.effectiveReadOnly;
    return sum > 0 ? sum : (Number(this.total) || 0);
  }

  get effectivePercentage(): number {
    if (this.statistics && typeof this.statistics.percentage === 'number') {
      return this.statistics.percentage;
    }
    const v = this.effectiveVerified;
    const t = this.effectiveTotal;
    return t > 0 ? Math.min(100, Math.max(0, Math.round((v / t) * 100))) : 0;
  }

  calculateRing(): void {
    const s = this.size || 24;
    const sw = this.strokeWidth || 3;
    this.center = s / 2;
    this.radius = (s - sw) / 2;
    this.circumference = 2 * Math.PI * this.radius;

    const v = this.effectiveVerified;
    const p = this.effectivePending;
    const u = this.effectiveUnverified;
    const r = this.effectiveReadOnly;
    const t = this.effectiveTotal;

    this.percentage = this.effectivePercentage;

    if (this.percentage >= 75) {
      this.color = '#10B981';
    } else if (this.percentage >= 40) {
      this.color = '#F59E0B';
    } else if (this.percentage > 0) {
      this.color = '#EF4444';
    } else {
      this.color = '#9CA3AF';
    }

    const C = this.circumference;
    if (t > 0) {
      const lenV = (v / t) * C;
      const lenP = (p / t) * C;
      const lenU = (u / t) * C;
      const lenR = (r / t) * C;

      this.dashVerified = `${lenV} ${C - lenV}`;
      this.offsetVerified = 0;

      this.dashPending = `${lenP} ${C - lenP}`;
      this.offsetPending = -lenV;

      this.dashUnverified = `${lenU} ${C - lenU}`;
      this.offsetUnverified = -(lenV + lenP);

      this.dashReadOnly = `${lenR} ${C - lenR}`;
      this.offsetReadOnly = -(lenV + lenP + lenU);
    } else {
      this.dashVerified = `0 ${C}`;
      this.dashPending = `0 ${C}`;
      this.dashUnverified = `0 ${C}`;
      this.dashReadOnly = `0 ${C}`;
    }
  }

  onMouseEnter(event: MouseEvent): void {
    if (this.loading) return;
    this.showTooltip = true;
    this.updateTooltipPosition();
  }

  onMouseLeave(): void {
    this.showTooltip = false;
  }

  updateTooltipPosition(): void {
    const nativeEl = this.el.nativeElement as HTMLElement;
    if (!nativeEl) return;

    const rect = nativeEl.getBoundingClientRect();
    const tooltipEstimatedHeight = 145;
    const tooltipEstimatedWidth = 160;

    let top = rect.top - tooltipEstimatedHeight - 8;
    this.tooltipPlacement = 'top';

    if (top < 10) {
      top = rect.bottom + 8;
      this.tooltipPlacement = 'bottom';
    }

    let left = rect.left + (rect.width / 2);
    const windowWidth = window.innerWidth;

    if (left - (tooltipEstimatedWidth / 2) < 10) {
      left = (tooltipEstimatedWidth / 2) + 10;
    } else if (left + (tooltipEstimatedWidth / 2) > windowWidth - 10) {
      left = windowWidth - (tooltipEstimatedWidth / 2) - 10;
    }

    this.tooltipStyle = {
      position: 'fixed',
      top: `${top}px`,
      left: `${left}px`,
      transform: 'translateX(-50%)',
      zIndex: '999999',
    };
  }

  get displayText(): string {
    if (this.showPercentage) {
      return `${this.percentage}%`;
    }
    return `${this.effectiveVerified}/${this.effectiveTotal}`;
  }

  get fontSize(): number {
    if (this.showPercentage) {
      return this.percentage === 100 ? 6.5 : 7;
    }
    return 5.5;
  }
}
