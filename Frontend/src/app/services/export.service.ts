import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';

export type ExportStatus = 'preparing' | 'exporting' | 'success' | 'failed' | 'cancelled';

export interface ExportJob {
  id: string;
  name: string;
  status: ExportStatus;
  message: string;
  error?: string;
  progress?: number;
  startTime?: number;
  estimatedTime?: string;
  downloadedBytes?: number;
  totalBytes?: number;
  downloadSpeed?: number;
  elapsedTime?: number;
}

@Injectable({
  providedIn: 'root'
})
export class ExportService {
  private jobs: ExportJob[] = [];
  private jobsSubject = new Subject<ExportJob[]>();
  public jobs$ = this.jobsSubject.asObservable();

  constructor() { }

  addJob(job: Omit<ExportJob, 'id' | 'progress' | 'startTime' | 'estimatedTime' | 'downloadedBytes' | 'totalBytes' | 'downloadSpeed' | 'elapsedTime'>): ExportJob {
    const id = this.generateId();
    const newJob: ExportJob = {
      ...job,
      id,
      progress: 0,
      startTime: Date.now(),
      estimatedTime: 'Estimating...',
      downloadedBytes: 0,
      totalBytes: 0,
      downloadSpeed: 0,
      elapsedTime: 0
    };
    this.jobs = [...this.jobs, newJob];
    this.jobsSubject.next(this.jobs);
    return newJob;
  }

  updateJob(id: string, updates: Partial<Omit<ExportJob, 'id' | 'startTime'>>) {
    this.jobs = this.jobs.map(job => 
      job.id === id ? { ...job, ...updates } : job
    );
    this.jobsSubject.next(this.jobs);

    if (updates.status === 'success') {
      this.updateJob(id, { progress: 100 });
    }
  }

  removeJob(id: string) {
    this.jobs = this.jobs.filter(job => job.id !== id);
    this.jobsSubject.next(this.jobs);
  }

  private getJobById(id: string): ExportJob | undefined {
    return this.jobs.find(job => job.id === id);
  }

  private generateId(): string {
    return 'export_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }
}
