import { Injectable } from '@angular/core';
import {
  HttpClient,
  HttpErrorResponse,
  HttpHeaders,
} from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

const apiUrl = environment.api;

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  constructor(private http: HttpClient) {}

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

  /*--- Roles Module APIs ---*/
  getRole() {
    let url = `${apiUrl}/roles`;
    return this.http.get(url);
  }

  getRoleActive(status: any) {
    let url = `${apiUrl}/roles/?status=${status}`;
    return this.http.get(url);
  }

  getpagesizeRole(page: any,size: any) {
    let url = `${apiUrl}/roles/?page=${page}&size=${size}`;
    return this.http.get(url);
  }

  getpagesizeRolesearch(page: any,size: any,search: any) {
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

  getUserpagesize(page: any,size: any) {
    let url = `${apiUrl}/alladminusers/?page=${page}&size=${size}`;
    return this.http.get(url);
  }

  getpagesizeUsersearch(page: any,size: any,search: any) {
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

  getClientspagesize(page: any,size: any) {
    let url = `${apiUrl}/clients?page=${page}&size=${size}`;
    return this.http.get(url);
  }

  getClientsearch(page: any,size: any,search: any) {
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
    return this.http.get(url);
  }

  getDataCollector() {
    let url = `${apiUrl}/dataCollectors`;
    return this.http.get(url);
  }

  getDataCollectorwithpage(page: any,size: any) {
    let url = `${apiUrl}/dataCollectors?page=${page}&size=${size}`;
    return this.http.get(url);
  }

  getDataCollectorsearch(page: any,size: any,search: any) {
    let url = `${apiUrl}/dataCollectors?page=${page}&size=${size}&search=${search}`;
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

  editDataCollector(info: any, id: any) {
    let url = `${apiUrl}/dataCollector/?id=${id}`;
    return this.http.post(url, info, id);
  }

  /* --- Region Module API ( State & District )--- */
  getAllStates() {
    let url = `${apiUrl}/states`;
    return this.http.get(url);
  }

  getAllStatespagesize(page: any,size: any) {
    let url = `${apiUrl}/states?page=${page}&size=${size}`;
    return this.http.get(url);
  }

  getAllStatessearch(page: any,size: any,search: any) {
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

  getAllDistrictpagesize(page: any,size: any) {
    let url = `${apiUrl}/districts/?page=${page}&size=${size}`;
    return this.http.get(url);
  }

  getAllDistrictsearch(page: any,size: any,search: any) {
    let url = `${apiUrl}/districts/?page=${page}&size=${size}&search=${search}`;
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

  getParticularActiveDistrict(stateId: any,status: any) {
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

  getAllVillagepagesize(page: any,size: any) {
    let url = `${apiUrl}/village?page=${page}&size=${size}`;
    return this.http.get(url);
  }

  getAllVillagesearch(page: any,size: any,search: any) {
    let url = `${apiUrl}/village?page=${page}&size=${size}&search=${search}`;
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

  getAllBlockpagesize(page: any,size: any) {
    let url = `${apiUrl}/blocks?page=${page}&size=${size}`;
    return this.http.get(url);
  }

  getAllBlocksearch(page: any,size: any,search: any) {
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

  getAllFarmerpagesize(page: any, size: any) {
    let url = `${apiUrl}/farmerdetails?page=${page}&size=${size}`;
    return this.http.get(url);
  }

  getAllFarmersearch(page: any, size: any,search: any) {
    let url = `${apiUrl}/farmerdetails?page=${page}&size=${size}&search=${search}`;
    return this.http.get(url);
  }

  addFarmer(info: any) {
    let url = `${apiUrl}/farmerDetails`;
    return this.http.post(url, info);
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

  getAllCropTypesearch(page: any, size: any,search: any) {
    let url = `${apiUrl}/cropTypes?page=${page}&size=${size}&search=${search}`;
    return this.http.get(url);
  }

  getAllActiveCropType(status: any) {
    let url = `${apiUrl}/cropTypes/?status=${status}`;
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

  getperticularCropagesize(cropTypeId: any,page: any, size: any) {
    let url = `${apiUrl}/crops/?cropTypeId=${cropTypeId}&page=${page}&size=${size}`;
    return this.http.get(url);
  }

  getperticularCropsearch(cropTypeId: any,page: any, size: any,search: any) {
    let url = `${apiUrl}/crops/?cropTypeId=${cropTypeId}&page=${page}&size=${size}&search=${search}`;
    return this.http.get(url);
  }


  getperticularActiveCrop(cropTypeId: any,status: any) {
    let url = `${apiUrl}/crops/?cropTypeId=${cropTypeId}&status=${status}`;
    return this.http.get(url);
  }

  addCrop(info: any) {
    let url = `${apiUrl}/crop`;
    return this.http.post(url, info);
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

  particularActiveCategory(id: any,status: any) {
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

  getProjectpagesize(page: any,size: any) {
    let url = `${apiUrl}/projects?page=${page}&size=${size}`;
    return this.http.get(url);
  }

  getProjectsearch(page: any,size: any,search: any) {
    let url = `${apiUrl}/projects?page=${page}&size=${size}&search=${search}`;
    return this.http.get(url);
  }

  getActiveProject(status: any) {
    let url = `${apiUrl}/projects/?status=${status}`;
    return this.http.get(url);
  }

  addMultipleCrops(info: any) {
    let url = `${apiUrl}/multicrops`;
    return this.http.post(url, info);
  }

  addMultipleIntervention(info: any,status:any) {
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

  addMultipleBlock(info: any,status: any) {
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

  getinterventionActive(cropName: any,cropTypeId: any,status: any) {
    let url = `${apiUrl}/interventions/?cropName=${cropName}&cropTypeId=${cropTypeId}&status=${status}`;
    return this.http.get(url);
  }

  getinterventionActivepagesize(cropName: any,cropTypeId: any,page: any,size: any) {
    let url = `${apiUrl}/interventions/?cropName=${cropName}&cropTypeId=${cropTypeId}&page=${page}&size=${size}`;
    return this.http.get(url);
  }


  getinterventionActivesearch(cropTypeId: any,cropName: any,status: any,page: any,size: any,search: any) {
    let url = `${apiUrl}/interventions/?cropTypeId=${cropTypeId}&cropName=${cropName}&status=${status}&page=${page}&size=${size}&search=${search}`;
    return this.http.get(url);
  }


  getinterventionbtBaseLineDynamic(cropTypeId: any,cropName: any,isBaselineDefault: any) {
    let url = `${apiUrl}/interventions/?cropTypeId=${cropTypeId}&cropName=${cropName}&isBaselineDefault=${isBaselineDefault}`;
    return this.http.get(url);
  }

  addIntervention(info: any) {
    let url = `${apiUrl}/intervention`;
    return this.http.post(url, info);
  }

  editIntervention(info: any,id: any) {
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

  postReport(info: any, resource: any) {
    let url = `${apiUrl}/reports/?resource=${resource}`;
    return this.http.post(url, info, resource);
  }

  postdata(info: any) {
    let url = `${apiUrl}/farmersreportswithpops`;
    return this.http.post(url, info);
  }

  /* ---- Practice APIs Module ---- */
  
  addPractice(info: any) {
    let url = `${apiUrl}/pratice`;
    return this.http.post(url, info);
  }

  editPractice(info: any,id: any) {
    let url = `${apiUrl}/pratice/?id=${id}`;
    return this.http.post(url, info);
  }

  getpratice(page: any,size: any) {
    let url = `${apiUrl}/pratice/?page=${page}&size=${size}`;
    return this.http.get(url);
  }

    getpraticesearch(page: any,size: any,search: any) {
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

  editSeed(info: any,id: any) {
    let url = `${apiUrl}/seedVarity/?id=${id}`;
    return this.http.post(url, info);
  }

  getseed(page: any,size: any) {
    let url = `${apiUrl}/seedVarity/?page=${page}&size=${size}`;
    return this.http.get(url);
  }

  getseedbyid(cropId: any ,page: any,size: any) {
    let url = `${apiUrl}/seedVarity/?cropId=${cropId}&page=${page}&size=${size}`;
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
  
    editNotification(info: any,id: any) {
      let url = `${apiUrl}/notification/?id=${id}`;
      return this.http.post(url, info);
    }
  
    getNotification(page: any,size: any) {
      let url = `${apiUrl}/notification/?page=${page}&size=${size}`;
      return this.http.get(url);
    }

    getNotificationsearch(page: any,size: any,search: any) {
      let url = `${apiUrl}/notification/?page=${page}&size=${size}&search=${search}`;
      return this.http.get(url);
    }
  
    deletNotification(id: any) {
      let url = `${apiUrl}/notification/?id=${id}`;
      return this.http.delete(url);
    }

    /* ---- Famer Q&A APIs Module ---- */

    getfaq(page: any,size: any) {
      let url = `${apiUrl}/farmerFAQ/?page=${page}&size=${size}`;
      return this.http.get(url);
    }

    addfaq(info: any) {
      let url = `${apiUrl}/farmerFAQ`;
      return this.http.post(url, info);
    }

    editfaq(info: any,id: any) {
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

  getallplot() {
    let url = `${apiUrl}/plotdetails`;
    return this.http.get(url);
  }

  getplot(farmerId: any) {
    let url = `${apiUrl}/plotdetails/?farmerId=${farmerId}`;
    return this.http.get(url);
  }


  addCropDetail(info: any) {
    let url = `${apiUrl}/seasondetails`;
    return this.http.post(url, info);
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
