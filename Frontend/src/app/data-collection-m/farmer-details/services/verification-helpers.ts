export interface VerificationStatistics {
  total: number;
  verified: number;
  pending: number;
  unverified: number;
  readOnly: number;
  percentage: number;
}

export interface LeafVerificationField {
  key: string;
  status: string;
}

/**
 * Exact set of field keys rendered as verifiable cards in the baseline POP container.
 * Keeps the summary ring / filter chips in sync with the sections shown below.
 */
export const BASELINE_POP_DISPLAYED_FIELDS: Record<string, string[]> = {
  landPreparationBaseline: [
    'isTillageDoneInLast3Years',
    'averageTillageDepthinKharifInCm',
    'averageTillageDepthinRabiInCm',
    'numberOfTillageOperations',
  ],
  irrigationBaseline: [
    'isIrrigationFacilitiesAvailable',
    'typeOfIrrigation',
    'diameterOfPump',
    'kharifIrrigation',
    'rabiIrrigation',
  ],
  fertilizerDetailsBaseline: [
    'isNitrogenFertilizerApplied',
    'typeOfFertilizer',
    'avgQunatityInKharifInKg',
    'avgQunatityInRabiInKg',
  ],
  organicAmendmentsBaseline: [
    'isOrganicAmendmentApplied',
    'typeOfFertilizer',
    'avgQunatityInKharifInKg',
    'avgQunatityInRabiInKg',
  ],
  soilAmendmentsBaseline: [
    'calciticLimestoneDolomite',
    'biochar',
    'methanotrophs',
  ],
  fossilFuelsBaseline: [
    'isFossilFuelUsedForMachinery',
    'typeOfFuel',
    'kharifSeasonQuantityPerAcreLitres',
    'rabiSeasonQuantityPerAcreLitres',
    'isReferancePhotoAvailable',
  ],
  harvestBaseline: [
    'kharifPaddyYieldPerAcreQuintals',
    'rabiPaddyYieldPerAcreQuintals',
  ],
  postHarvestBaseline: [
    'kharifCropResiduePerAcreQuintals',
    'rabiCropResiduePerAcreQuintals',
    'isCropResidueBurnt',
    'burntPercentage',
    'leftPercentage',
    'finalUse',
  ],
};

const IGNORED_VERIFICATION_KEYS = new Set([
  'fertilizer',
  'operations',
  'operationItems',
  'auditLogs',
  'attachments',
  'photos',
  'comments',
  'verifiedById',
  'verifiedByName',
  'verifiedAt',
  'verifiedRole',
  'objectId',
  'innerObjectId',
  '_id',
  'id',
  '__v',
  'fieldVerification',
  'createdAt',
  'updatedAt',
  'addedById',
  'addedByName',
  'updatedById',
  'updatedByName',
  'status'
]);

/**
 * Extracts only actual leaf verification entries inside fieldVerification object(s).
 * Ignores parent containers, operation items, wrapper objects, arrays, duplicate references,
 * synthetic fields, audit logs, comments, photos, etc.
 */
export function extractLeafVerificationFields(resourceData: any): LeafVerificationField[] {
  if (!resourceData || typeof resourceData !== 'object') {
    return [];
  }

  const leafFields: LeafVerificationField[] = [];
  const processedFvObjects = new Set<any>();

  const processFvObject = (fv: any) => {
    if (!fv || typeof fv !== 'object' || processedFvObjects.has(fv)) return;
    processedFvObjects.add(fv);

    let entries: Array<[string, any]>;
    if (typeof fv.entries === 'function' && !(fv instanceof Array)) {
      entries = Array.from(fv.entries() as Iterable<[string, any]>);
    } else {
      entries = Object.entries(fv);
    }

    for (const [key, val] of entries) {
      if (IGNORED_VERIFICATION_KEYS.has(key)) continue;

      let rawStatus: string | null = null;

      if (val && typeof val === 'object' && !Array.isArray(val)) {
        if (typeof val.status === 'string') {
          rawStatus = val.status;
        }
      } else if (typeof val === 'string') {
        rawStatus = val;
      }

      if (!rawStatus) continue;

      const upper = rawStatus.toUpperCase();
      let normalizedStatus = 'PENDING';

      if (upper === 'VERIFIED') {
        normalizedStatus = 'VERIFIED';
      } else if (upper === 'UNVERIFIED') {
        normalizedStatus = 'UNVERIFIED';
      } else if (upper === 'READ_ONLY') {
        normalizedStatus = 'READ_ONLY';
      } else {
        // PENDING, EDIT_REQUESTED, CLARIFICATION_REQUESTED, IN_REVIEW, etc.
        normalizedStatus = 'PENDING';
      }

      leafFields.push({ key: String(key), status: normalizedStatus });
    }
  };

  const traverse = (node: any) => {
    if (!node || typeof node !== 'object') return;

    if (node.fieldVerification && typeof node.fieldVerification === 'object') {
      processFvObject(node.fieldVerification);
    }

    if (Array.isArray(node)) {
      for (const item of node) {
        traverse(item);
      }
    } else {
      for (const k of Object.keys(node)) {
        if (k === 'fieldVerification' || k === 'auditLogs' || k === 'last_3yrs_history' || k === 'residue_management_last_3yrs') continue;
        const val = node[k];
        if (val && typeof val === 'object') {
          traverse(val);
        }
      }
    }
  };

  traverse(resourceData);

  return leafFields;
}

/**
 * Single centralized reusable helper to calculate verification statistics for any resource data.
 */
export function calculateVerificationStatistics(resourceData: any): VerificationStatistics {
  const leafFields = extractLeafVerificationFields(resourceData);

  let verified = 0;
  let pending = 0;
  let unverified = 0;
  let readOnly = 0;

  for (const field of leafFields) {
    if (field.status === 'VERIFIED') {
      verified++;
    } else if (field.status === 'UNVERIFIED') {
      unverified++;
    } else if (field.status === 'READ_ONLY') {
      readOnly++;
    } else {
      pending++;
    }
  }

  let total = verified + pending + unverified + readOnly;

  // Fallback: If resource has no fieldVerification entries yet, but has top-level status
  if (total === 0 && resourceData && typeof resourceData === 'object') {
    const rawSt = resourceData.status || resourceData.isDynamicStatus;
    if (rawSt && typeof rawSt === 'string') {
      const upperSt = rawSt.toUpperCase();
      if (upperSt === 'VERIFIED' || upperSt === 'COMPLETED') {
        verified = 1;
        total = 1;
      } else if (upperSt === 'UNVERIFIED') {
        unverified = 1;
        total = 1;
      } else {
        pending = 1;
        total = 1;
      }
    }
  }

  const percentage = total > 0 ? Math.round((verified / total) * 100) : 0;

  return { total, verified, pending, unverified, readOnly, percentage };
}
