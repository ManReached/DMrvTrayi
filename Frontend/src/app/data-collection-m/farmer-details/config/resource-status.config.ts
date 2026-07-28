export interface ResourceStatusConfig {
  displayName: string;
  apiResource: string;
  idSelector: (ctx: any) => string | null | undefined;
  statusSelector?: (ctx: any) => string | null | undefined;
}

export const RESOURCE_STATUS_CONFIG: Record<string, ResourceStatusConfig> = {
  farmerDetails: {
    displayName: 'Farmer Details',
    apiResource: 'farmerDetails',
    idSelector: (ctx: any) => ctx.farmer?.id || ctx.farmer?._id,
    statusSelector: (ctx: any) => ctx.farmer?.status,
  },
  farm: {
    displayName: 'Farm',
    apiResource: 'farm',
    idSelector: (ctx: any) => ctx.selectedPlot?.id || ctx.selectedPlot?._id,
    statusSelector: (ctx: any) => ctx.selectedPlot?.status,
  },
  farmOperations: {
    displayName: 'Farm Operations',
    apiResource: 'farmOperations',
    idSelector: (ctx: any) => ctx.activePopData?.id || ctx.activePopData?._id,
    statusSelector: (ctx: any) => ctx.activePopData?.status,
  },
  seedDetails: {
    displayName: 'Seed Details',
    apiResource: 'seedDetails',
    idSelector: (ctx: any) => ctx.activePopData?.id || ctx.activePopData?._id,
    statusSelector: (ctx: any) => ctx.activePopData?.status,
  },
  sowing: {
    displayName: 'Sowing',
    apiResource: 'sowing',
    idSelector: (ctx: any) => ctx.activePopData?.id || ctx.activePopData?._id,
    statusSelector: (ctx: any) => ctx.activePopData?.status,
  },
  transplanting: {
    displayName: 'Transplanting',
    apiResource: 'transplanting',
    idSelector: (ctx: any) => ctx.activePopData?.id || ctx.activePopData?._id,
    statusSelector: (ctx: any) => ctx.activePopData?.status,
  },
  irrigation: {
    displayName: 'Irrigation',
    apiResource: 'irrigation',
    idSelector: (ctx: any) => ctx.activePopData?.id || ctx.activePopData?._id,
    statusSelector: (ctx: any) => ctx.activePopData?.status,
  },
  waterManagement: {
    displayName: 'Water Management',
    apiResource: 'waterManagement',
    idSelector: (ctx: any) => ctx.activePopData?.id || ctx.activePopData?._id,
    statusSelector: (ctx: any) => ctx.activePopData?.status,
  },
  fertilizerApplications: {
    displayName: 'Fertilizer Applications',
    apiResource: 'fertilizerApplications',
    idSelector: (ctx: any) => ctx.activePopData?.id || ctx.activePopData?._id,
    statusSelector: (ctx: any) => ctx.activePopData?.status,
  },
  weeding: {
    displayName: 'Weeding',
    apiResource: 'weeding',
    idSelector: (ctx: any) => ctx.activePopData?.id || ctx.activePopData?._id,
    statusSelector: (ctx: any) => ctx.activePopData?.status,
  },
  pesticides: {
    displayName: 'Pesticides',
    apiResource: 'pesticides',
    idSelector: (ctx: any) => ctx.activePopData?.id || ctx.activePopData?._id,
    statusSelector: (ctx: any) => ctx.activePopData?.status,
  },
  cropProtection: {
    displayName: 'Crop Protection',
    apiResource: 'cropProtection',
    idSelector: (ctx: any) => ctx.activePopData?.id || ctx.activePopData?._id,
    statusSelector: (ctx: any) => ctx.activePopData?.status,
  },
  cropAttributes: {
    displayName: 'Crop Attributes',
    apiResource: 'cropAttributes',
    idSelector: (ctx: any) => ctx.activePopData?.id || ctx.activePopData?._id,
    statusSelector: (ctx: any) => ctx.activePopData?.status,
  },
  organicInputs: {
    displayName: 'Organic Inputs',
    apiResource: 'organicInputs',
    idSelector: (ctx: any) => ctx.activePopData?.id || ctx.activePopData?._id,
    statusSelector: (ctx: any) => ctx.activePopData?.status,
  },
  nitrogenFertilizers: {
    displayName: 'Nitrogen Fertilizers',
    apiResource: 'nitrogenFertilizers',
    idSelector: (ctx: any) => ctx.activePopData?.id || ctx.activePopData?._id,
    statusSelector: (ctx: any) => ctx.activePopData?.status,
  },
  harvesting: {
    displayName: 'Harvesting',
    apiResource: 'harvesting',
    idSelector: (ctx: any) => ctx.activePopData?.id || ctx.activePopData?._id,
    statusSelector: (ctx: any) => ctx.activePopData?.status,
  },
  threshing: {
    displayName: 'Threshing',
    apiResource: 'threshing',
    idSelector: (ctx: any) => ctx.activePopData?.id || ctx.activePopData?._id,
    statusSelector: (ctx: any) => ctx.activePopData?.status,
  },
  drying: {
    displayName: 'Drying',
    apiResource: 'drying',
    idSelector: (ctx: any) => ctx.activePopData?.id || ctx.activePopData?._id,
    statusSelector: (ctx: any) => ctx.activePopData?.status,
  },
  storage: {
    displayName: 'Storage',
    apiResource: 'storage',
    idSelector: (ctx: any) => ctx.activePopData?.id || ctx.activePopData?._id,
    statusSelector: (ctx: any) => ctx.activePopData?.status,
  },
  postHarvest: {
    displayName: 'Post Harvest',
    apiResource: 'postHarvest',
    idSelector: (ctx: any) => ctx.activePopData?.id || ctx.activePopData?._id,
    statusSelector: (ctx: any) => ctx.activePopData?.status,
  },
  fossilFuels: {
    displayName: 'Fossil Fuels',
    apiResource: 'fossilFuels',
    idSelector: (ctx: any) => ctx.activePopData?.id || ctx.activePopData?._id,
    statusSelector: (ctx: any) => ctx.activePopData?.status,
  },
  cleanRiseApplications: {
    displayName: 'Clean Rise Applications',
    apiResource: 'cleanRiseApplications',
    idSelector: (ctx: any) => ctx.activePopData?.id || ctx.activePopData?._id,
    statusSelector: (ctx: any) => ctx.activePopData?.status,
  },
  amendments: {
    displayName: 'Amendments',
    apiResource: 'amendments',
    idSelector: (ctx: any) => ctx.activePopData?.id || ctx.activePopData?._id,
    statusSelector: (ctx: any) => ctx.activePopData?.status,
  },
  irrigationFieldObservation: {
    displayName: 'Irrigation Field Observation',
    apiResource: 'irrigationFieldObservation',
    idSelector: (ctx: any) => ctx.activePopData?.id || ctx.activePopData?._id,
    statusSelector: (ctx: any) => ctx.activePopData?.status,
  },

  // Baseline resources
  landPreparationBaseline: {
    displayName: 'Land Preparation Baseline',
    apiResource: 'landPreparationBaseline',
    idSelector: (ctx: any) => ctx.activePopData?.id || ctx.activePopData?._id,
    statusSelector: (ctx: any) => ctx.activePopData?.status,
  },
  irrigationBaseline: {
    displayName: 'Irrigation Baseline',
    apiResource: 'irrigationBaseline',
    idSelector: (ctx: any) => ctx.activePopData?.id || ctx.activePopData?._id,
    statusSelector: (ctx: any) => ctx.activePopData?.status,
  },
  fertilizerDetailsBaseline: {
    displayName: 'Fertilizer Details Baseline',
    apiResource: 'fertilizerDetailsBaseline',
    idSelector: (ctx: any) => ctx.activePopData?.id || ctx.activePopData?._id,
    statusSelector: (ctx: any) => ctx.activePopData?.status,
  },
  organicAmendmentsBaseline: {
    displayName: 'Organic Amendments Baseline',
    apiResource: 'organicAmendmentsBaseline',
    idSelector: (ctx: any) => ctx.activePopData?.id || ctx.activePopData?._id,
    statusSelector: (ctx: any) => ctx.activePopData?.status,
  },
  soilAmendmentsBaseline: {
    displayName: 'Soil Amendments Baseline',
    apiResource: 'soilAmendmentsBaseline',
    idSelector: (ctx: any) => ctx.activePopData?.id || ctx.activePopData?._id,
    statusSelector: (ctx: any) => ctx.activePopData?.status,
  },
  fossilFuelsBaseline: {
    displayName: 'Fossil Fuels Baseline',
    apiResource: 'fossilFuelsBaseline',
    idSelector: (ctx: any) => ctx.activePopData?.id || ctx.activePopData?._id,
    statusSelector: (ctx: any) => ctx.activePopData?.status,
  },
  harvestBaseline: {
    displayName: 'Harvest Baseline',
    apiResource: 'harvestBaseline',
    idSelector: (ctx: any) => ctx.activePopData?.id || ctx.activePopData?._id,
    statusSelector: (ctx: any) => ctx.activePopData?.status,
  },
  postHarvestBaseline: {
    displayName: 'Post Harvest Baseline',
    apiResource: 'postHarvestBaseline',
    idSelector: (ctx: any) => ctx.activePopData?.id || ctx.activePopData?._id,
    statusSelector: (ctx: any) => ctx.activePopData?.status,
  },
};

/**
 * Helper to retrieve configuration for a resource.
 * If a resource is not explicitly in RESOURCE_STATUS_CONFIG,
 * dynamically generates a valid configuration object so future resources
 * are automatically supported without modifying business logic.
 */
export function getResourceStatusConfig(resourceKey: string): ResourceStatusConfig {
  if (RESOURCE_STATUS_CONFIG[resourceKey]) {
    return RESOURCE_STATUS_CONFIG[resourceKey];
  }

  // Format camelCase or snake_case key into readable Title Case
  const formattedName = resourceKey
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (str) => str.toUpperCase())
    .trim();

  return {
    displayName: formattedName,
    apiResource: resourceKey,
    idSelector: (ctx: any) => ctx.activePopData?.id || ctx.activePopData?._id,
    statusSelector: (ctx: any) => ctx.activePopData?.status,
  };
}
