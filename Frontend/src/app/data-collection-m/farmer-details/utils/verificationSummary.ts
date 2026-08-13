import { normalizeVerificationStatus } from './verification.utils';

export interface VerificationSummaryStats {
  total: number;
  verified: number;
  pending: number;
  unverified: number;
  readOnly: number;
}

/**
 * Calculates summary statistics for verification fields.
 * 
 * @param fields Array of fields with status properties.
 * @returns VerificationSummaryStats object.
 */
export function calculateVerificationSummary(
  fields: Array<{ key: string; status: string }> = []
): VerificationSummaryStats {
  if (!fields || !fields.length) {
    return { total: 0, verified: 0, pending: 0, unverified: 0, readOnly: 0 };
  }

  let verified = 0;
  let pending = 0;
  let unverified = 0;
  let readOnly = 0;

  for (const f of fields) {
    const status = normalizeVerificationStatus(f.status);
    if (status === 'VERIFIED') {
      verified++;
    } else if (status === 'UNVERIFIED') {
      unverified++;
    } else if (status === 'READ_ONLY') {
      readOnly++;
    } else {
      pending++;
    }
  }

  return {
    total: fields.length,
    verified,
    pending,
    unverified,
    readOnly
  };
}

/**
 * Converts technical resource keys (e.g., 'farmerDetails', 'fertilizerDetailsBaseline')
 * into human-readable enterprise display labels (e.g., 'Farmer Details', 'Fertilizer Details Baseline').
 * 
 * @param resourceName Technical resource string
 * @param customLabel Optional custom display label override
 */
export function formatResourceLabel(resourceName: string, customLabel?: string): string {
  if (customLabel && customLabel.trim()) {
    return customLabel.trim();
  }
  if (!resourceName) return 'Resource Details';

  if (resourceName === 'farmerDetails') return 'Farmer Details';
  if (resourceName === 'plotDetails' || resourceName === 'farm') return 'Farm Details';

  // Convert camelCase or kebab-case to Title Case with spaces
  const title = resourceName
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, str => str.toUpperCase())
    .trim();

  return title;
}
