import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Subject, Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { VerificationService } from '../data-collection-m/farmer-details/services/verification.service';

const apiUrl = environment.apiUrl;

export interface BulkUpdateResult {
  resource: string;
  resourceId: string;
  data: any;
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class VerificationBulkUpdateService {
  private bulkUpdateSuccessSource = new Subject<BulkUpdateResult>();
  bulkUpdateSuccess$ = this.bulkUpdateSuccessSource.asObservable();

  constructor(
    private http: HttpClient,
    private verificationService: VerificationService
  ) {}

  /**
   * Triggers existing backend bulk field verification endpoint.
   * Calls POST /verification/bulkFieldUpdate?resource=${resource}&id=${id}
   * 
   * @param resource Technical name of the resource (e.g. 'farmerDetails', 'plotDetails', 'fertilizerDetailsBaseline')
   * @param id Record / Document ID
   */
  bulkFieldUpdate(resource: string, id: string): Observable<any> {
    const url = `${apiUrl}/verification/bulkFieldUpdate?resource=${encodeURIComponent(resource)}&id=${encodeURIComponent(id)}`;
    return this.http.post(url, {});
  }

  /**
   * Notifies global verification listeners across the application so components
   * automatically update models, field cards, statistics, and history in real-time.
   */
  notifyBulkSuccess(resource: string, resourceId: string, updatedData: any, message?: string): void {
    // Notify global VerificationService so FarmerDetails, PlotDetails, POPs update local state
    this.verificationService.notifyStatusChanged(resource, '*', resourceId, updatedData);

    // Notify bulk-specific subscribers
    this.bulkUpdateSuccessSource.next({
      resource,
      resourceId,
      data: updatedData,
      message
    });
  }
}
