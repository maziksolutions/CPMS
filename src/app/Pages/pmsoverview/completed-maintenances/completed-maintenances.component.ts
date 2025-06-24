import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { RightsModel } from '../../Models/page-rights';
import { Router } from '@angular/router';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { AuthStatusService } from 'src/app/services/guards/auth-status.service';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { environment } from 'src/environments/environment';
import { Keys } from '../../Shared/localKeys';
import { moduleEnum, pmsOverviewEnum } from '../../Shared/rights-enum';
import * as moment from 'moment';
import { PMSHierarchyService } from 'src/app/services/pmshierarchy.service';
import { PmsgroupService } from 'src/app/services/pmsgroup.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
declare let Swal,$: any;
@Component({
  selector: 'app-completed-maintenances',
  templateUrl: './completed-maintenances.component.html',
  styleUrls: ['./completed-maintenances.component.css']
})
export class CompletedMaintenancesComponent implements OnInit{
  WorkOrderId:any;searchForm: FormGroup;page: number = 1;VesselId:any;vessels:any; flag;
  attachmentdataSource:any[];PageTotal: any;
  dataSource:any[];workOrderDetails: any;  workSparesdataSource:any[];
  targetLoc: string;jsaData: any;
  rights:RightsModel;JSAData: any;
  myFleet: any;
  fullVesselList: any;
  FleetId: any;
  fleetVessel: any;
  vesselName: string; pageNumber: number = 0;
  rows: number = 20;
  //#region  Side Search
  MaintenanceSearchForm: FormGroup;
  pageSize = 20;FilterToggle: string = '8';componentData: any;
dropdownComponentSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
selectComponent: string[] = [];
responsibilities:any;
 dropdownResponsibiltySetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
 selectResponsibility: string[] = [];jobTypes:any[];jobGroups:any[];priorities: any;
ComponentCritical: boolean = false;MaintenanceCritical: boolean = false;OverDue: boolean = false;Due: boolean = false; 
ShowDate: boolean = false; InNext: boolean = false;isSideSearch: boolean;rowsSearch: number = 20;currentPage = 0; 
SearchPagination: string;SimplePagination: string;PageTotalSearch: number = 0;
//#endregion

  constructor(private shipmasterService: ShipmasterService,private exportExcelService: ExportExcelService,private fb: FormBuilder,private router: Router,private swal: SwalToastService,private pmsGroupService: PmsgroupService,
    private vesselManagementService:VesselManagementService,private authStatusService: AuthStatusService,private userManagementService: UserManagementService,private hierarchyService: PMSHierarchyService,private unitmasterService: UnitmasterService,private typemasterService: TypemasterService,) { }
    ngOnInit(): void {
      $('#maintenanceForecast').removeClass('active');
      const userSession = localStorage.getItem(Keys.token);
      if (userSession == null || userSession == '' || userSession == undefined)
      {
        this.swal.infoPopUp("Your session has expired. please log in again to continue")
        this.router.navigateByUrl('/login');
      }
  
      this.targetLoc=environment.location;     
      this.searchForm = this.fb.group({
        pageNumber: [''],
        pageSize: [this.rows],
        status: ['0'],
        keyword: [''],
        vesselId:['0'],
        fromDate:[''],
        toDate:[''],
        fleetId:[''],
        excel:['']
  
      });
      this.MaintenanceSearchForm= this.fb.group({
      vessel: [''],
      fleetId: [''],
      componentIds: [''],
      responsibility: [''],
      group: [''],
      jobTypeId: [''],
      jobGroupId: [''],
      frequencyType: [''],
      priorityId: [''],
      componentCritical: [''],
      maintenanceCritical: [''],
      filterType: [''],
      pageNumber: [''],
      pageSize: [this.pageSize],
      responsibilityIds: [''],
      components: [''],
      dateType: [''],
      dateTypeInput: ['0'],
      fromDate: [''],
      toDate: [''],
      });

       this.dropdownComponentSetting = {
      singleSelection: false,
      idField: 'componentId',
      textField: 'componentName',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
      allowSearchFilter: true
    };

 this.dropdownResponsibiltySetting = {
      singleSelection: false,
      idField: 'userPositionId',
      textField: 'positionName',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
      allowSearchFilter: true
    };
      this.loadRights(); 
      //this.loadFleetVessels();
      if (environment.location=='Vessel') {
        this.VesselId = environment.vesselId;
        this.vesselName=environment.vesselname; 
        this.searchForm.controls.vesselId.setValue(environment.vesselId);
        this.loadData(0);
      }
      else
      {
        if (localStorage.getItem('searchVessel')) {
          this.searchForm.controls.vesselId.patchValue(JSON.parse(localStorage.getItem('searchVessel') as string));
          this.VesselId = localStorage.getItem('searchVessel');
          this.loadData(0);
        }else {
          this.VesselId =null;
        }
        if(localStorage.getItem('searchFleet')){
          this.searchForm.controls.fleetId.patchValue(JSON.parse(localStorage.getItem('searchFleet') as string));
          this.FleetId = localStorage.getItem('searchFleet');
          this.loadData(0);
        }
        else{
          this.FleetId = null;
        }

      //this.loadUserFleetData();
      }
      //this.loadVessels();  
     // this.loadData(0);
      
      this.searchForm.controls.fleetId.setValue('0');
      this.searchForm.controls.vesselId.setValue('0');
       
    }
    get sfm() { return this.searchForm.controls };
     get ssfm() { return this.MaintenanceSearchForm.controls };
  
    ngAfterViewInit() {
      if (this.targetLoc == 'Vessel') {
        this.VesselId = environment.vesselId;
        this.searchForm.controls.vesselId.setValue(environment.vesselId);
        this.searchForm.controls.vesselId.disable();
        this.loadData(0);
      }
      else {
          this.loadData(0);
      }
    }

    loadattachment(id) {    
      this.shipmasterService.getmattachment(0, 'Work Order', id)
        .subscribe(response => {
          this.flag = status;
          this.attachmentdataSource = response.data;
        });
    }

    loadRights(){
      this.userManagementService.checkAccessRight(moduleEnum.PMS,pmsOverviewEnum.completedMaintenances).subscribe((response)=>{
  if(response.status){
  this.rights=response.data;
  }else{
    this.rights=new RightsModel(); 
    this.rights.addRight=this.rights.ammendRight=this.rights.deleteRight=this.rights.importRight=this.rights.viewRight=false;
  }
  if(!this.rights.viewRight){
    alert('you have no view right')
    this.router.navigate(['welcome']);
  }
      },(error)=>{
  console.log(error);
      })
    } 
    openModal(id) {
      $("#openModal").modal('show');
      this.getWorkOrder(id);
this.getJsaDataByJoin(id);
$("#openModalJSA").modal('hide');
    }
    openJSA(workOrderId) {

      this.WorkOrderId = workOrderId;
  
      this.getJSAData();
      this.getJsaDataByJoin(workOrderId);
      $("#openModalJSA").modal('show');
    }
    CloseJSA() {
      $("#openModalJSA").modal('hide');
    }
    getJSAData() {
      this.hierarchyService.getJSAs(0)
        .subscribe(response => {
          this.jsaData = response.data;
        })
    }
    getJsaDataByJoin(workOrderId) {
      this.shipmasterService.getJSADataJoin(0, workOrderId)
        .subscribe((response) => {
          if (response.status) {
            this.JSAData = response.data;
          } else {
            this.JSAData = [];
          }
        },
          (error) => {
            console.log(error);
          })
    }

    CloseopenModal(){
      $("#openModal").modal('hide');
    }
    getWorkOrder(id) {
      this.shipmasterService.getWorkOrder(id)
        .subscribe((response) => {
          if (response.status) {
            this.workOrderDetails=response.data;
          }
          else
          {
            this.workOrderDetails=[];
          }
        });
        this.LoadWorkOrderSpares(id);
        this.loadattachment(id);
        }
  
    loadData(status: number) {
      this.sfm.pageNumber.setValue(this.pageNumber);
      this.sfm.pageSize.setValue(this.rows);
      this.VesselId = localStorage.getItem('searchVessel');
      this.sfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
      this.sfm.fleetId.setValue((this.FleetId == null || this.FleetId =='') ? 0 : this.FleetId);
      this.sfm.excel.setValue('False');
      this.shipmasterService.GetCompletedWorkOrderList(this.searchForm.getRawValue())
          .subscribe((response) => {
            this.flag = status;
            this.SearchPagination = 'No';
        this.SimplePagination = 'Yes';
          this.dataSource = response.data;
        this.PageTotal = response.total;
        });
        }
        onPageChange(event: any) {
          if (event == undefined) {
      
          }
          else {
          this.rows =  event.rows;
          this.pageNumber =  event.page;
          this.loadData(this.flag);
          }
      }
        filteredData() {
          this.VesselId = this.sfm.vesselId.value;
         this.page = 1; this.pageNumber = 0;
         this.loadData(0);
       }


      //  loadVessels() {
      //   this.vesselManagementService.getVessels(0)
      //     .subscribe((response) => {
      //       if (response.status) {
      //         this.vessels = response.data;
      //       } else {
      //         this.vessels = [];
      //       }
      //     },
      //       (error) => {
      //         console.log(error);
      //       })
      // }
      clearSearchInput(){
        this.sfm.keyword.setValue('');
        this.filteredData()
     }

     LoadWorkOrderSpares(id){
      this.shipmasterService.GetWorkOrderSpares(0,id)
      .subscribe(response => {
        this.workSparesdataSource = response.data;
      })
      }
      showAttachment(filePath) {
        if (filePath.indexOf(".") !== -1) {
          window.open(environment.url + filePath);
        }
        else {
          this.swal.info('No attachment found');
        }
        $('.tooltip').remove();
      }
//#region Excel
generateExcel() {
  this.sfm.pageNumber.setValue(this.pageNumber);
  this.sfm.pageSize.setValue(this.rows);
  this.sfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
  this.sfm.excel.setValue('True');
  this.shipmasterService.GetCompletedWorkOrderList(this.searchForm.getRawValue())
  .subscribe(response => {
    if (response.data.length == 0)
      this.swal.info('No data to Export');
    else
    this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));
  });
}

exportAsXLSX(data: any[]): void {

  data = data.map(item => ({

    VesselName: item.vesselName, WorkOrderNo: item.workOrderNo, Maintenance: item.jobName, Component: item.shipComponentName,
    PlannedDate: item.plannedDate=moment(new Date(item.plannedDate)).format("DD-MMM-YYYY"), Responisbility: item.positionName, CompletionDate: item.completionDate=moment(new Date(item.completionDate)).format("DD-MMM-YYYY"), MaintenanceType: item.nonRoutine!=true?'Routine':'Non-Routine',
  }))



  data.forEach((item) => {


    
    // item.completionDate=moment(new Date(item.completionDate)).format("DD-MMM-YYYY");

    delete item.workOrderId,delete item.jobForecastId,delete item.shipMaintenanceId,delete item.jobType,delete item.jsa,
    delete item.shipComponentJobLinkId,delete item.shipComponentId,delete item.shipComponentCode,delete item.responisbilityId,
    delete item.vesselId,delete item.vesselName,delete item.targetDate,delete item.timeTaken,delete item.componentConditionId,delete item.componentCondition,
    delete item.lastCounterValue,delete item.currentCounterValue,delete item.nonRoutine,delete item.jsaFilled,delete item.raRequired,
    delete item.MaintenanceCause, delete item.MaintenanceCauseName, delete item.overDueRemarks, delete item.workOrderStatus
    delete item.cancellationDate,delete item.cancellationReasonId,delete item.cancellationRemarks,delete item.shipRecordId,delete item.responsibilityId,
    delete item.maintenanceCause,delete item.maintenanceCausename,delete item.completionRemarks,
    
      delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
  })
  this.exportExcelService.exportAsExcelFile(data, 'Completed Maintenance', 'Completed Maintenance');
}
//#endregion


//#region  Side Search

loadComponents() {
    this.pmsGroupService.GetComponent(0)
      .subscribe((response) => {
        if (response.status) {
          this.componentData = response.data;
        } else {
          this.componentData = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

   loadResponsibility() {
    this.userManagementService.getUserPostions(0)
      .subscribe((response) => {
        if (response.status) {
          this.responsibilities = response.data.filter(x => x.siteRole == 'Vessel');
        } else {
          this.responsibilities = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

loadJobType() {
    this.unitmasterService.getJobTypes(0)
      .subscribe((response) => {
        if (response.status) {
          this.jobTypes = response.data;
        } else {
          this.jobTypes = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

loadJobGroup() {
    this.unitmasterService.getJobGroups(0)
      .subscribe((response) => {
        if (response.status) {
          this.jobGroups = response.data;
        } else {
          this.jobGroups = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
loadPriority() {
    this.typemasterService.getPriorityList(0)
      .subscribe((response) => {
        if (response.status) {
          this.priorities = response.data.filter(x => x.priorityType == 'Component');
        } else {
          this.priorities = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

loadSearchData(){
  this.loadPriority();
  this.loadJobGroup();
  this.loadJobType();
  this.loadResponsibility();
  this.loadComponents();
}

OnSubmitSearch() {
this.isSideSearch = true;
    if (this.ssfm.dateType.value == undefined || this.ssfm.dateType.value == false) {
      this.ssfm.dateType.setValue(0);
    }
    if (this.OverDue == true && this.InNext == false && this.ShowDate == false) {
      this.ssfm.dateType.setValue('OverDue');
    }
    if (this.Due == true && this.OverDue == true) {
      this.ssfm.dateType.setValue('OverDue');
    }
    if (this.Due == true && this.OverDue == false) {
      this.ssfm.dateType.setValue('DueJobs');
    }
    else if (this.OverDue == true && this.InNext == true) {
      this.ssfm.dateType.setValue('OverMonth');
      this.ssfm.dateTypeInput.setValue(this.ssfm.dateTypeInput.value);
    }
    else if (this.OverDue == true && this.ShowDate == true) {
      this.ssfm.dateType.setValue('OverDate');
      this.ssfm.dateTypeInput.setValue(0);
    }
    else if (this.OverDue == false) {
      if (this.ShowDate == true) {
        this.ssfm.dateType.setValue('Date');
        this.ssfm.dateTypeInput.setValue(0);
      }

      else if (this.InNext == true) {
        {
          this.ssfm.dateType.setValue('Month');
          this.ssfm.dateTypeInput.setValue(this.ssfm.dateTypeInput.value);
        }
      }
    }
    if (environment.location == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.ssfm.vessel.setValue(environment.vesselId);
    }
    if (localStorage.getItem('searchVessel')) {
      this.ssfm.vessel.setValue(localStorage.getItem('searchVessel') as string);
      this.VesselId = localStorage.getItem('searchVessel');
    }
    if (localStorage.getItem('searchFleet')) {
      this.ssfm.fleetId.setValue(localStorage.getItem('searchFleet'));
      this.FleetId = localStorage.getItem('searchFleet');
    }

    this.ssfm.vessel.setValue(this.VesselId == null ? 0 : this.VesselId);
    this.ssfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
    
    this.ssfm.pageNumber.setValue(this.currentPage);
    this.ssfm.pageSize.setValue(this.rowsSearch);

    this.ssfm.componentIds.setValue(this.selectComponent.join(','));
    this.ssfm.responsibility.setValue(this.selectResponsibility.join(','));
this.shipmasterService.CompletedJobsSearch(this.MaintenanceSearchForm.value)
      .subscribe((response) => {
        this.SearchPagination = 'Yes';
        this.SimplePagination = 'No';
        this.dataSource = response.data;
        this.PageTotalSearch = response.total;
      })

}

 onPageChangeSearch(event: any) {
          if (event == undefined) {
      
          }
          else {
          this.rowsSearch =  event.rows;
          this.currentPage =  event.page;
          this.OnSubmitSearch();
          }
      }


  ResetSearch() {
this.FilterToggle = '8';
    this.ShowDate = false;
    // this.ShowDropDown = false;
    this.InNext = false;
    this.Due = false;
    this.OverDue = false;
    this.SearchPagination == 'Yes'
    this.PageTotalSearch = 0;
    $("#DueJobs").attr("checked", false);
    $("#OverDues").attr("checked", false);
    this.ssfm.filterType.setValue(8);
    this.selectComponent = [];
    this.ssfm.jobTypeId.setValue('');
    this.ssfm.dateTypeInput.setValue(0);
    this.ssfm.jobGroupId.setValue('');
    // this.swofm.jobStatus.setValue('');
    this.ssfm.dateType.setValue(0);
    this.ssfm.frequencyType.setValue('');
    this.ssfm.fromDate.setValue('');
    this.ssfm.toDate.setValue('');
    this.ssfm.responsibilityIds.setValue([]);
    this.ssfm.components.setValue([]);
    this.ssfm.priorityId.setValue('');
    this.ComponentCritical = false;
    this.MaintenanceCritical = false;
    this.ssfm.componentCritical.setValue(false);
    this.ssfm.maintenanceCritical.setValue(false);
    this.loadData(0);
  }

 onComponentSelect(event: any) {
    let isSelect = event.componentId;
    if (isSelect) {
      this.selectComponent.push(event.componentId);
    }
  }

onComponentSelectAll(event: any) {
    if (event)
      this.selectComponent = event.map((x: { componentId: any; }) => x.componentId);
  }

 onComponentDeSelect(event: any) {
    let rindex = this.selectComponent.findIndex(componentId => componentId == event.componentId);
    if (rindex != -1) {
      this.selectComponent.splice(rindex, 1)
    }
  }

onComponentDeSelectAll(event: any) {
    this.selectComponent.length = 0;
    // this.selectedCountries.splice(0, this.selectedCountries.length);
  }


onResponsibilySelect(event: any) {
    let isSelect = event.userPositionId;
    if (isSelect) {
      this.selectResponsibility.push(event.userPositionId);
    }
  }
onResponsibilySelectAll(event: any) {
    if (event)
      this.selectResponsibility = event.map((x: { userPositionId: any; }) => x.userPositionId);
  }

onResponsibilyDeSelect(event: any) {
    let rindex = this.selectResponsibility.findIndex(userPositionId => userPositionId == event.userPositionId);
    if (rindex != -1) {
      this.selectResponsibility.splice(rindex, 1)
    }
  }
onResponsibilyDeSelectAll(event: any) {
    this.selectResponsibility.length = 0;
    // this.selectedCountries.splice(0, this.selectedCountries.length);
  }


 RemoveDateInput() {
    if ($('#OverDues').is(':checked')) {
      this.OverDue = true;
    }
    else {
      this.OverDue = false;
    }

  }

 ShowDropdown() {
    if ($('#DueJobs').is(':checked')) {
      this.Due = true;
      this.ssfm.dateType.setValue('DueJobs');
    }
    else {
      this.Due = false;
    }
    this.ShowDate = false;
    this.InNext = false;
  }

ShowDateInput() {
    if ($('#DateRange').is(':checked')) {
      this.ShowDate = true;
      this.ssfm.dateTypeInput.setValue(0);
    }
    else {
      this.ShowDate = false;
    }
    this.InNext = false;
    this.InNext = false;
    $("#InNext").attr("checked", false);
  }

 ShowInput() {
    if ($('#InNext').is(':checked')) {
      this.InNext = true;
    }
    else {
      this.InNext = false;
    }
    this.ShowDate = false;
    $("#DateRange").attr("checked", false);
  }
//#endregion

}
