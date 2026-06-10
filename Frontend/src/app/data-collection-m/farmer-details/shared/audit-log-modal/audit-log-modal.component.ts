import { Component, Input, OnInit, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'app-audit-log-modal',
  templateUrl: './audit-log-modal.component.html',
  encapsulation: ViewEncapsulation.None
})
export class AuditLogModalComponent implements OnInit {
  @Input() logs: any[] = [];
  @Input() title = 'Audit Dashboard';
  @Input() isModal = false;

  auditSearchQuery = '';
  auditQuickFilter = 'ALL';
  expandedFields: { [key: string]: boolean } = {};

  quickFilters = [
    { key: 'ALL',           label: 'All' },
    { key: 'STATUS',        label: 'Status Changes' },
    { key: 'VERIFICATION',  label: 'Verification Actions' },
    { key: 'FIELD_UPDATES', label: 'Field Updates' },
    { key: 'DOCUMENTS',     label: 'Documents' },
    { key: 'LOCATION',      label: 'Location' },
    { key: 'BANK_DETAILS',  label: 'Bank Details' },
    { key: 'FARMER_DETAILS',label: 'Farmer Details' },
    { key: 'POP_FIELDS',    label: 'POP Fields' },
  ];

  fieldMeta: { [key: string]: { label: string; category: string } } = {
    villageName:                    { label: 'Village Name',          category: 'LOCATION'        },
    blockName:                      { label: 'Block Name',            category: 'LOCATION'        },
    districtName:                   { label: 'District Name',         category: 'LOCATION'        },
    stateName:                      { label: 'State Name',            category: 'LOCATION'        },
    landmarkOrAddress:              { label: 'Landmark / Address',    category: 'LOCATION'        },
    pincode:                        { label: 'Pincode',               category: 'LOCATION'        },
    bankName:                       { label: 'Bank Name',             category: 'BANK_DETAILS'    },
    branchName:                     { label: 'Branch Name',           category: 'BANK_DETAILS'    },
    ifscCode:                       { label: 'IFSC Code',             category: 'BANK_DETAILS'    },
    accountNumber:                  { label: 'Account Number',        category: 'BANK_DETAILS'    },
    accountType:                    { label: 'Account Type',          category: 'BANK_DETAILS'    },
    accountHolderName:              { label: 'Account Holder Name',   category: 'BANK_DETAILS'    },
    farmerName:                     { label: 'Farmer Name',           category: 'FARMER_DETAILS'  },
    farmerMobile:                   { label: 'Farmer Mobile',         category: 'FARMER_DETAILS'  },
    gender:                         { label: 'Gender',                category: 'FARMER_DETAILS'  },
    age:                            { label: 'Age',                   category: 'FARMER_DETAILS'  },
    maritalStatus:                  { label: 'Marital Status',        category: 'FARMER_DETAILS'  },
    familySize:                     { label: 'Family Size',           category: 'FARMER_DETAILS'  },
    educationLevel:                 { label: 'Education Level',       category: 'FARMER_DETAILS'  },
    farmingExperience:              { label: 'Farming Experience',    category: 'FARMER_DETAILS'  },
    projectName:                    { label: 'Project Name',          category: 'FARMER_DETAILS'  },
    dcName:                         { label: 'Data Collector Name',   category: 'FARMER_DETAILS'  },
    totalLandOwnedInAcres:          { label: 'Total Land Owned',      category: 'FARMER_DETAILS'  },
    totalAreaUnderProjectInAcres:   { label: 'Total Area Under Project', category: 'FARMER_DETAILS' },
    aadhaarNumber:                  { label: 'Aadhaar Number',        category: 'DOCUMENTS'       },
    aadhaarPhotoFront:              { label: 'Aadhaar Front',         category: 'DOCUMENTS'       },
    aadhaarPhotoBack:               { label: 'Aadhaar Back',          category: 'DOCUMENTS'       },
    bankPassbookPhoto:              { label: 'Bank Passbook',         category: 'DOCUMENTS'       },
    passBookPhoto:                  { label: 'Passbook Document',     category: 'DOCUMENTS'       },
    status:                         { label: 'Overall Status',        category: 'STATUS'          },
  };

  ngOnInit(): void {}

  trackByFieldName(index: number, group: any): string {
    return group.fieldName;
  }

  toggleFieldAccordion(fieldName: string): void {
    this.expandedFields[fieldName] = !this.expandedFields[fieldName];
  }

  isFieldExpanded(fieldName: string): boolean {
    return !!this.expandedFields[fieldName];
  }

  getFieldLabel(fieldName: string): string {
    if (this.fieldMeta[fieldName]) return this.fieldMeta[fieldName].label;
    return this.camelToTitle(fieldName);
  }

  getFieldCategory(fieldName: string): string {
    return this.fieldMeta[fieldName]?.category || 'POP_FIELDS';
  }

  get auditSummaryStats() {
    const list = this.logs || [];
    let total = list.length;
    let fieldUpdates = 0;
    let verificationActions = 0;
    let docUpdates = 0;
    list.forEach((log: any) => {
      if (log.action === 'VALUE_CHANGED') fieldUpdates++;
      else if (log.action === 'STATUS_CHANGED') verificationActions++;
      if (this.getFieldCategory(log.fieldName) === 'DOCUMENTS') docUpdates++;
    });
    return { total, fieldUpdates, verificationActions, docUpdates };
  }

  get uniqueFieldsChangedCount(): number {
    const list = this.logs || [];
    const fields = new Set(list.map((l: any) => l.fieldName));
    return fields.size;
  }

  getLastUpdatedAuditDate(): string {
    const list = this.logs || [];
    if (!list.length) return '—';
    const dates = list.map((l: any) => new Date(l.updatedAt).getTime());
    const maxDate = new Date(Math.max(...dates));
    return this.formatDate(maxDate.toISOString());
  }

  get groupedLogs(): any[] {
    const list = this.logs || [];
    const query = this.auditSearchQuery.trim().toLowerCase();
    const filtered = list.filter((log: any) => {
      if (query) {
        const fieldLabel = this.getFieldLabel(log.fieldName).toLowerCase();
        const updatedBy  = (log.updatedByName || '').toLowerCase();
        const comment    = (log.comments || '').toLowerCase();
        if (![fieldLabel, updatedBy, comment].some(s => s.includes(query))) return false;
      }
      if (this.auditQuickFilter !== 'ALL') {
        if (this.auditQuickFilter === 'STATUS')       return log.fieldName === 'status' || log.action === 'STATUS_CHANGED';
        if (this.auditQuickFilter === 'VERIFICATION') return log.action === 'STATUS_CHANGED';
        if (this.auditQuickFilter === 'FIELD_UPDATES') return log.action === 'VALUE_CHANGED';
        if (this.getFieldCategory(log.fieldName) !== this.auditQuickFilter) return false;
      }
      return true;
    });

    const groupsMap: { [f: string]: any[] } = {};
    filtered.forEach((log: any) => {
      if (!groupsMap[log.fieldName]) groupsMap[log.fieldName] = [];
      groupsMap[log.fieldName].push(log);
    });

    const groups = Object.keys(groupsMap).map(fieldName => {
      const fieldLogs = groupsMap[fieldName].sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
      return {
        fieldName,
        label: this.getFieldLabel(fieldName),
        category: this.getFieldCategory(fieldName),
        logs: fieldLogs,
        changeCount: fieldLogs.length,
      };
    });

    return groups.sort((a, b) => {
      const recentA = new Date(a.logs[0].updatedAt).getTime();
      const recentB = new Date(b.logs[0].updatedAt).getTime();
      return recentB - recentA;
    });
  }

  getEventBadgeClass(log: any): string {
    if (this.getFieldCategory(log.fieldName) === 'DOCUMENTS') return 'badge--purple';
    if (log.action === 'VALUE_CHANGED') return 'badge--blue';
    if (log.action === 'STATUS_CHANGED') {
      const status = log.newStatus;
      if (status === 'VERIFIED' || status === 'IN_REVIEW') return 'badge--green';
      if (status === 'EDIT_REQUESTED') return 'badge--orange';
      if (status === 'CLARIFICATION_REQUESTED') return 'badge--red';
    }
    return 'badge--gray';
  }

  getStatusBadgeClass(status: string): string {
    const map: Record<string, string> = {
      VERIFIED:                'badge--verified',
      UNVERIFIED:              'badge--unverified',
      EDIT_REQUESTED:          'badge--edit',
      CLARIFICATION_REQUESTED: 'badge--clarify',
      IN_REVIEW:               'badge--review',
    };
    return map[status] || 'badge--unverified';
  }

  statusLabel(status: string): string {
    const map: Record<string, string> = {
      VERIFIED:                'Verified',
      UNVERIFIED:              'Unverified',
      EDIT_REQUESTED:          'Edit Requested',
      CLARIFICATION_REQUESTED: 'Clarification Requested',
      IN_REVIEW:               'In Review',
      PENDING_VERIFICATION:    'Pending Verification',
    };
    return map[status] || status;
  }

  getInitials(name: string): string {
    if (!name) return 'U';
    return name.charAt(0).toUpperCase();
  }

  formatDate(d: string): string {
    if (!d) return '—';
    try {
      return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch { return d; }
  }

  formatDateTime(d: string): string {
    if (!d) return '—';
    try {
      return new Date(d).toLocaleString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
      });
    } catch { return d; }
  }

  getDisplayValue(value: any): string {
    if (value === null || value === undefined || String(value).trim() === '') return 'Not Available';
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    return String(value);
  }

  camelToTitle(str: string): string {
    if (!str) return '';
    const result = str.replace(/([A-Z])/g, ' $1');
    return result.charAt(0).toUpperCase() + result.slice(1);
  }
}
