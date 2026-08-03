import { Component, Input, ChangeDetectionStrategy, OnChanges, SimpleChanges, ElementRef } from '@angular/core';

@Component({
  selector: 'app-resource-progress-ring',
  templateUrl: './resource-progress-ring.component.html',
  styleUrls: ['./resource-progress-ring.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResourceProgressRingComponent implements OnChanges {
  @Input() verified: number = 0;
  @Input() pending: number = 0;
  @Input() unverified: number = 0;
  @Input() total: number = 0;
  @Input() size: number = 24; // 22-24px standard
  @Input() strokeWidth: number = 3;
  @Input() showPercentage: boolean = true;
  @Input() resourceName: string = '';
  @Input() loading: boolean = false;
  @Input() active: boolean = false;

  percentage: number = 0;
  strokeDashoffset: number = 0;
  circumference: number = 0;
  radius: number = 0;
  center: number = 12;
  color: string = '#9CA3AF'; // default grey
  showTooltip: boolean = false;
  tooltipStyle: { [key: string]: string } = {};
  tooltipPlacement: 'top' | 'bottom' = 'top';

  constructor(private el: ElementRef) {}

  ngOnChanges(changes: SimpleChanges): void {
    this.calculateRing();
  }

  calculateRing(): void {
    const s = this.size || 24;
    const sw = this.strokeWidth || 3;
    this.center = s / 2;
    this.radius = (s - sw) / 2;
    this.circumference = 2 * Math.PI * this.radius;

    const v = Number(this.verified) || 0;
    const t = Number(this.total) || 0;

    if (t > 0) {
      this.percentage = Math.min(100, Math.max(0, Math.round((v / t) * 100)));
    } else if (v > 0) {
      this.percentage = 100;
    } else {
      this.percentage = 0;
    }

    const progress = this.percentage / 100;
    this.strokeDashoffset = this.circumference * (1 - progress);

    if (this.percentage >= 75) {
      this.color = '#10B981';
    } else if (this.percentage >= 40) {
      this.color = '#F59E0B';
    } else if (this.percentage > 0) {
      this.color = '#EF4444';
    } else {
      this.color = '#9CA3AF';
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
    const tooltipEstimatedHeight = 135;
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
    return `${this.verified || 0}/${this.total || 0}`;
  }

  get fontSize(): number {
    if (this.showPercentage) {
      return this.percentage === 100 ? 6.5 : 7;
    }
    return 5.5;
  }
}
