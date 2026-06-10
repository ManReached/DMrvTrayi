import { Injectable } from '@angular/core';
import { ApiService } from 'src/app/services/api.service';
import { Observable } from 'rxjs';

export const POP_LABEL_MAP: Record<string, string> = {
  farmOperations:             'Farm Operations',
  seedDetails:                'Seed Details',
  transplanting:              'Transplanting',
  sowing:                     'Sowing',
  irrigation:                 'Irrigation',
  waterManagement:            'Water Management',
  fertilizerApplications:     'Fertiliser Applications',
  weeding:                    'Weeding',
  pesticides:                 'Pesticides',
  cropProtection:             'Crop Protection',
  cropAttributes:             'Crop Attributes',
  harvesting:                 'Harvesting',
  threshing:                  'Threshing',
  organicInputs:              'Organic Inputs',
  fossilFuels:                'Fossil Fuels',
  cleanRiseApplications:      'Clean Rice Applications',
  postHarvest:                'Post Harvest',
  nitrogenFertilizers:        'Nitrogen Fertilisers',
  drying:                     'Drying',
  storage:                    'Storage',
  amendments:                 'Amendments',
  irrigationFieldObservation: 'Irrigation Field Observation',
};

export const POP_ICON_MAP: Record<string, string> = {
  farmOperations:             'fa-tractor',
  seedDetails:                'fa-circle-o',
  transplanting:              'fa-exchange',
  sowing:                     'fa-dot-circle-o',
  irrigation:                 'fa-tint',
  waterManagement:            'fa-tint',
  fertilizerApplications:     'fa-flask',
  weeding:                    'fa-scissors',
  pesticides:                 'fa-bug',
  cropProtection:             'fa-shield',
  cropAttributes:             'fa-leaf',
  harvesting:                 'fa-cut',
  threshing:                  'fa-cogs',
  organicInputs:              'fa-recycle',
  fossilFuels:                'fa-fire',
  cleanRiseApplications:      'fa-star-o',
  postHarvest:                'fa-archive',
  nitrogenFertilizers:        'fa-flask',
  drying:                     'fa-sun-o',
  storage:                    'fa-database',
  amendments:                 'fa-plus-circle',
  irrigationFieldObservation: 'fa-eye',
};

export const BASELINE_POP_LABEL_MAP: Record<string, string> = {
  landPreparationBaseline:   'Land Preparation',
  irrigationBaseline:        'Irrigation',
  fertilizerDetailsBaseline: 'Fertilizer Details',
  organicAmendmentsBaseline: 'Organic Amendments',
  soilAmendmentsBaseline:    'Soil Amendments',
  fossilFuelsBaseline:       'Fossil Fuels',
  harvestBaseline:           'Harvest',
  postHarvestBaseline:       'Post Harvest',
};

export const BASELINE_POP_ICON_MAP: Record<string, string> = {
  landPreparationBaseline:   'fa-tractor',
  irrigationBaseline:        'fa-tint',
  fertilizerDetailsBaseline: 'fa-flask',
  organicAmendmentsBaseline: 'fa-recycle',
  soilAmendmentsBaseline:    'fa-leaf',
  fossilFuelsBaseline:       'fa-fire',
  harvestBaseline:           'fa-cut',
  postHarvestBaseline:       'fa-archive',
};

@Injectable({
  providedIn: 'root'
})
export class FarmerDetailsService {
  constructor(private apiService: ApiService) {}

  getFarmerById(id: string): Observable<any> {
    return this.apiService.getFarmerById(id);
  }

  getPlotsByFarmerId(farmerId: string): Observable<any> {
    return this.apiService.getPlotsByFarmerId(farmerId);
  }

  getSeasonDetailsById(seasonId: string): Observable<any> {
    return this.apiService.getSeasonDetailsById(seasonId);
  }

  getPopData(popName: string, seasonId: string): Observable<any> {
    return this.apiService.getPopData(popName, seasonId);
  }

  getBaselinePopData(popName: string, seasonId: string): Observable<any> {
    return this.apiService.getBaselinePopData(popName, seasonId);
  }

  getSubResourceName(tab: string, isBaseline: boolean = false): string {
    if (isBaseline) {
      const baselineMap: any = {
        landPreparation:            'landPreparationBaseline',
        irrigation:                 'irrigationBaseline',
        fertilizerDetails:          'fertilizerDetailsBaseline',
        organicAmendments:          'organicAmendmentsBaseline',
        soilAmendments:             'soilAmendmentsBaseline',
        fossilFuels:                'fossilFuelsBaseline',
        harvest:                    'harvestBaseline',
        postHarvest:                'postHarvestBaseline',
      };
      if (baselineMap[tab]) return baselineMap[tab];
      if (tab.endsWith('Baseline')) return tab;
    }

    const map: any = {
      // Seasonal POPs
      farmOperations:             'farmOperations',
      seedDetails:                'seedDetails',
      transplanting:              'transplanting',
      sowing:                     'sowing',
      irrigation:                 'irrigation',
      waterManagement:            'waterManagement',
      fertilizerApplications:     'fertilizerApplications',
      weeding:                    'weeding',
      pesticides:                 'pesticides',
      cropProtection:             'cropProtection',
      cropAttributes:             'cropAttributes',
      harvesting:                 'harvesting',
      threshing:                  'threshing',
      organicInputs:              'organicInputs',
      fossilFuels:                'fossilFuels',
      cleanRiseApplications:      'cleanRiseApplications',
      postHarvest:                'postHarvest',
      nitrogenFertilizers:        'nitrogenFertilizers',
      drying:                     'drying',
      storage:                    'storage',
      amendments:                 'amendments',
      irrigationFieldObservation: 'irrigationFieldObservation'
    };
    return map[tab] || tab;
  }
}
