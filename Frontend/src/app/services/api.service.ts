import { Injectable } from '@angular/core';
import {
  HttpClient,
  HttpErrorResponse,
  HttpHeaders,
  HttpEvent,
} from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable, throwError } from 'rxjs';
import { map } from 'rxjs/operators';

const apiUrl = environment.apiUrl;

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  constructor(private http: HttpClient) { }

  private handleError(error: any) {
    // Your error handling logic goes here
    console.error('An error occurred:', error);
    return throwError(error); // Rethrow the error or return a custom error message
  }

  login(info: any) {
    let url = `${apiUrl}/login`;
    return this.http.post(url, info);
  }

  forgotPhone(info: any) {
    let url = `${apiUrl}/loginWithOTP`;
    return this.http.post(url, info);
  }

  verify(info: any) {
    let url = `${apiUrl}/verifyNumber`;
    return this.http.post(url, info);
  }

  // reset(info: any,id: any) {
  //   let url = `${apiUrl}/update?id=${id}`;
  //   return this.http.post(url, info);
  // }

  reset(info: any, id: any) {
    let url = `${apiUrl}/update?id=${id}`;
    return this.http
      .post(url, info, {
        headers: { Authorization: 'Bearer ' + localStorage.getItem('Token') },
      })
      .pipe(
        map((data) => {
          return data;
        })
      );
  }

  /*--- Verification Officer Auth APIs ---*/
  verificationOfficerLogin(info: any) {
    let url = `${apiUrl}/verificationOfficer/login`;
    return this.http.post(url, info);
  }

  verificationOfficerLoginWithOTP(info: any) {
    let url = `${apiUrl}/verificationOfficer/loginWithOTP`;
    return this.http.post(url, info);
  }

  verificationOfficerVerifyEmail(info: any) {
    let url = `${apiUrl}/verificationOfficer/verifyEmail`;
    return this.http.post(url, info);
  }

  verificationOfficerVerifyNumber(info: any) {
    let url = `${apiUrl}/verificationOfficer/verifyNumber`;
    return this.http.post(url, info);
  }

  /*--- Warehouse Manager Auth APIs ---*/
  warehouseManagerLogin(info: any) {
    let url = `${apiUrl}/warehouseManager/login`;
    return this.http.post(url, info);
  }

  warehouseManagerLoginWithOTP(info: any) {
    let url = `${apiUrl}/warehouseManager/loginWithOTP`;
    return this.http.post(url, info);
  }

  warehouseManagerVerifyEmail(info: any) {
    let url = `${apiUrl}/warehouseManager/verifyEmail`;
    return this.http.post(url, info);
  }

  warehouseManagerVerifyNumber(info: any) {
    let url = `${apiUrl}/warehouseManager/verifyNumber`;
    return this.http.post(url, info);
  }

  warehouseManagerUpdate(info: any, id?: any) {
    let url = id ? `${apiUrl}/warehouseManager/update?id=${id}` : `${apiUrl}/warehouseManager/update`;
    return this.http.post(url, info, {
      headers: { Authorization: 'Bearer ' + (localStorage.getItem('Token') || '') }
    });
  }

  /*--- Product Management APIs ---*/
  // Category
  getProductCategories(page?: any, size?: any, search?: any) {
    let url = `${apiUrl}/productCategory`;
    const params: string[] = [];
    if (page) params.push(`page=${page}`);
    if (size) params.push(`size=${size}`);
    if (search) params.push(`search=${encodeURIComponent(search)}`);
    if (params.length) url += `?${params.join('&')}`;
    return this.http.get(url);
  }
  saveProductCategory(info: any, id?: any) {
    let url = id ? `${apiUrl}/productCategory?id=${id}` : `${apiUrl}/productCategory`;
    return this.http.post(url, info);
  }
  deleteProductCategory(id: any) {
    let url = `${apiUrl}/productCategory?id=${id}`;
    return this.http.delete(url);
  }

  // Sub Category
  getProductSubCategories(page?: any, size?: any, search?: any) {
    let url = `${apiUrl}/productSubCategory`;
    const params: string[] = [];
    if (page) params.push(`page=${page}`);
    if (size) params.push(`size=${size}`);
    if (search) params.push(`search=${encodeURIComponent(search)}`);
    if (params.length) url += `?${params.join('&')}`;
    return this.http.get(url);
  }
  saveProductSubCategory(info: any, id?: any) {
    let url = id ? `${apiUrl}/productSubCategory?id=${id}` : `${apiUrl}/productSubCategory`;
    return this.http.post(url, info);
  }
  deleteProductSubCategory(id: any) {
    let url = `${apiUrl}/productSubCategory?id=${id}`;
    return this.http.delete(url);
  }

  // Brand
  getProductBrands(page?: any, size?: any, search?: any) {
    let url = `${apiUrl}/productBrand`;
    const params: string[] = [];
    if (page) params.push(`page=${page}`);
    if (size) params.push(`size=${size}`);
    if (search) params.push(`search=${encodeURIComponent(search)}`);
    if (params.length) url += `?${params.join('&')}`;
    return this.http.get(url);
  }
  saveProductBrand(info: any, id?: any) {
    let url = id ? `${apiUrl}/productBrand?id=${id}` : `${apiUrl}/productBrand`;
    return this.http.post(url, info);
  }
  deleteProductBrand(id: any) {
    let url = `${apiUrl}/productBrand?id=${id}`;
    return this.http.delete(url);
  }

  // Product
  getProducts(page?: any, size?: any, search?: any) {
    let url = `${apiUrl}/product`;
    const params: string[] = [];
    if (page) params.push(`page=${page}`);
    if (size) params.push(`size=${size}`);
    if (search) params.push(`search=${encodeURIComponent(search)}`);
    if (params.length) url += `?${params.join('&')}`;
    return this.http.get(url);
  }
  saveProduct(info: any, id?: any) {
    let url = id ? `${apiUrl}/product?id=${id}` : `${apiUrl}/product`;
    return this.http.post(url, info);
  }
  deleteProduct(id: any) {
    let url = `${apiUrl}/product?id=${id}`;
    return this.http.delete(url);
  }

  // Product Variant
  getProductVariants(page?: any, size?: any, search?: any) {
    let url = `${apiUrl}/productVariant`;
    const params: string[] = [];
    if (page) params.push(`page=${page}`);
    if (size) params.push(`size=${size}`);
    if (search) params.push(`search=${encodeURIComponent(search)}`);
    if (params.length) url += `?${params.join('&')}`;
    return this.http.get(url);
  }
  saveProductVariant(info: any, id?: any) {
    let url = id ? `${apiUrl}/productVariant?id=${id}` : `${apiUrl}/productVariant`;
    return this.http.post(url, info);
  }
  deleteProductVariant(id: any) {
    let url = `${apiUrl}/productVariant?id=${id}`;
    return this.http.delete(url);
  }

  // Regional Prices
  getRegionalPrices(page?: any, size?: any, search?: any) {
    let url = `${apiUrl}/regionalPrice`;
    const params: string[] = [];
    if (page) params.push(`page=${page}`);
    if (size) params.push(`size=${size}`);
    if (search) params.push(`search=${encodeURIComponent(search)}`);
    if (params.length) url += `?${params.join('&')}`;
    return this.http.get(url);
  }
  saveRegionalPrice(info: any, id?: any) {
    let url = id ? `${apiUrl}/regionalPrice?id=${id}` : `${apiUrl}/regionalPrice`;
    return this.http.post(url, info);
  }
  deleteRegionalPrice(id: any) {
    let url = `${apiUrl}/regionalPrice?id=${id}`;
    return this.http.delete(url);
  }

  // Warehouse
  getWarehouses(page?: any, size?: any, search?: any) {
    let url = `${apiUrl}/warehouse`;
    const params: string[] = [];
    if (page) params.push(`page=${page}`);
    if (size) params.push(`size=${size}`);
    if (search) params.push(`search=${encodeURIComponent(search)}`);
    if (params.length) url += `?${params.join('&')}`;
    return this.http.get(url);
  }
  saveWarehouse(info: any, id?: any) {
    let url = id ? `${apiUrl}/warehouse?id=${id}` : `${apiUrl}/warehouse`;
    return this.http.post(url, info);
  }
  deleteWarehouse(id: any) {
    let url = `${apiUrl}/warehouse?id=${id}`;
    return this.http.delete(url);
  }

  // Product Inventory
  getProductInventories(page?: any, size?: any, search?: any) {
    let url = `${apiUrl}/productInventory`;
    const params: string[] = [];
    if (page) params.push(`page=${page}`);
    if (size) params.push(`size=${size}`);
    if (search) params.push(`search=${encodeURIComponent(search)}`);
    if (params.length) url += `?${params.join('&')}`;
    return this.http.get(url);
  }
  saveProductInventory(info: any, id?: any) {
    let url = id ? `${apiUrl}/productInventory?id=${id}` : `${apiUrl}/productInventory`;
    return this.http.post(url, info);
  }
  deleteProductInventory(id: any) {
    let url = `${apiUrl}/productInventory?id=${id}`;
    return this.http.delete(url);
  }

  // Stock Receipt Item
  getStockReceiptItems(page?: any, size?: any, search?: any) {
    let url = `${apiUrl}/stockReceiptItem`;
    const params: string[] = [];
    if (page) params.push(`page=${page}`);
    if (size) params.push(`size=${size}`);
    if (search) params.push(`search=${encodeURIComponent(search)}`);
    if (params.length) url += `?${params.join('&')}`;
    return this.http.get(url);
  }
  saveStockReceiptItem(info: any, id?: any) {
    let url = id ? `${apiUrl}/stockReceiptItem?id=${id}` : `${apiUrl}/stockReceiptItem`;
    return this.http.post(url, info);
  }
  deleteStockReceiptItem(id: any) {
    let url = `${apiUrl}/stockReceiptItem?id=${id}`;
    return this.http.delete(url);
  }

  // Stock Receipt
  getStockReceipts(page?: any, size?: any, search?: any) {
    let url = `${apiUrl}/stockReceipt`;
    const params: string[] = [];
    if (page) params.push(`page=${page}`);
    if (size) params.push(`size=${size}`);
    if (search) params.push(`search=${encodeURIComponent(search)}`);
    if (params.length) url += `?${params.join('&')}`;
    return this.http.get(url);
  }
  saveStockReceipt(info: any, id?: any) {
    let url = id ? `${apiUrl}/stockReceipt?id=${id}` : `${apiUrl}/stockReceipt`;
    return this.http.post(url, info);
  }
  deleteStockReceipt(id: any) {
    let url = `${apiUrl}/stockReceipt?id=${id}`;
    return this.http.delete(url);
  }

  // Product Batch
  getProductBatches(page?: any, size?: any, search?: any) {
    let url = `${apiUrl}/productBatch`;
    const params: string[] = [];
    if (page) params.push(`page=${page}`);
    if (size) params.push(`size=${size}`);
    if (search) params.push(`search=${encodeURIComponent(search)}`);
    if (params.length) url += `?${params.join('&')}`;
    return this.http.get(url);
  }
  saveProductBatch(info: any, id?: any) {
    let url = id ? `${apiUrl}/productBatch?id=${id}` : `${apiUrl}/productBatch`;
    return this.http.post(url, info);
  }
  deleteProductBatch(id: any) {
    let url = `${apiUrl}/productBatch?id=${id}`;
    return this.http.delete(url);
  }

  /*--- Verification Officer CRUD APIs ---*/
  getVerificationOfficers(page: any, size: any) {
    let url = `${apiUrl}/verificationOfficers?page=${page}&size=${size}`;
    return this.http.get(url);
  }

  getVerificationOfficersSearch(page: any, size: any, search: any) {
    let url = `${apiUrl}/verificationOfficers?page=${page}&size=${size}&search=${search}`;
    return this.http.get(url);
  }

  getVerificationOfficerById(id: any) {
    let url = `${apiUrl}/verificationOfficers?id=${id}`;
    return this.http.get(url);
  }

  addVerificationOfficer(info: any) {
    let url = `${apiUrl}/verificationOfficer`;
    return this.http.post(url, info);
  }

  editVerificationOfficer(info: any, id: any) {
    let url = `${apiUrl}/verificationOfficer?id=${id}`;
    return this.http.post(url, info);
  }

  deleteVerificationOfficer(id: any) {
    let url = `${apiUrl}/verificationOfficer/${id}`;
    return this.http.delete(url);
  }

  /*--- Client Auth APIs ---*/
  clientLogin(info: any) {
    let url = `${apiUrl}/client/login`;
    return this.http.post(url, info);
  }

  clientForgotPhone(info: any) {
    let url = `${apiUrl}/client/loginWithOTP`;
    return this.http.post(url, info);
  }

  clientVerifyNumber(info: any) {
    let url = `${apiUrl}/client/verifyNumber`;
    return this.http.post(url, info);
  }

  clientVerifyEmail(info: any) {
    let url = `${apiUrl}/client/verifyEmail`;
    return this.http.post(url, info);
  }

  clientUpdate(info: any, id: any) {
    let url = `${apiUrl}/client?id=${id}`;
    return this.http.post(url, info);
  }

  /*--- Roles Module APIs ---*/
  getRole() {
    let url = `${apiUrl}/roles`;
    return this.http.get(url);
  }

  getRoleActive(status: any) {
    let url = `${apiUrl}/roles/?status=${status}`;
    return this.http.get(url);
  }

  getpagesizeRole(page: any, size: any) {
    let url = `${apiUrl}/roles/?page=${page}&size=${size}`;
    return this.http.get(url);
  }

  getpagesizeRolesearch(page: any, size: any, search: any) {
    let url = `${apiUrl}/roles/?page=${page}&size=${size}&search=${search}`;
    return this.http.get(url);
  }

  deleteRole(id: any) {
    let url = `${apiUrl}/role/?id=${id}`;
    return this.http.delete(url);
  }

  addRole(info: any) {
    let url = `${apiUrl}/role`;
    return this.http.post(url, info);
  }

  editRole(info: any, id: any) {
    let url = `${apiUrl}/role/?id=${id}`;
    return this.http.post(url, info, id);
  }

  /*--- Users Module APIs ---*/
  getUser() {
    let url = `${apiUrl}/alladminusers`;
    return this.http.get(url);
  }

  getUserpagesize(page: any, size: any) {
    let url = `${apiUrl}/alladminusers/?page=${page}&size=${size}`;
    return this.http.get(url);
  }

  getpagesizeUsersearch(page: any, size: any, search: any) {
    let url = `${apiUrl}/alladminusers/?page=${page}&size=${size}&search=${search}`;
    return this.http.get(url);
  }

  deleteUser(id: any) {
    let url = `${apiUrl}/delete/?id=${id}`;
    return this.http.delete(url);
  }

  addUser(info: any) {
    let url = `${apiUrl}/createnewadmin`;
    const res = this.http.post(url, info);
    console.log(res);
    // return this.http.post(url, info);
    return res;
  }

  editUser(info: any, id: any) {
    let url = `${apiUrl}/update/?id=${id}`;
    return this.http.post(url, info, id);
  }

  /*--- Client Module APIs ---*/

  // {{url}}/?name=dataCollector

  particularRoles(name: any) {
    let url = `${apiUrl}/roles/?name=${name}`;
    return this.http.get(url);
  }

  getClients() {
    let url = `${apiUrl}/clients`;
    return this.http.get(url);
  }

  getClientsbyId(id: any, page: any, size: any) {
    let url = `${apiUrl}/clients?id=${id}&page=${page}&size=${size}`;
    return this.http.get(url);
  }

  getClientspagesize(page: any, size: any) {
    let url = `${apiUrl}/clients?page=${page}&size=${size}`;
    return this.http.get(url);
  }

  getClientstatus(status: any) {
    let url = `${apiUrl}/clients?status=${status}`;
    return this.http.get(url);
  }

  getClientsearch(page: any, size: any, search: any) {
    let url = `${apiUrl}/clients?page=${page}&size=${size}&search=${search}`;
    return this.http.get(url);
  }

  deleteClients(id: any) {
    let url = `${apiUrl}/client/?id=${id}`;
    return this.http.delete(url);
  }

  addClient(info: any) {
    let url = `${apiUrl}/client`;
    return this.http.post(url, info);
  }

  editClients(info: any, id: any) {
    let url = `${apiUrl}/client/?id=${id}`;
    return this.http.post(url, info, id);
  }

  /*--- Data-Collector Module APIs ---*/
  getDashboardData() {
    let url = `${apiUrl}/dashboard/stats`;
    let loginType = localStorage.getItem('loginType');
    if (loginType === 'client') {
      let clientId = localStorage.getItem('uid')?.replace(/['"]+/g, '');
      url = `${apiUrl}/dashboard/stats?clientId=${clientId}`;
    }
    // return this.http.get(url);
    return this.http
      .get(url, {
        headers: { Authorization: 'Bearer ' + localStorage.getItem('Token') },
      })
      .pipe(
        map((data) => {
          return data;
        })
      );
  }

  getDashboardOverview() {
    let url = `${apiUrl}/dashboard-overview`;
    return this.http
      .post(url, {}, {
        headers: { Authorization: 'Bearer ' + localStorage.getItem('Token') },
      })
      .pipe(
        map((data) => {
          return data;
        })
      );
  }

  getSeasonIdData(id: any) {
    let url = `${apiUrl}/seasondetails?id=${id}`;
    return this.http.get(url);
  }

  getSeasonDetailsById(seasonId: string) {
    let url = `${apiUrl}/seasonDetails?id=${seasonId}`;
    return this.http.get(url);
  }

  /** Dynamic POP data fetcher — routes to correct endpoint by popName */
  getPopData(popName: string, seasonId: string) {
    const endpointMap: Record<string, string> = {
      farmOperations: 'farmOperations',
      seedDetails: 'SeedDetails',
      transplanting: 'transplanting',
      sowing: 'sowing',
      irrigation: 'irrigation',
      waterManagement: 'WaterManagement',
      fertilizerApplications: 'fertilizerApplications',
      weeding: 'weeding',
      pesticides: 'Pesticides',
      cropProtection: 'CropProtection',
      cropAttributes: 'CropAttributes',
      harvesting: 'harvesting',
      threshing: 'threshing',
      organicInputs: 'OrganicInputs',
      fossilFuels: 'FossilFuels',
      cleanRiseApplications: 'CleanRiseApplications',
      postHarvest: 'PostHarvest',
      nitrogenFertilizers: 'nitrogenFertilizers',
      drying: 'drying',
      storage: 'Storage',
      amendments: 'Amendments',
      irrigationFieldObservation: 'irrigationFieldObservations',
    };
    const endpoint = endpointMap[popName] || popName;
    return this.http.get(`${apiUrl}/${endpoint}?seasonId=${seasonId}`);
  }

  /** Baseline POP data fetcher — routes to correct Baseline endpoint by popName using seasonId */
  getBaselinePopData(popName: string, seasonId: string) {
    const endpointMap: Record<string, string> = {
      landPreparationBaseline:   'LandPreparationBaseline',
      irrigationBaseline:        'IrrigationBaseline',
      fertilizerDetailsBaseline: 'FertilizerDetailsBaseline',
      organicAmendmentsBaseline: 'OrganicAmendmentsBaseline',
      soilAmendmentsBaseline:    'SoilAmendmentsBaseline',
      fossilFuelsBaseline:       'FossilFuelsBaseline',
      harvestBaseline:           'HarvestBaseline',
      postHarvestBaseline:       'PostHarvestBaseline',
    };
    const endpoint = endpointMap[popName] || popName;
    return this.http.get(`${apiUrl}/${endpoint}?seasonId=${seasonId}`);
  }

  getDataCollector() {
    let url = `${apiUrl}/dataCollectors`;
    return this.http.get(url);
  }

  getActiveDataCollector(status: any) {
    let url = `${apiUrl}/dataCollectors?status=${status}`;
    return this.http.get(url);
  }

  getDataCollectorwithpage(page: any, size: any) {
    let url = `${apiUrl}/dataCollectors?page=${page}&size=${size}`;
    return this.http.get(url);
  }
  getDCtransferWithpage(page: any, size: any) {
    let url = `${apiUrl}/dctransfer?page=${page}&size=${size}`;
    return this.http.get(url);
  }

  getDataCollectorsearch(page: any, size: any, search: any) {
    let url = `${apiUrl}/dataCollectors?page=${page}&size=${size}&search=${search}`;
    return this.http.get(url);
  }
  getDcTransferSearch(page: any, size: any, search: any) {
    let url = `${apiUrl}/dctransfer?page=${page}&size=${size}&search=${search}`;
    return this.http.get(url);
  }

  deleteDataCollector(id: any) {
    let url = `${apiUrl}/dataCollector/?id=${id}`;
    return this.http.delete(url);
  }

  addDataCollector(info: any) {
    let url = `${apiUrl}/dataCollector`;
    return this.http.post(url, info);
  }
  transferDataCollector(info: any) {
    let url = `${apiUrl}/dctransfer`;
    return this.http.post(url, info);
  }

  editDataCollector(info: any, id: any) {
    let url = `${apiUrl}/dataCollector/?id=${id}`;
    return this.http.post(url, info, id);
  }

  /* --- Region Module API ( State & District )--- */
  getAllStates() {
    let url = `${apiUrl}/states`;
    return this.http.get(url);
  }

  getAllStatespagesize(page: any, size: any) {
    let url = `${apiUrl}/states?page=${page}&size=${size}`;
    return this.http.get(url);
  }

  getAllStatessearch(page: any, size: any, search: any) {
    let url = `${apiUrl}/states?page=${page}&size=${size}&search=${search}`;
    return this.http.get(url);
  }

  getAllActiveStates(status: any) {
    let url = `${apiUrl}/states/?status=${status}`;
    return this.http.get(url);
  }

  addState(info: any) {
    let url = `${apiUrl}/state`;
    return this.http.post(url, info);
  }

  editState(info: any, id: any) {
    let url = `${apiUrl}/state/?id=${id}`;
    return this.http.post(url, info, id);
  }

  deleteState(id: any) {
    let url = `${apiUrl}/state/?id=${id}`;
    return this.http.delete(url);
  }

  /* --- District Module API --- */
  getAllDistrict() {
    let url = `${apiUrl}/districts`;
    return this.http.get(url);
  }

  getAllDistrictpagesize(page: any, size: any) {
    let url = `${apiUrl}/districts/?page=${page}&size=${size}`;
    return this.http.get(url);
  }

  getAllDistrictsearch(page: any, size: any, search: any) {
    let url = `${apiUrl}/districts/?search=${search}&page=${page}&size=${size}`;
    return this.http.get(url);
  }

  addDistrict(info: any) {
    let url = `${apiUrl}/district`;
    return this.http.post(url, info);
  }

  getParticularDistrict(stateId: any) {
    let url = `${apiUrl}/districts/?stateId=${stateId}`;
    return this.http.get(url);
  }

  getParticularActiveDistrict(stateId: any, status: any) {
    let url = `${apiUrl}/districts/?stateId=${stateId}&status=${status}`;
    return this.http.get(url);
  }

  editDistrict(info: any, id: any) {
    let url = `${apiUrl}/district/?id=${id}`;
    return this.http.post(url, info, id);
  }

  deleteDistrict(id: any) {
    let url = `${apiUrl}/district/?id=${id}`;
    return this.http.delete(url);
  }

  /* --- Village Module API --- */
  getAllVillage() {
    let url = `${apiUrl}/village`;
    return this.http.get(url);
  }

  getAllVillagepagesize(page: any, size: any) {
    let url = `${apiUrl}/village?page=${page}&size=${size}`;
    return this.http.get(url);
  }

  getAllVillagebyid(blockId: any, status: any) {
    let url = `${apiUrl}/village?blockId=${blockId}&status=${status}`;
    return this.http.get(url);
  }

  getAllVillagesearch(page: any, size: any, search: any) {
    let url = `${apiUrl}/village/?page=${page}&size=${size}&search=${search}`;

    return this.http.get(url);
  }

  addVillage(info: any) {
    let url = `${apiUrl}/village`;
    return this.http.post(url, info);
  }

  editVillage(info: any, id: any) {
    let url = `${apiUrl}/village/?id=${id}`;
    return this.http.post(url, info, id);
  }

  deleteVillage(id: any) {
    let url = `${apiUrl}/village/?id=${id}`;
    return this.http.delete(url);
  }

  /* --- Block Module API --- */
  getAllBlock() {
    let url = `${apiUrl}/blocks`;
    return this.http.get(url);
  }

  getAllBlockpagesize(page: any, size: any) {
    let url = `${apiUrl}/blocks?page=${page}&size=${size}`;
    return this.http.get(url);
  }

  getAllBlocksearch(page: any, size: any, search: any) {
    let url = `${apiUrl}/blocks?page=${page}&size=${size}&search=${search}`;
    return this.http.get(url);
  }

  getParticularBlock(districtId: any) {
    let url = `${apiUrl}/blocks?districtId=${districtId}`;
    return this.http.get(url);
  }

  getParticularActiveBlock(districtId: any, status: any) {
    let url = `${apiUrl}/blocks?districtId=${districtId}&status=${status}`;
    return this.http.get(url);
  }

  getParticularActiveBlock1(districtId: any) {
    let url = `${apiUrl}/blocks?districtId=${districtId}`;
    return this.http.get(url);
  }

  addBlock(info: any) {
    let url = `${apiUrl}/block`;
    return this.http.post(url, info);
  }

  editBlock(info: any, id: any) {
    let url = `${apiUrl}/block/?id=${id}`;
    return this.http.post(url, info, id);
  }

  deleteBlock(id: any) {
    let url = `${apiUrl}/block/?id=${id}`;
    return this.http.delete(url);
  }

  /* --- Farmer Module API --- */
  getAllFarmer() {
    let url = `${apiUrl}/farmerdetails`;
    return this.http.get(url);
  }
  getAllFarmerDcId(dcId: any) {
    let url = `${apiUrl}/farmerdetails?dcId=${dcId}`;
    return this.http.get(url);
  }

  getAllFarmerpagesize(page: any, size: any) {
    let url = `${apiUrl}/farmerdetails?page=${page}&size=${size}`;
    return this.http.get(url);
  }

  getAllFarmersearch(page: any, size: any, search: any) {
    let url = `${apiUrl}/farmerdetails?page=${page}&size=${size}&search=${search}`;
    return this.http.get(url);
  }

  getFarmerById(id: string) {
    let url = `${apiUrl}/farmerDetails?id=${id}`;
    return this.http.get(url);
  }

  getPlotsByFarmerId(farmerId: string) {
    let url = `${apiUrl}/plotDetails?farmerId=${farmerId}&size=100&page=1`;
    return this.http.get(url);
  }

  getPlotById(id: string) {
    let url = `${apiUrl}/plotDetails?id=${id}`;
    return this.http.get(url);
  }

  verifyFarmerField(payload: { farmerId: string; fieldName: string; status: string; comments?: string }) {
    let url = `${apiUrl}/farmerDetails/verifyField`;
    return this.http.patch(url, payload);
  }

  verifyPlotField(payload: { plotId: string; fieldName: string; status: string; comments?: string }) {
    let url = `${apiUrl}/plotDetails/verifyField`;
    return this.http.patch(url, payload);
  }

  updatePlotBoundary(plotId: string, plotBoundries: any[]) {
    let url = `${apiUrl}/plotDetails?id=${plotId}`;
    return this.http.post(url, { plotBoundries });
  }

  verifyFieldDynamic(resource: string, fieldName: string, id: string, payload: { status: string; comments?: string }, objectId?: string, innerObjectId?: string) {
    let url = `${apiUrl}/verification/fieldUpdate?resource=${resource}&fieldName=${fieldName}&id=${id}`;
    if (objectId) {
      url += `&objectId=${objectId}`;
    }
    if (innerObjectId) {
      url += `&innerObjectId=${innerObjectId}`;
    }
    return this.http.post(url, payload);
  }

  getVerificationStatus(resource: string, id: string, objectId?: string, fieldName?: string) {
    let url = `${apiUrl}/verification/status?resource=${resource}&id=${id}`;
    if (objectId) {
      url += `&objectId=${objectId}`;
    }
    if (fieldName) {
      url += `&fieldName=${fieldName}`;
    }
    return this.http.get(url);
  }

  /** Update overall resource verification status */
  updateResourceStatus(resource: string, id: string, status: string) {
    const url = `${apiUrl}/verification/resourceStatusUpdate?resource=${resource}&id=${id}`;
    return this.http.post(url, { status });
  }

  editFarmer(info: any, id: any) {
    let url = `${apiUrl}/farmerdetails/?id=${id}`;
    return this.http.post(url, info, id);
  }

  deleteFarmer(id: any) {
    let url = `${apiUrl}/farmerdetails/?id=${id}`;
    return this.http.delete(url);
  }

  /* --- Crop Type Module API --- */
  getAllCropType() {
    let url = `${apiUrl}/cropTypes`;
    return this.http.get(url);
  }

  getAllCropTypepagesize(page: any, size: any) {
    let url = `${apiUrl}/cropTypes?page=${page}&size=${size}`;
    return this.http.get(url);
  }
  getAllMAchineType() {
    let url = `${apiUrl}/machineTypes`;
    return this.http.get(url);
  }

  getAllMachineTypepagesize(page: any, size: any) {
    let url = `${apiUrl}/machineTypes?page=${page}&size=${size}`;
    return this.http.get(url);
  }
  getAllChemicalNamespagesize(page: any, size: any) {
    let url = `${apiUrl}/chemicalnames?page=${page}&size=${size}`;
    return this.http.get(url);
  }
  getAllBrandspagesize(page: any, size: any) {
    let url = `${apiUrl}/brands?page=${page}&size=${size}`;
    return this.http.get(url);
  }
  getAllSeedNamespagesize(page: any, size: any) {
    let url = `${apiUrl}/seedtreatmentnames?page=${page}&size=${size}`;
    return this.http.get(url);
  }
  getAllFertilizerpagesize(page: any, size: any) {
    let url = `${apiUrl}/fertilizers?page=${page}&size=${size}`;
    return this.http.get(url);
  }
  getAllSeedTreatmentpagesize(page: any, size: any) {
    let url = `${apiUrl}/seedtreatmenttypes?page=${page}&size=${size}`;
    return this.http.get(url);
  }
  getAllMachineTypesearch(page: any, size: any, search: any) {
    let url = `${apiUrl}/machineTypes?page=${page}&size=${size}&search=${search}`;
    return this.http.get(url);
  }
  getAllChemicalNamessearch(page: any, size: any, search: any) {
    let url = `${apiUrl}/chemicalnames?page=${page}&size=${size}&search=${search}`;
    return this.http.get(url);
  }
  getAllBrandsTypesearch(page: any, size: any, search: any) {
    let url = `${apiUrl}/brands?page=${page}&size=${size}&search=${search}`;
    return this.http.get(url);
  }
  getAllSeedNamessearch(page: any, size: any, search: any) {
    let url = `${apiUrl}/seedtreatmentnames?page=${page}&size=${size}&search=${search}`;
    return this.http.get(url);
  }
  getAllFertilizersearch(page: any, size: any, search: any) {
    let url = `${apiUrl}/fertilizers?page=${page}&size=${size}&search=${search}`;
    return this.http.get(url);
  }
  getAllSeedTreatmentsearch(page: any, size: any, search: any) {
    let url = `${apiUrl}/seedtreatmenttypes?page=${page}&size=${size}&search=${search}`;
    return this.http.get(url);
  }
  getAllCropTypesearch(page: any, size: any, search: any) {
    let url = `${apiUrl}/cropTypes?page=${page}&size=${size}&search=${search}`;
    return this.http.get(url);
  }

  getAllActiveCropType(status: any) {
    let url = `${apiUrl}/cropTypes/?status=${status}`;
    return this.http.get(url);
  }
  getAllActiveMachineType(status: any) {
    let url = `${apiUrl}/machineTypes/?status=${status}`;
    return this.http.get(url);
  }
  getAllActiveSeedTreatmentType(status: any) {
    let url = `${apiUrl}/seedtreatmenttypes/?status=${status}`;
    return this.http.get(url);
  }
  getAllActiveMachineBrands(status: any) {
    let url = `${apiUrl}/brands/?status=${status}`;
    return this.http.get(url);
  }

  addCropType(info: any) {
    let url = `${apiUrl}/cropType`;
    return this.http.post(url, info);
  }

  editCropType(info: any, id: any) {
    let url = `${apiUrl}/cropType/?id=${id}`;
    return this.http.post(url, info, id);
  }

  deleteCropType(id: any) {
    let url = `${apiUrl}/cropType/?id=${id}`;
    return this.http.delete(url);
  }
  deleteMachineType(id: any) {
    let url = `${apiUrl}/machineType/?id=${id}`;
    return this.http.delete(url);
  }
  deleteChemicaal(id: any) {
    let url = `${apiUrl}/chemicalname/?id=${id}`;
    return this.http.delete(url);
  }
  deleteBrand(id: any) {
    let url = `${apiUrl}/brand/?id=${id}`;
    return this.http.delete(url);
  }
  deleteSeedName(id: any) {
    let url = `${apiUrl}/seedtreatmentname/?id=${id}`;
    return this.http.delete(url);
  }
  deleteFertilizer(id: any) {
    let url = `${apiUrl}/fertilizer/?id=${id}`;
    return this.http.delete(url);
  }
  deleteSeedTreatment(id: any) {
    let url = `${apiUrl}/seedtreatmenttype/?id=${id}`;
    return this.http.delete(url);
  }

  /* --- Crop Module API --- */
  getAllCrop() {
    let url = `${apiUrl}/crops`;
    return this.http.get(url);
  }

  getAllCropActive(status: any) {
    let url = `${apiUrl}/crops/?status=${status}`;
    return this.http.get(url);
  }

  getperticularCrop(cropTypeId: any) {
    let url = `${apiUrl}/crops/?cropTypeId=${cropTypeId}`;
    return this.http.get(url);
  }

  getperticularCropagesize(cropTypeId: any, page: any, size: any) {
    let url = `${apiUrl}/crops/?cropTypeId=${cropTypeId}&page=${page}&size=${size}`;
    return this.http.get(url);
  }
  getperticularBrandagesize(machineTypeId: any, page: any, size: any) {
    let url = `${apiUrl}/brands/?machineTypeId=${machineTypeId}&page=${page}&size=${size}`;
    return this.http.get(url);
  }
  getperticularBrandsearch(
    machineTypeId: any,
    page: any,
    size: any,
    search: any
  ) {
    let url = `${apiUrl}/brands/?machineTypeId=${machineTypeId}&page=${page}&size=${size}&search=${search}`;
    return this.http.get(url);
  }

  getperticularCropsearch(cropTypeId: any, page: any, size: any, search: any) {
    let url = `${apiUrl}/crops/?cropTypeId=${cropTypeId}&page=${page}&size=${size}&search=${search}`;
    return this.http.get(url);
  }

  getperticularActiveCrop(cropTypeId: any, status: any) {
    let url = `${apiUrl}/crops/?cropTypeId=${cropTypeId}&status=${status}`;
    return this.http.get(url);
  }

  addCrop(info: any) {
    let url = `${apiUrl}/crop`;
    return this.http.post(url, info);
  }
  addMachineBrand(info: any) {
    let url = `${apiUrl}/brand`;
    return this.http.post(url, info);
  }
  addMachineChemical(info: any) {
    let url = `${apiUrl}/chemicalname`;
    return this.http.post(url, info);
  }
  editChemicalName(info: any, id: any) {
    let url = `${apiUrl}/chemicalname/?id=${id}`;
    return this.http.post(url, info, id);
  }
  editMachineBrand(info: any, id: any) {
    let url = `${apiUrl}/brand/?id=${id}`;
    return this.http.post(url, info, id);
  }
  addSeedTreatmentName(info: any) {
    let url = `${apiUrl}/seedtreatmentname`;
    return this.http.post(url, info);
  }
  editSeedTreatmentName(info: any, id: any) {
    let url = `${apiUrl}/seedtreatmentname/?id=${id}`;
    return this.http.post(url, info, id);
  }
  addMachineType(info: any) {
    let url = `${apiUrl}/machineType`;
    return this.http.post(url, info);
  }
  editMachineType(info: any, id: any) {
    let url = `${apiUrl}/machineType?id=${id}`;
    return this.http.post(url, info, id);
  }
  addFertilizer(info: any) {
    let url = `${apiUrl}/fertilizer`;
    return this.http.post(url, info);
  }
  editFertilizer(info: any, id: any) {
    let url = `${apiUrl}/fertilizer?id=${id}`;
    return this.http.post(url, info, id);
  }
  addSeedTreatment(info: any) {
    let url = `${apiUrl}/seedtreatmenttype`;
    return this.http.post(url, info);
  }
  editSeedTreatment(info: any, id: any) {
    let url = `${apiUrl}/seedtreatmenttype?id=${id}`;
    return this.http.post(url, info, id);
  }

  editCrop(info: any, id: any) {
    let url = `${apiUrl}/crop/?id=${id}`;
    return this.http.post(url, info, id);
  }

  deleteCrop(id: any) {
    let url = `${apiUrl}/crop/?id=${id}`;
    return this.http.delete(url);
  }

  /* --- Category Module API --- */
  getAllCategory() {
    let url = `${apiUrl}/categories`;
    return this.http.get(url);
  }

  // getperticularCrop(cropTypeId: any) {
  //   let url = `${apiUrl}/crops/?cropTypeId=${cropTypeId}`;
  //   return this.http.get(url);
  // }

  addCategory(info: any) {
    let url = `${apiUrl}/category`;
    return this.http.post(url, info);
  }

  editCategory(info: any, id: any) {
    let url = `${apiUrl}/category/?id=${id}`;
    return this.http.post(url, info, id);
  }

  particularActiveCategory(id: any, status: any) {
    let url = `${apiUrl}/categories/?id=${id}&status=${status}`;
    return this.http.get(url);
  }

  particularCategory(id: any) {
    let url = `${apiUrl}/categories/?id=${id}`;
    return this.http.get(url);
  }

  deleteCategory(id: any) {
    let url = `${apiUrl}/category/delete/?id=${id}`;
    return this.http.delete(url);
  }

  // addImages(info: any) {
  //   let url = `${apiUrl}/upload`;
  //   return this.http.post(url, info);
  // }

  // addImages(files: FileList){
  //   var formData = new FormData();
  //   Array.from(files).forEach(f => formData.append('file',f))
  //   let url = `${apiUrl}/upload`;
  //   return this.http.post(url, formData, {reportProgress: true, observe: 'events'})
  // }

  addImages(info: any) {
    let url = `${apiUrl}/upload`;
    return this.http.post(url, info);
  }

  /* ---- Project Module API ---- */

  getProject() {
    let url = `${apiUrl}/projects`;
    return this.http.get(url);
  }

  getProjectpagesize(page: any, size: any) {
    let url = `${apiUrl}/projects?page=${page}&size=${size}`;
    return this.http.get(url);
  }

  getProjectsearch(page: any, size: any, search: any) {
    let url = `${apiUrl}/projects?page=${page}&size=${size}&search=${search}`;
    return this.http.get(url);
  }

  getActiveProject(status: any) {
    let url = `${apiUrl}/projects/?status=${status}`;
    return this.http.get(url);
  }

  getActiveProjectbyStateDisBlock(
    status: any,
    stateId: any,
    districtId: any,
    blockId: any
  ) {
    let url = `${apiUrl}/projects/?status=${status}&stateId=${stateId}&districtId=${districtId}&blockId=${blockId}`;
    return this.http.get(url);
  }

  addMultipleCrops(info: any) {
    let url = `${apiUrl}/multicrops`;
    return this.http.post(url, info);
  }

  addMultipleIntervention(info: any, status: any) {
    let url = `${apiUrl}/multiInterventions/?status=${status}`;
    return this.http.post(url, info);
  }

  editProject(info: any, id: any) {
    let url = `${apiUrl}/projects/?id=${id}`;
    return this.http.post(url, info, id);
  }

  addMultipleDistrict(info: any) {
    let url = `${apiUrl}/multidistricts`;
    return this.http.post(url, info);
  }

  addMultipleBlock(info: any, status: any) {
    let url = `${apiUrl}/multiblocks/?status=${status}`;
    return this.http.post(url, info);
  }

  addProjects(info: any) {
    let url = `${apiUrl}/projects`;
    return this.http.post(url, info);
  }

  deleteProject(id: any) {
    let url = `${apiUrl}/projects/?id=${id}`;
    return this.http.delete(url);
  }

  /* ---- Intervention Module API ---- */
  // getintervention(cropName: any,cropTypeId: any) {
  //   let url = `${apiUrl}/interventions/?cropName=${cropName}&cropTypeId=${cropTypeId}`;
  //   return this.http.get(url);
  // }

  getinterventionActive(cropName: any, cropTypeId: any, status: any) {
    let url = `${apiUrl}/interventions/?cropName=${cropName}&cropTypeId=${cropTypeId}&status=${status}`;
    return this.http.get(url);
  }

  getinterventionActivepagesize(
    cropTypeId: any,
    cropName: any,
    page: any,
    size: any
  ) {
    // let url = `${apiUrl}/interventions/?cropName=${cropName}&cropTypeId=${cropTypeId}&page=${page}&size=${size}`;
    let url = `${apiUrl}/interventions/?cropTypeId=${cropTypeId}&cropName=${cropName}&page=${page}&size=${size}`;
    return this.http.get(url);
  }

  getinterventionActivesearch(
    cropTypeId: any,
    cropName: any,
    status: any,
    page: any,
    size: any,
    search: any
  ) {
    let url = `${apiUrl}/interventions/?cropTypeId=${cropTypeId}&cropName=${cropName}&status=${status}&page=${page}&size=${size}&search=${search}`;
    return this.http.get(url);
  }

  getinterventionbtBaseLineDynamic(
    cropTypeId: any,
    cropName: any,
    isBaselineDefault: any
  ) {
    let url = `${apiUrl}/interventions/?cropTypeId=${cropTypeId}&cropName=${cropName}&isBaselineDefault=${isBaselineDefault}`;
    return this.http.get(url);
  }

  addIntervention(info: any) {
    let url = `${apiUrl}/intervention`;
    return this.http.post(url, info);
  }

  editIntervention(info: any, id: any) {
    let url = `${apiUrl}/intervention/?id=${id}`;
    return this.http.post(url, info);
  }

  deleteIntervention(id: any) {
    let url = `${apiUrl}/intervention/?id=${id}`;
    return this.http.delete(url);
  }

  /* --- Reports ---- */
  getResource() {
    let url = `${apiUrl}/resource`;
    let loginType = localStorage.getItem('loginType');
    if (loginType === 'client') {
      let clientId = localStorage.getItem('uid')?.replace(/['"]+/g, '');
      url = `${apiUrl}/resource?clientId=${clientId}`;
    }
    return this.http.get(url);
  }

  getLabel(resource: any) {
    let url = `${apiUrl}/labels/?resource=${resource}`;
    return this.http.get(url);
  }

  // postReport(info: any,resource: any) {
  //   let url = `${apiUrl}/reports/?resource=${resource}`;
  //   return this.http.post(url,info,resource);
  // }

  postReport(info: any, resource: any, page: any = 1, size: any = 10) {
    let url = `${apiUrl}/reports/?resource=${resource}&page=${page}&size=${size}`;
    let loginType = localStorage.getItem('loginType');
    if (loginType === 'client') {
      let clientId = localStorage.getItem('uid')?.replace(/['"]+/g, '');
      url = `${apiUrl}/reports/?resource=${resource}&clientId=${clientId}&page=${page}&size=${size}`;
    }
    return this.http.post(url, info, resource);
  }

  postdata(info: any) {
    let url = `${apiUrl}/farmersreportswithpops`;
    return this.http.post(url, info);
  }

  postPartidata(info: any, clientId: any) {
    let url = `${apiUrl}/farmersreportswithpops?clientId=${clientId}`;
    return this.http.post(url, info);
  }

  postFarmersReportsWithPOPs(info: any, clientId: any, options?: any): Observable<any> {
    let url = `${apiUrl}/farmersreportswithpops?clientId=${clientId}`;
    return this.http.post(url, info, {
      observe: 'events',
      reportProgress: true,
      responseType: 'blob',
      ...options
    });
  }

  /* ---- Practice APIs Module ---- */

  addPractice(info: any) {
    let url = `${apiUrl}/pratice`;
    return this.http.post(url, info);
  }

  editPractice(info: any, id: any) {
    let url = `${apiUrl}/pratice/?id=${id}`;
    return this.http.post(url, info);
  }

  getpratice(page: any, size: any) {
    let url = `${apiUrl}/pratice/?page=${page}&size=${size}`;
    return this.http.get(url);
  }

  getpraticesearch(page: any, size: any, search: any) {
    let url = `${apiUrl}/pratice/?page=${page}&size=${size}&search=${search}`;
    return this.http.get(url);
  }

  getpraticeactive(status: any) {
    let url = `${apiUrl}/pratice/?status=${status}`;
    return this.http.get(url);
  }

  deletepratice(id: any) {
    let url = `${apiUrl}/pratice/?id=${id}`;
    return this.http.delete(url);
  }

  /* ---- Seed APIs Module ---- */

  addSeed(info: any) {
    let url = `${apiUrl}/seedVarity`;
    return this.http.post(url, info);
  }

  editSeed(info: any, id: any) {
    let url = `${apiUrl}/seedVarity/?id=${id}`;
    return this.http.post(url, info);
  }

  getseed(page: any, size: any) {
    let url = `${apiUrl}/seedVarity/?page=${page}&size=${size}`;
    return this.http.get(url);
  }

  getseedbyid(cropId: any, page: any, size: any) {
    let url = `${apiUrl}/seedVarity/?cropId=${cropId}&page=${page}&size=${size}`;
    return this.http.get(url);
  }

  getseedactivebyid(cropId: any, status: any) {
    let url = `${apiUrl}/seedVarity/?cropId=${cropId}&status=${status}`;
    return this.http.get(url);
  }

  deletseed(id: any) {
    let url = `${apiUrl}/seedVarity/?id=${id}`;
    return this.http.delete(url);
  }

  /* ---- Notification APIs Module ---- */

  addNotification(info: any) {
    let url = `${apiUrl}/notification`;
    return this.http.post(url, info);
  }

  editNotification(info: any, id: any) {
    let url = `${apiUrl}/notification/?id=${id}`;
    return this.http.post(url, info);
  }

  getNotification(page: any, size: any) {
    let url = `${apiUrl}/notification/?page=${page}&size=${size}`;
    return this.http.get(url);
  }

  getNotificationsearch(page: any, size: any, search: any) {
    let url = `${apiUrl}/notification/?page=${page}&size=${size}&search=${search}`;
    return this.http.get(url);
  }

  deletNotification(id: any) {
    let url = `${apiUrl}/notification/?id=${id}`;
    return this.http.delete(url);
  }

  /* ---- Famer Q&A APIs Module ---- */

  getfaq(page: any, size: any) {
    let url = `${apiUrl}/farmerFAQ/?page=${page}&size=${size}`;
    return this.http.get(url);
  }

  addfaq(info: any) {
    let url = `${apiUrl}/farmerFAQ`;
    return this.http.post(url, info);
  }

  editfaq(info: any, id: any) {
    let url = `${apiUrl}/farmerFAQ/?id=${id}`;
    return this.http.post(url, info);
  }

  deletfaq(id: any) {
    let url = `${apiUrl}/farmerFAQ/?id=${id}`;
    return this.http.delete(url);
  }

  /* --- Farmer Module ---- */

  addPlotDetail(info: any) {
    let url = `${apiUrl}/plotdetails`;
    return this.http.post(url, info);
  }

  addSoliDetail(info: any) {
    let url = `${apiUrl}/soilInformation`;
    return this.http.post(url, info);
  }

  addSeedData(info: any) {
    let url = `${apiUrl}/seeddetails`;
    return this.http.post(url, info);
  }

  addSowingData(info: any) {
    let url = `${apiUrl}/sowing`;
    return this.http.post(url, info);
  }

  addWeddingData(info: any) {
    let url = `${apiUrl}/weeding`;
    return this.http.post(url, info);
  }

  addHarvestData(info: any) {
    let url = `${apiUrl}/harvesting`;
    return this.http.post(url, info);
  }

  getallplot() {
    let url = `${apiUrl}/plotdetails`;
    // return this.http.get(url);
    return this.http
      .get(url, {
        headers: { Authorization: 'Bearer ' + localStorage.getItem('Token') },
      })
      .pipe(
        map((data) => {
          return data;
        })
      );
  }

  getplot(farmerId: any) {
    let url = `${apiUrl}/plotdetails/?farmerId=${farmerId}`;
    return this.http.get(url);
  }

  addCropDetail(info: any) {
    let url = `${apiUrl}/seasondetails`;
    return this.http.post(url, info);
  }
  downloadVillageExcel(params: any): Observable<Blob> {
    return this.http.post(`${apiUrl}/villagesreport`, params, {
      responseType: 'blob', // Important: specify blob response type
    });
  }

  getKmlReport(body: any) {
    return this.http.post(
      `${apiUrl}/kmlreport`,
      body,
      {
        responseType: 'text' // MUST for XML
      }
    );
  }

  fetchKMLBlob(body: any = {}, params: any = {}) {
    return this.http.post(`${apiUrl}/kmlreport`, body, {
      params,
      responseType: 'blob'
    });
  }

  verifyFarmersExcel(file: File, columnMapping: any, responseType: 'json' | 'excel'): Observable<any> {
    const formData = new FormData();
    formData.append('excel', file);
    formData.append('columnMapping', JSON.stringify(columnMapping));
    formData.append('responseType', responseType);
    const url = `${apiUrl}/respectiveFarmerCodes`;

    if (responseType === 'json') {
      return this.http.post(url, formData, {
        headers: { Authorization: 'Bearer ' + localStorage.getItem('Token') }
      });
    } else {
      return this.http.post(url, formData, {
        headers: { Authorization: 'Bearer ' + localStorage.getItem('Token') },
        responseType: 'blob',
        observe: 'events',
        reportProgress: true
      });
    }
  }

  getMapData(params: any = {}) {
    return this.http.get(`${apiUrl}/map-data`, {
      params,
      headers: { Authorization: 'Bearer ' + localStorage.getItem('Token') },
    });
  }

  // handle errors
  private handleCatchError<T>(err: HttpErrorResponse) {
    if (!environment.production) {
      if (err.status === 404 || (err.status === 0 && err.url === null)) {
        // tslint:disable-next-line: no-console
        console.log('HttpError', 'Server not available');
        return err.error;
      }
      if (err.status === 401) {
        // tslint:disable-next-line: no-console
        console.log('HttpError', 'Unauthorized');
        return err.error;
      }
      if (
        err.status !== 0 &&
        err.status !== 200 &&
        err.status !== 401 &&
        err.status !== 404
      ) {
        // tslint:disable-next-line: no-console
        console.log('HttpError', 'Server Error');
        return err.error;
      }
    }
    return {} as T;
  }
}
