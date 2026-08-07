import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface RecentlyWorkedItem {
  farmerId: string;
  farmerCode?: string;
  farmerName?: string;
  resourceId?: string;
  resourceName?: string;
  resourceLabel?: string;
  lastVisitedSection?: string;
  lastVisitedField?: string;
  lastWorkedAt: string; // ISO timestamp
  verificationOfficerId: string;
  verifiedResources?: number;
  totalResources?: number;
  percentage?: number;
}

@Injectable({
  providedIn: 'root'
})
export class RecentlyWorkedService {
  private readonly STORAGE_KEY_PREFIX = 'vo_recently_worked_';

  private itemsSubject = new BehaviorSubject<RecentlyWorkedItem[]>([]);
  items$: Observable<RecentlyWorkedItem[]> = this.itemsSubject.asObservable();

  private activeFarmerSubject = new BehaviorSubject<RecentlyWorkedItem | null>(null);
  activeFarmer$: Observable<RecentlyWorkedItem | null> = this.activeFarmerSubject.asObservable();

  constructor() {
    this.loadFromStorage();
  }

  private getOfficerId(): string {
    try {
      const details = localStorage.getItem('userDetails');
      if (details) {
        const parsed = JSON.parse(details);
        if (parsed.id || parsed._id) return parsed.id || parsed._id;
      }
      const uid = localStorage.getItem('uid');
      if (uid) return uid.replace(/['"]+/g, '');
    } catch (e) {
      console.warn('Error reading officer ID', e);
    }
    return 'default_officer';
  }

  private getStorageKey(): string {
    return `${this.STORAGE_KEY_PREFIX}${this.getOfficerId()}`;
  }

  public loadFromStorage(): void {
    try {
      const raw = localStorage.getItem(this.getStorageKey());
      if (raw) {
        const parsed: RecentlyWorkedItem[] = JSON.parse(raw);
        const sorted = parsed.sort((a, b) => new Date(b.lastWorkedAt).getTime() - new Date(a.lastWorkedAt).getTime());
        this.itemsSubject.next(sorted);
        if (sorted.length > 0) {
          this.activeFarmerSubject.next(sorted[0]);
        }
        return;
      }
    } catch (e) {
      console.error('Failed to load recently worked history', e);
    }
    this.itemsSubject.next([]);
    this.activeFarmerSubject.next(null);
  }

  private saveToStorage(items: RecentlyWorkedItem[]): void {
    try {
      localStorage.setItem(this.getStorageKey(), JSON.stringify(items));
    } catch (e) {
      console.error('Failed to save recently worked history', e);
    }
  }

  /**
   * Records officer activity on a farmer record.
   * Merges with existing record for farmerId if present.
   */
  recordActivity(farmerId: string, partial: Partial<RecentlyWorkedItem>): void {
    if (!farmerId) return;

    const officerId = this.getOfficerId();
    const now = new Date().toISOString();
    const currentList = [...this.itemsSubject.getValue()];

    const existingIndex = currentList.findIndex(item => item.farmerId === farmerId);
    let updatedItem: RecentlyWorkedItem;

    if (existingIndex >= 0) {
      const existing = currentList[existingIndex];
      updatedItem = {
        ...existing,
        ...partial,
        farmerId,
        verificationOfficerId: officerId,
        lastWorkedAt: now,
        lastVisitedSection: partial.lastVisitedSection !== undefined ? partial.lastVisitedSection : existing.lastVisitedSection,
        lastVisitedField: partial.lastVisitedField !== undefined ? partial.lastVisitedField : existing.lastVisitedField,
        resourceName: partial.resourceName !== undefined ? partial.resourceName : existing.resourceName,
        resourceId: partial.resourceId !== undefined ? partial.resourceId : existing.resourceId,
        resourceLabel: partial.resourceLabel !== undefined ? partial.resourceLabel : existing.resourceLabel,
      };
      currentList.splice(existingIndex, 1);
    } else {
      updatedItem = {
        farmerId,
        verificationOfficerId: officerId,
        lastWorkedAt: now,
        ...partial
      };
    }

    currentList.unshift(updatedItem);
    const trimmed = currentList.slice(0, 50);
    this.saveToStorage(trimmed);
    this.itemsSubject.next(trimmed);
    this.activeFarmerSubject.next(trimmed[0]);
  }

  getRecentlyWorkedList(): RecentlyWorkedItem[] {
    return this.itemsSubject.getValue();
  }

  getMostRecentFarmer(): RecentlyWorkedItem | null {
    const list = this.getRecentlyWorkedList();
    return list.length > 0 ? list[0] : null;
  }

  getFarmerWorkedDetails(farmerId: string): RecentlyWorkedItem | undefined {
    return this.getRecentlyWorkedList().find(item => item.farmerId === farmerId);
  }
}
