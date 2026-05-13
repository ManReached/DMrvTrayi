import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { ExportService, ExportJob } from 'src/app/services/export.service';
import { Subscription, asyncScheduler } from 'rxjs';
import { throttleTime } from 'rxjs/operators';

@Component({
  selector: 'app-export-notification',
  templateUrl: './export-notification.component.html',
  styleUrls: ['./export-notification.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ExportNotificationComponent implements OnInit, OnDestroy {
  jobs: ExportJob[] = [];
  closingJobs: Set<string> = new Set();
  private autoDismissTimeouts: Map<string, any> = new Map();
  private jobsSubscription!: Subscription;

  constructor(private exportService: ExportService, private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.jobsSubscription = this.exportService.jobs$
      .pipe(throttleTime(300, asyncScheduler, { leading: true, trailing: true }))
      .subscribe(jobs => {
        jobs.forEach(job => {
          if (job.status === 'success' && !this.autoDismissTimeouts.has(job.id)) {
            const timeout = setTimeout(() => {
              this.closeJobAnimated(job.id);
            }, 5000);
            this.autoDismissTimeouts.set(job.id, timeout);
          }
        });
        this.jobs = jobs;
        this.cdr.markForCheck();
      });
  }

  ngOnDestroy(): void {
    this.jobsSubscription.unsubscribe();
    this.autoDismissTimeouts.forEach(timeout => clearTimeout(timeout));
  }

  onClose(job: ExportJob) {
    this.closeJobAnimated(job.id);
  }

  onRetry(job: ExportJob) {
    this.closeJobAnimated(job.id);
  }

  private closeJobAnimated(id: string) {
    if (this.closingJobs.has(id)) return;
    this.closingJobs.add(id);
    this.cdr.markForCheck();
    
    if (this.autoDismissTimeouts.has(id)) {
      clearTimeout(this.autoDismissTimeouts.get(id));
      this.autoDismissTimeouts.delete(id);
    }
    
    setTimeout(() => {
      this.exportService.removeJob(id);
      this.closingJobs.delete(id);
      this.cdr.markForCheck();
    }, 300);
  }

  formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  }

  formatSpeed(bytesPerSecond: number): string {
    if (bytesPerSecond === 0) return '0 B/s';
    const k = 1024;
    const sizes = ['B/s', 'KB/s', 'MB/s', 'GB/s'];
    const i = Math.floor(Math.log(bytesPerSecond) / Math.log(k));
    return parseFloat((bytesPerSecond / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  }
}
