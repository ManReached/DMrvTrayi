import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { ApiService } from 'src/app/services/api.service';

@Injectable({
  providedIn: 'root'
})
export class HistoryService {
  private modalOpenSource = new BehaviorSubject<boolean>(false);
  modalOpen$ = this.modalOpenSource.asObservable();

  fieldName: string | null = null;
  fieldLabel = '';
  entityId?: string;
  historyLogs: any[] = [];

  constructor(private apiService: ApiService) {}

  openHistory(
    fieldKey: string,
    fieldLabel: string,
    entityId?: string,
    customLogs?: any[],
    resourceName?: string,
    objectId?: string
  ): void {
    this.fieldName = fieldKey;
    this.fieldLabel = fieldLabel;
    this.entityId = entityId;

    if (customLogs && customLogs.length > 0) {
      this.historyLogs = [...customLogs]
        .filter((l: any) => l.fieldName === fieldKey)
        .sort((a: any, b: any) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
      this.modalOpenSource.next(true);
    } else if (resourceName && entityId) {
      this.apiService.getVerificationStatus(resourceName, entityId, objectId, fieldKey).subscribe({
        next: (res: any) => {
          if (res?.status && res.data) {
            const fieldData = res.data.fields?.find((f: any) => f.fieldName === fieldKey);
            this.historyLogs = fieldData?.audits || res.data.audits || [];
          } else {
            this.historyLogs = [];
          }
          this.modalOpenSource.next(true);
        },
        error: () => {
          this.historyLogs = [];
          this.modalOpenSource.next(true);
        }
      });
    } else {
      this.historyLogs = [];
      this.modalOpenSource.next(true);
    }
  }

  closeHistory(): void {
    this.modalOpenSource.next(false);
  }

  get historyStats() {
    const total = this.historyLogs.length;
    const statusChanges = this.historyLogs.filter(l => l.action === 'STATUS_CHANGED').length;
    const dataUpdates   = this.historyLogs.filter(l => l.action === 'VALUE_CHANGED').length;
    const editRequests  = this.historyLogs.filter(l => l.action === 'EDIT_REQUESTED').length;
    return { total, statusChanges, dataUpdates, editRequests };
  }
}
