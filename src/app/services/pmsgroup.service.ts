import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';
import { FolderTree, response } from '../Pages/Models/response-model';
const httpOptions = {
  headers: new HttpHeaders({
    'Content-Type': 'application/json',
    'Cache-Control': 'no-cache, no-store, must-revalidate, post-check=0, pre-check=0',
    'Pragma': 'no-cache',
    'Expires': '0',
  })
};
@Injectable({
  providedIn: 'root'
})
export class PmsgroupService {
  baseUrl = environment.apiurl;
  private linkurl = this.baseUrl + 'PMSGroup/';
  constructor(private httpClient: HttpClient) { }

  //#region Maintenance Master
  //Get Maintenance Master data
  Getmaintenancelist(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filtermaintenancemaster?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
  }

  Excelmaintenancelist(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}excelmaintenancemaster?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}`, httpOptions);
  }

  //Get Maintenance by id
  getmaintenancebyid(id): Observable<any> {
    const newurl = `${this.linkurl}getbyid/${id}`;
    return this.httpClient.get<any>(this.linkurl + 'getmaintenancebyid/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  // archive Maintenance data
  archivemaintenance(maintenancemaster: any[]): Observable<any> {
    return this.httpClient.post<any>(`${this.linkurl}archivemaintenancemaster/`, maintenancemaster, httpOptions);
  }
  UnArchivemaintenance(maintenancemaster: any[]): Observable<any> {
    return this.httpClient.post<any>(`${this.linkurl}UnArchivemaintenance/`, maintenancemaster, httpOptions);
  }
  //Add New Maintenance record
  addmaintenance(formData): Observable<any> {
    return this.httpClient.post(this.linkurl + 'addmaintenancemaster', formData).pipe(catchError(this.handleError));
  }

  //Add check
  addchecks(formData): Observable<any> {
    return this.httpClient.post(this.linkurl + 'addchecks', formData).pipe(catchError(this.handleError));
  }
  //#endregion

  //#region Maintenance addattachment list
  //Add New Maintenance addattachment
  addattachment(formData): Observable<any> {
    return this.httpClient.post(this.linkurl + 'addattachment', formData).pipe(catchError(this.handleError));
  }
  addattachmentLinking(formData): Observable<any> {
    return this.httpClient.post(this.linkurl + 'addattachmentLinking', formData).pipe(catchError(this.handleError));
  }
  //Get Maintenance addattachment
  getmattachment(status, pagename, mid): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getattachment/${status}/${pagename}/${mid}`, httpOptions);
  }
  GetattachmentLinkingById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getattachmentLinkingbyid/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  getLinkedVessels(storeId): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}linkedVesssels/${storeId}`, httpOptions);
  }
  //Get Maintenance Classification Society by id
  GetattachmentById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getattachmentbyid/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  // archive Maintenance Classification Society
  archiveattachments(attachments: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveattachment/`, attachments, httpOptions);
  }


  //Get file Explorer Attachment Detail


  // GetfileExplorerAttachment(selectedAttachmentid):Observable<any>{  
  //   return  this.httpClient.get<any>(this.linkurl + 'getfileExplorerAttachmen/' + selectedAttachmentid,httpOptions)
  //   .pipe(catchError(this.handleError));
  // }

  // addfileGroup(formData): Observable<any> {
  //   return this.httpClient.post<any>(this.linkurl + 'addfileGroup', formData, httpOptions)
  //   .pipe(catchError(this.handleError));
  // }





  //#endregion

  //#region Maintenance Classification Society
  //Get Maintenance Classification Society
  getmclassification(status, mid): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getmclassification/${status}/${mid}`, httpOptions);
  }

  //Add Maintenance Classification Society
  addclassification(formData): Observable<any> {
    return this.httpClient.post(this.linkurl + 'addclassification', formData).pipe(catchError(this.handleError));
  }

  //Get Maintenance Classification Society by id
  GetMaintenanceClassById(id): Observable<any> {
    const newurl = `${this.linkurl}getbyid/${id}`;
    return this.httpClient.get<any>(this.linkurl + 'GetMaintenanceClassById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  // archive Maintenance Classification Society
  archivemaintenanceClassification(pmsgroup: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archivemaintenanceClassification/`, pmsgroup, httpOptions);
  }
  UnArchivemaintenanceClassification(pmsgroup: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnArchivemaintenanceClassification/`, pmsgroup, httpOptions);
  }
  //#endregion

  //#region Maintenance master Spares link
  //Get Spares
  getmaintenancesparesLink(status, mid): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getmaintenancesparesLink/${status}/${mid}`, httpOptions);
  }
  getmaintenancesparesLinkByDTO(status, mid): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getmaintenancesparesLinkByDTO/${status}/${mid}`, httpOptions);
  }
  //Add Spares
  addmaintenancespares(formData): Observable<any> {
    return this.httpClient.post(this.linkurl + 'addmaintenancespares', formData).pipe(catchError(this.handleError));
  }
  //Get Spares by id
  getMsparesbyid(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getMsparesbyid/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  // archive Spares
  archivemaintenancespares(pmsgroup: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archivemaintenancespares/`, pmsgroup, httpOptions);
  }
  UnArchivemaintenancespares(pmsgroup: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnArchivemaintenancespares/`, pmsgroup, httpOptions);
  }
  //#endregion


  //#region PMS Group
  //Get PMS Group data
  GetPMSGrouplist(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filterpmsList?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
    &Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
  }
  GetGroupId(ids: string): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}groupsIdsget/${ids}`, httpOptions);
  }
  GetComponentId(ids: string): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}componentIdsget?Ids=${ids}`, httpOptions);
  } 

  ExcelPMSGrouplist(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}excelpmsList?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}
    &Status=${formData.status}&KeyWord=${formData.keyword}`, httpOptions);
  }
  GetPMSGroupdata(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filter/${status}`, httpOptions);
  }
  GetPMSGroupdataInventory(status: number, vesselIds: string | null): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filterGroupdataInventory/${status}/${vesselIds}`, httpOptions);
  }
  GetPMSGroupdatas(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filters/${status}`, httpOptions);
  }
  GetGroupdataforStoreItems(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GroupdataforStore?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&ShipId=${formData.shipId}&KeyWord=${formData.keyword}`, httpOptions);
  }

  GetStoreLinkedGroups(formData): Observable<any> {
    var vesselId = environment.location == 'Vessel' ? environment.vesselId : formData.shipId;
    return this.httpClient.get<any[]>(`${this.linkurl}StoreLinkedGroups?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&ShipId=${vesselId}&Keyword=${formData.keyword}`, httpOptions);
  }

  GetStoreInventoryGroup(shipId): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}StoreInventoryGroups/${shipId}`, httpOptions);
  }


  //Get PMS by id
  getPMSbyid(id): Observable<any> {
    const newurl = `${this.linkurl}getbyid/${id}`;
    return this.httpClient.get<any>(this.linkurl + 'getbyid/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  // archive PMS data
  archivePMGGroup(pmsgroup: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archivePMGGroup/`, pmsgroup, httpOptions);
  }
  UnArchivePMGGroup(pmsgroup: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnArchivePMGGroup/`, pmsgroup, httpOptions);
  }
  //Add New PMS
  addPMS(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'add', formData, httpOptions)
      .pipe(catchError(this.handleError));
  }
  //Import the PMS Data
  importPMSData(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'importunit', formData)
      .pipe(catchError(this.handleError));
  }
  //#endregion



  //#region Componenet Master
  //Get PMS Group data
  GetComponents(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filterComponent?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
  }
  GetComponentsByDTO(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filterComponentByDTO?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
  }
  ExcelComponents(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}excelComponent?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}`, httpOptions);
  }


  GetComponent(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getComponents/${status}`, httpOptions);
  }

  //Get PMS by id
  GetComponentyId(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getComponentId/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  GetComponentSetId(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getComponentSetId/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }


  //Get PMS by id
  GetGroupComponent(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getGroupComponent/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }

  //Get PMS by id
  GetComponentList(): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'componentList', httpOptions)
      .pipe(catchError(this.handleError));
  }
  GetComponentLists(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filterComponentList?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&KeyWord=${formData.keyword.replace('#', '%23')}`, httpOptions);
  }
  // archive PMS data
  ArchiveComponent(pmsgroup: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveComponent/`, pmsgroup, httpOptions);
  }
  UnArchiveComponent(pmsgroup: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnArchiveComponent/`, pmsgroup, httpOptions);
  }
  //Add New PMS
  AddComponentMaster(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addComponentMaster', formData)
      .pipe(catchError(this.handleError));
  }
  //#endregion

  //#region Spare Parts Master
  //Get PMS Group data
  GetSpares(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filterSpare?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
  }

  ExcelSpares(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}excelSpare?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}`, httpOptions);
  }

  GetAssemblySpares(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}assemblySpare?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&spareAssemblyId=${formData.spareAssemblyId}`, httpOptions);
  }
  GetAssemblySparesByDTO(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}assemblySpareByDTO?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&spareAssemblyId=${formData.spareAssemblyId}`, httpOptions);
  }
  //Get PMS Group data
  GetSpareList(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getSpareList/${status}`, httpOptions);
  }

  //Get PMS Group data
  GetJobSpareList(maintenanceId): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getJobSpareList/${maintenanceId}`, httpOptions);
  }


  //Get PMS Group data

  GetComponentSpareList(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getComponentSpare?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&spareId=${formData.spareId}`, httpOptions);
  }
  GetComponentSpareListByDTO(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getComponentSpareByDTO?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&spareId=${formData.spareId}`, httpOptions);
  }
  //Get PMS by id
  GetSpareById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getSpareById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  // archive PMS data
  ArchiveSpare(pmsgroup: any[]): Observable<any> {
    return this.httpClient.post<any>(`${this.linkurl}archiveSpare/`, pmsgroup, httpOptions);
  }
  UnArchiveSpare(pmsgroup: any[]): Observable<any> {
    return this.httpClient.post<any>(`${this.linkurl}UnArchiveSpare/`, pmsgroup, httpOptions);
  }
  //Add New PMS
  AddSpareMaster(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addSpareMaster', formData)
      .pipe(catchError(this.handleError));
  }

  //Get PMS Group data
  GetLinkedJobs(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getLinkedJobs?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&spareId=${formData.spareId}`, httpOptions);
  }
  GetLinkedJobsByDTO(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getLinkedJobsByDTO?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&spareId=${formData.spareId}`, httpOptions);
  }


  //#endregion




  //#region Spare Parts Master
  //Get PMS Group data
  GetComponentSpares(status, componentId): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}componentSpares/${status}/${componentId}`, httpOptions);
  }
  GetComponentSparess(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}componentSparess?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&ComponentId=${formData.componentId}&Excel=${formData.excel}`, httpOptions);
  }
  GetComponentSparessByDTO(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}componentSparessByDTO?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&ComponentId=${formData.componentId}&Excel=${formData.excel}`, httpOptions);
  }
  //Get PMS by id
  GetComponentSpareById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getComponentSpareById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  // archive PMS data
  ArchiveComponentSpare(pmsgroup: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveComponentSpare/`, pmsgroup, httpOptions);
  }
  UnArchiveComponentSpare(pmsgroup: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}unArchiveComponentSpare/`, pmsgroup, httpOptions);
  }
  //Add New PMS
  AddComponentSpare(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addComponentSpare', formData)
      .pipe(catchError(this.handleError));
  }
  //#endregion



  //#region Spare Parts Master
  //Get PMS Group data
  GetComponentLink(status, componentId): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}componentLinks/${status}/${componentId}`, httpOptions);
  }
  GetComponentLinks(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}componentLinkss?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&ComponentId=${formData.componentId}&Excel=${formData.excel}`, httpOptions);
  }
  GetComponentLinksByDTO(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}componentLinkssByDTO?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&ComponentId=${formData.componentId}&Excel=${formData.excel}`, httpOptions);
  }
  //Get PMS by id
  GetComponentLinkById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getComponentLinkById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  // archive PMS data
  ArchiveComponentLink(pmsgroup: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveComponentLink/`, pmsgroup, httpOptions);
  }
  UnArchiveComponentLink(pmsgroup: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnArchiveComponentLink/`, pmsgroup, httpOptions);
  }
  //Add New PMS
  AddComponentLink(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addComponentLink', formData)
      .pipe(catchError(this.handleError));
  }
  //#endregion


  //#region Component-Maintenance Liniking

  //Get PMS by id
  GetJobList(): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'jobList', httpOptions)
      .pipe(catchError(this.handleError));
  }
  GetJobLists(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}jobLists?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}`, httpOptions);
  }
  GetComponentJobLink(status, componentId): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}componentJobLinks/${status}/${componentId}`, httpOptions);
  }

  GetComponentJobLinks(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}componentJobLinkss?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&ComponentId=${formData.componentId}&Excel=${formData.excel}`, httpOptions);
  }
  GetComponentJobLinksByDTO(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}componentJobLinkssByDTO?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&ComponentId=${formData.componentId}&Excel=${formData.excel}`, httpOptions);
  }
  getmcomponentlinks(status, maintenanceid): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getmcomponentlinks/${status}/${maintenanceid}`, httpOptions);
  }
  getmcomponentlinkss(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getmcomponentlinkss?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&MaintenanceId=${formData.maintenanceId}`, httpOptions);
  }
  //Get PMS by id
  GetComponentJobLinkById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getComponentJobLinkById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  // archive PMS data
  ArchiveComponentJobLink(pmsgroup: any): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveComponentJobLink/`, pmsgroup, httpOptions);
  }
  UnArchiveComponentJobLink(pmsgroup: any): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnArchiveComponentJobLink/`, pmsgroup, httpOptions);
  }
  //Add New PMS
  AddComponentJobLink(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addComponentJobLink', formData)
      .pipe(catchError(this.handleError));
  }
  //#endregion


  //#region Store Master
  //Get data
  GetStores(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}filterStore?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
  }
  StorelistSearch(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}StorelistSearch?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&GroupId=${formData.groupId}&InventoryTypeId=${formData.inventoryTypeId}&PriorityId=${formData.priorityId}&CategoryId=${formData.categoryId}&Hazardous=${formData.hazardous}&FilterType=${formData.filterType}&Excel=${formData.excel}`, httpOptions);
  }
  ExcelStores(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}excelStore?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}`, httpOptions);
  }

  //Get PMS by id
  GetStoreById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getStoreById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  // archive PMS data
  ArchiveStore(pmsgroup: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveStore/`, pmsgroup, httpOptions);
  }
  UnArchiveStore(pmsgroup: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnArchiveStore/`, pmsgroup, httpOptions);
  }
  //Add New PMS
  AddStoreMaster(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addStoreMaster', formData)
      .pipe(catchError(this.handleError));
  }
  //#endregion




  //#region  ClassificationSurvey


  getClassificationSurvey(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}classificationSurvey?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
  }

  getClassificationSurveys(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}ClassificationSurveys/${status}`, httpOptions);
  }
  deleteClassificationSurvey(user: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}deleteClassificationSurvey/`, user, httpOptions);
  }
  UnDeleteClassificationSurvey(user: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnDeleteClassificationSurvey/`, user, httpOptions);
  }
  addClassificationSurvey(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addClassificationSurvey', formData, httpOptions)
      .pipe(catchError(this.handleError));
  }



  //#region MaintennanceCause
  // Category Type Master
  addMaintenanceCause(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addMaintenanceCauses', formData, httpOptions)
      .pipe(catchError(this.handleError));
  }
  getMaintenanceCausesPaginate(page, size, status): Observable<response> {
    return this.httpClient.get<response>(`${this.linkurl}maintenanceCausesPaginate?PageNumber=${page}&PageSize=${size}&Status=${status}`, httpOptions)
      .pipe(catchError(this.handleError));
  }
  filterGetMaintenanceCause(page, size, status, keyword): Observable<response> {
    return this.httpClient.get<response>(`${this.linkurl}filterGetMaintenanceCause?PageNumber=${page}&PageSize=${size}
  &Status=${status}&keyword=${keyword}`, httpOptions)
      .pipe(catchError(this.handleError));
  }

  archiveMaintenanceCause(categoryName: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}archiveMaintenanceCause/`, categoryName, httpOptions);
  }
  UnArchiveMaintenanceCause(categoryName: any[]): Observable<string> {
    return this.httpClient.post<string>(`${this.linkurl}UnArchiveMaintenanceCause/`, categoryName, httpOptions);
  }
  getCauses(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}causes/${status}`, httpOptions)
      .pipe(catchError(this.handleError));;
  }
   getType(status): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getType/${status}`, httpOptions)
      .pipe(catchError(this.handleError));;
  }


  Filtercauses(formData): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}Filtercauses?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&Status=${formData.status}&KeyWord=${formData.keyword}&Excel=${formData.excel}`, httpOptions);
  }



  getMaintenanceCausesById(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getMaintenanceCausesById/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }


  CategoryExportReport(formData): Observable<any> {
    return this.httpClient.get<response>(`${this.linkurl}categoryExportReport?PageNumber=${formData.pageNumber}&PageSize=${formData.pageSize}&PageSize=${formData.categoryId}&Status=${formData.status}&Keyword=${formData.keyword}`, httpOptions)
      .pipe(catchError(this.handleError));
  }
  //#endregion



  getClassificationSurveybyid(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getClassificationSurveybyid/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  //handel error
  private handleError(error: HttpErrorResponse) {
    if (error.error instanceof ErrorEvent) {
      console.error('An error occurred:', error.error.message);
    } else {
      console.error(
        `Backend returned code ${error.status}, ` +
        `body was: ${error.error}`);
    }
    return throwError("Some thing went wrong.Please check with administrator.");
  }


  //#region File Explorer Configuration

  addfileGroup(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addFolder', formData)
      .pipe(catchError(this.handleError));
  }

  getparentFolder(): Observable<any> {

    return this.httpClient.get<any[]>(`${this.linkurl}parentFolders/`, httpOptions);
  }

  //#region Location Group Tree
  getFolderTree(): Observable<FolderTree[]> {
    return this.httpClient.get<FolderTree[]>(`${this.linkurl}folderTree/`, httpOptions);
  }


  GetFolderFiles(FolderId): Observable<any> {
    return this.httpClient.get<any>(`${this.linkurl}getFolderFiles/${FolderId}`);
  }

  AddFolderFile(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addFolderFile', formData)
      .pipe(catchError(this.handleError));
  }

  RemoveFileLink(FolderFileId): Observable<any> {
    return this.httpClient.delete<any[]>(`${this.linkurl}removeFileLink/${FolderFileId}`, httpOptions);
  }
  RemoveFolder(FolderId): Observable<any> {
    return this.httpClient.delete<any[]>(`${this.linkurl}removeFolder/${FolderId}`, httpOptions);
  }

  AttachmentLink(): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}attachmentLink`, httpOptions);
  }
  // file confiq
  addFileConfigure(formData): Observable<any> {
    return this.httpClient.post<any>(this.linkurl + 'addFileConfigure', formData)
      .pipe(catchError(this.handleError));
  }


  getFile(ConfigureId): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getFile/${ConfigureId}`, httpOptions)
      .pipe(catchError(this.handleError));
  }

  getFileConfigureById(ConfigureId): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'getFileConfigure/' + ConfigureId, httpOptions)
      .pipe(catchError(this.handleError));
  }


  linkedItems(aTypeId): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'linkedItems/' + aTypeId, httpOptions)
      .pipe(catchError(this.handleError));
  }


  GetFileConfigure(FolderFileId): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}GetFileConfigures/${FolderFileId}`, httpOptions);
  }

  //#endregion

  //#region  Attachment Linking

  getattachmentLinging(status, pagename, mid): Observable<any> {
    return this.httpClient.get<any[]>(`${this.linkurl}getAttachmentLinking/${status}/${pagename}/${mid}`, httpOptions);
  }



  archiveattachmentLinking(attachmentLinkings: any): Observable<string> {
    return this.httpClient.post<any>(`${this.linkurl}archiveattachmentLinking/${attachmentLinkings}`, httpOptions);
  }

  UnArchiveattachmentLinking(attachmentLinkings: any): Observable<string> {
    return this.httpClient.post<any>(`${this.linkurl}UnArchiveattachmentLinking/${attachmentLinkings}`, httpOptions);
  }
  // archiveattachmentLinking(formData): Observable<any> {
  //   return this.httpClient.post(this.linkurl + 'archiveattachmentLinking', formData).pipe(catchError(this.handleError));
  // }

  // archiveattachments(attachments: any[]): Observable < string > {   
  //   return this.httpClient.post<string> (`${this.linkurl}archiveattachment/`, attachments, httpOptions);  
  // } 



  //#endregion
  loadComponentautodata(query: string) {
    return this.httpClient.get<any[]>(`${this.linkurl}searchShipComponents/${query}`, httpOptions);
  }
  GetStoreByShipId(id): Observable<any> {
    return this.httpClient.get<any>(this.linkurl + 'StoreLinkedGroups/' + id, httpOptions)
      .pipe(catchError(this.handleError));
  }
  loadGroupsautodata(query: string) {
    return this.httpClient.get<any[]>(`${this.linkurl}searchGroups/${query}`, httpOptions);
  }
  loadParentGroupsautodata(query: string, pkey) {
    return this.httpClient.get<any[]>(`${this.linkurl}searchParentGroups/${query}/${pkey}`, httpOptions);
  }

}
