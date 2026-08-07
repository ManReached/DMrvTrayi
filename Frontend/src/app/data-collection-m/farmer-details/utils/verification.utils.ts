/**
 * Generic utility functions for Verification Field Status detection and Read-Only classification.
 * Works seamlessly across all resources (Farmer Details, Farm Details, Seasonal POPs, Baseline POPs).
 */

/**
 * Checks whether a given field key exists inside `fieldVerification` of a resource object.
 * Generic implementation checking map/object property existence without hardcoding field names.
 *
 * @param resourceData Target resource object (e.g. farmer, plot, activePopData, operationItem)
 * @param fieldKey Field key to evaluate (e.g. 'farmerName', 'consent_document')
 * @returns boolean true if field exists in fieldVerification, false if not present (Read Only).
 */
export function isFieldVerifiable(resourceData: unknown, fieldKey: string): boolean {
  if (!resourceData || !fieldKey || typeof resourceData !== 'object') return false;

  const res = resourceData as Record<string, unknown>;
  const fv = res['fieldVerification'];
  if (!fv) return false;

  if (typeof (fv as { has?: (k: string) => boolean }).has === 'function') {
    return (fv as { has: (k: string) => boolean }).has(fieldKey);
  }

  if (typeof fv === 'object' && fv !== null) {
    return Object.prototype.hasOwnProperty.call(fv, fieldKey);
  }

  return false;
}

/**
 * Retrieves the verification payload object for a specific field if it exists inside `fieldVerification`.
 * 
 * @param resourceData Target resource object
 * @param fieldKey Field key to inspect
 * @returns Verification payload entry record or null
 */
export function getFieldVerificationEntry(resourceData: unknown, fieldKey: string): Record<string, unknown> | null {
  if (!isFieldVerifiable(resourceData, fieldKey)) return null;

  const res = resourceData as Record<string, unknown>;
  const fv = res['fieldVerification'];
  if (typeof (fv as { get?: (k: string) => unknown }).get === 'function') {
    return ((fv as { get: (k: string) => unknown }).get(fieldKey) as Record<string, unknown>) || null;
  }

  return ((fv as Record<string, unknown>)[fieldKey] as Record<string, unknown>) || null;
}

/**
 * Determines if a field should be rendered as READ ONLY.
 * Returns true if the field exists on the resource but does NOT exist inside `fieldVerification`.
 * 
 * @param resourceData Target resource object
 * @param fieldKey Field key to inspect
 */
export function isReadOnlyField(resourceData: unknown, fieldKey: string): boolean {
  return !isFieldVerifiable(resourceData, fieldKey);
}

/**
 * Evaluates and resolves the calculated verification status for a field key:
 * - 'VERIFIED' | 'PENDING' | 'UNVERIFIED' for verifiable fields
 * - 'READ_ONLY' for non-verifiable fields
 * 
 * @param resourceData Target resource object
 * @param fieldKey Field key to inspect
 * @returns Status string
 */
export function resolveFieldStatus(resourceData: unknown, fieldKey: string): string {
  if (!isFieldVerifiable(resourceData, fieldKey)) {
    return 'READ_ONLY';
  }
  const verif = getFieldVerificationEntry(resourceData, fieldKey);
  const status = verif?.['status'];
  return typeof status === 'string' ? status.toUpperCase() : 'PENDING';
}
