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
  targetLoc: string;
  rights:RightsModel;
  myFleet: any;
  fullVesselList: any;
  FleetId: any;
  fleetVessel: any;
  vesselName: string; pageNumber: number = 0;
  rows: number = 20;
  constructor(private shipmasterService: ShipmasterService,private exportExcelService: ExportExcelService,private fb: FormBuilder,private router: Router,private swal: SwalToastService,
    private vesselManagementService:VesselManagementService,private authStatusService: AuthStatusService,private userManagementService: UserManagementService) { }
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
    // loadUserFleetData() {
    //   this.userManagementService.loadUserFleet(0, this.authStatusService.userId())
    //     .subscribe(response => {
    //       this.myFleet= response.data;     
    //       if(response.data.filter(x=>x.fleetName=='Default Vessels').length>0)    
    //       {     
    //       var defaultFleetId=response.data.filter(x=>x.fleetName=='Default Vessels')[0]['userFleetId']; 
    //       this.filteredVessels(defaultFleetId);   
    //       }           
    //     });
    // }
    // loadFleetVessels() {
    //   this.vesselManagementService.getVessels(0)
    //     .subscribe((response) => {
    //       if (response.status) {
    //         this.fleetVessel = response.data;
    //         this.fullVesselList = response.data;
    //       } else {
    //         this.fleetVessel =[];
    //         this.fullVesselList =[];
    //       }
    //     },
    //       (error) => {
    //         console.log(error);
    //       })
    // }
    // filteredVessels(id)
    // {
    //   this.sfm.fleetId.setValue(id);
    //   this.VesselId = null;
    //   var vesselList = this.myFleet.filter(x => x.userFleetId == id)[0]["vessels"];
    //   if (vesselList != null || vesselList != undefined) {
    //     this.fleetVessel = this.fullVesselList.filter(x => vesselList.split(",").includes(x.vesselId.toString()));
    //     this.searchForm.controls.vesselId.setValue('');
    //   }
      
    //   this.FleetId=id;
    //   this.page = 1; this.pageNumber = 0;
    //  this.loadData(0);
    //  //this.pageChanged(this.pageEvent);
    // }
  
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


}
