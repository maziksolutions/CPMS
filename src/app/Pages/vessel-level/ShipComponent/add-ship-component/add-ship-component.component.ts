import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { moduleEnum, VesselLevelNavEnum } from 'src/app/Pages/Shared/rights-enum';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { MachineryService } from 'src/app/services/machinery.service';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselLevelService } from 'src/app/services/vessel-level.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import * as moment from 'moment';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { LibraryService } from 'src/app/services/library.service';
import { PageChangeEvent } from 'src/app/Pages/common/pagination/table-paginator/table-paginator.component';
import { finalize } from 'rxjs/operators';

declare let Swal, $: any;
@Component({
  selector: 'app-add-ship-component',
  templateUrl: './add-ship-component.component.html',
  styleUrls: ['./add-ship-component.component.css']
})
export class AddShipComponentComponent implements OnInit {
  firstJob = 0;
  firstSpare = 0;
  firstComp = 0;
  compRows = 200;
  compPageNumber = 0;

ShipComponentId:any;VesselId:any;shipComponentForm: FormGroup;
isMultiSelectDisable: boolean;shipComponentName:string;VesselName:string;
selected: any[];counterComponents:any[];workingPositions:any[];storagePositions:any[];RunningHourstoggle: boolean = false;
TotalPageComp: number = 0;

 selectionJob: any[];pageNumber: number = 0; MaintenanceSearchForm: FormGroup;rows: number = 200;
Maintenanceflag;  dataJobSource: any[]; PageTotal2: number=0;page: number = 1;rights: RightsModel;
JobEditForm: FormGroup;responsibilities:any[];startupAvg: any;errorMsg: string;
macComponentCode:string='';
SpareSearchForm: FormGroup;spareRows: number = 200;sparePageNumber: number = 0;selectionSpare: any[];makers:any[];
Spareflag;  dataSpareSource: any[]; PageTotalSpare: number=0;pageSpare: number = 1;SpareEditForm: FormGroup;
safetyProcedureData:any;operationalProcData:any;documentReferenceData:any;procedureReferenceData:any;
selectSafetyProc: string[] = [];selectedSafetyProc: string[] = [];
dropdownSafetyProcedureSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
dropdownOperationalProcedureSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
selectOperationalProc: string[] = [];selectedOperationalProc: string[] = [];selectDocumentReference: string[] = [];
dropdownDocumentReferenceSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };selectedDocumentReference: string[] = [];selectProcedureReference: string[] = [];
  selectedProcedureReference: string[] = [];originalJobData: any = {};
isFieldDisabled: { [key: string]: boolean } = {};
isFieldDisabledSpare: { [key: string]: boolean } = {};
componentSearchForm: FormGroup;dataSourceChild: any[];

  dropdownProcedureReferenceSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
constructor(private fb: FormBuilder, private route: ActivatedRoute, private router: Router, private http: HttpClient,
     private exportExcelService: ExportExcelService, private swal: SwalToastService,  private ngxUiLoaderService: NgxUiLoaderService,private vesselLevelService: VesselLevelService,private vesselManagementService: VesselManagementService,private shipmasterService: ShipmasterService ,private machineryService: MachineryService,private userManagementService: UserManagementService,private typeService: TypemasterService,private libraryService: LibraryService, ) { }

 ngOnDestroy() {
    $('#shipComponent').removeClass('active');
  }

ngOnInit(): void {
$('#shipComponent').addClass('active');

 this.ShipComponentId = atob(this.route.snapshot.paramMap.get('id')!);
    this.VesselId = atob(this.route.snapshot.paramMap.get('vesselId')!);

this.shipComponentForm = this.fb.group({
shipComponentId: [0],
macComponentId: [0, [Validators.required]],
shipComponentName: ['', [Validators.required]],
shipComponentCode: [''],
vesselId: [this.VesselId],
serialNo: [''],
installationDate: [''],
runningHours: [''],
counterUpdateDate: [''],
isSourceCounter: [''],
isChildCounter: [''],
sourceCounterId: [''],
isDataOverridden: [''],
setNo: [''],
storePositionId: [''],
workPositionId: [''],
machineryComponentSearchvalue: [''],
startupAverage: [''],
entriestoCalculateRunningAverage: [''],
isRunningHours: [''],
benchMarkAverage: [''],
longTimeNoEntry: [''],
maximumPerDayAverageHrs: [''],
maximumRHRCounterUpdate: [''],
            makerId: [''],
      modelNo: [''],
      capacity: [''],
      drawingNo: [''],
      partNo: [''],
      cmsId: [''],
      quantityOrSet: [0],
      accountCode: [''],
      unitBased: [''],
      isCritical: [''],
      isOwnerEssential: [''],
      isActive: [''],
      rotate: [''],
      spare: [''],
      tools: [''],
      instrument: [''],
      environmentlyCritical: [''],
      power: [''],
      poles: [''],
      rpm: [''],
      volts: [''],
      amPs: [''],
      hz: [''],
      firingOrder: [''],
      frameType: [''],
      specifications: [''],
      imoNo: [''],
});

 this.MaintenanceSearchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      shipComponentId: [this.ShipComponentId]
    });

 this.SpareSearchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.spareRows],
      status: ['0'],
      keyword: [''],
      shipComponentId: [this.ShipComponentId]
    });

    
this.JobEditForm = this.fb.group({
      shipComponentJobLinkId: [0],
      vesselId: [this.VesselId],
      shipComponentId: [this.ShipComponentId],
      componentJobLinkId: [''],
      frequency: [''],
      frequencyType: [''],
      alternateFrequency: [''],
      alternateFrequencyType: [''],
      responsibilityId: [''],
      lastDoneDate: [''],
      nextScheduleDate: [''],
      estScheduleDate: [''],
      lastCounterValue: [''],
      remainingHours: [''],
      jobName: [''],
      jobCode: [''],
      cmsId: [''],
      windowStart: ['0'],
      windowEnd: ['0'],
      includeWindowAfter: [''],
      isCritical: [''],
      initialFrequency: [''],
      safetyProcedureIds:[''],
      operationalProcedureIds:[''],
      scheduleReferenceIds:[''],
      procedureReferenceIds:[''],
      overriddenColumns: ['']
});

this.SpareEditForm = this.fb.group({
shipComponentSpareId: [0],
shipComponentId: [this.ShipComponentId],
componentSpareId: [''],
vesselId: [this.VesselId],
inventoryName: [''],
drawingNo: [''],
partNo: [''],
modelNo: [''],
partPositionNumber: [''],
quantityOrder: [''],
rob: [''],
makerId: [''],
spareName: ['']

});

this.componentSearchForm = this.fb.group({
      pageNumber: [''],
      // pageSize: [this.rows],
      pageSize: [this.compRows],
      status: ['0'],
      keyword: [''],
      excel: [''],
      shipComponentId: [this.ShipComponentId]
    });

this.dropdownSafetyProcedureSetting = {
      singleSelection: false,
      idField: 'procedureId',
      textField: 'procedure',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
      allowSearchFilter: true
    };

 this.dropdownOperationalProcedureSetting = {
      singleSelection: false,
      idField: 'procedureId',
      textField: 'procedure',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
      allowSearchFilter: true
    };

this.dropdownDocumentReferenceSetting = {
      singleSelection: false,
      idField: 'referenceId',
      textField: 'reference',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
      allowSearchFilter: true
    };

this.dropdownProcedureReferenceSetting = {
      singleSelection: false,
      idField: 'referenceId',
      textField: 'reference',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
      allowSearchFilter: true
    };

this.loadMaker();
this.getVesselDetails();
this.loadPositions();
this.loadStoragePositions();
this.loadCounterComponents();
this.loadSafetyProcedure();
this.loadOperationalProcedure();
this.loadScheduleReference();
this.loadProcedureReference();
this.loadRights();

 if (parseInt(this.ShipComponentId) > 0) {
      this.UpdateComponentData(this.ShipComponentId);
    } else
      this.editComponent();

}

get fm() { return this.shipComponentForm.controls };
 get msfm() { return this.MaintenanceSearchForm.controls };
get jfm() { return this.JobEditForm.controls };
 get ssfm() { return this.SpareSearchForm.controls };
get sfm() { return this.SpareEditForm.controls };
 get csfm() { return this.componentSearchForm.controls };
loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, VesselLevelNavEnum.ShipComponent).subscribe((response) => {
      if (response.status) {
        this.rights = response.data;
      } else {
        this.rights = new RightsModel();
        this.rights.addRight = this.rights.ammendRight = this.rights.deleteRight = this.rights.importRight = this.rights.viewRight = false;
      }
      if (!this.rights.viewRight) {
        alert('you have no view right')
        this.router.navigate(['welcome']);
      }
    }, (error) => {
      console.log(error);
    })
  }

tabSelect(tab) {
    if (tab == 'tab2') {
    // this.loadComponentJobLink(0);
    // this.loadResponsibility();
     this.pageNumber = 0;
    this.firstJob = 0;
    this.loadComponentJobLink(0);
    this.loadResponsibility();
    }
    if (tab == 'tab3') {
      // this.sparePageNumber = 0;            // add
      // this.firstSpare = 0;
      // this.loadComponentSpareLink(0);
      // this.loadMaker();
    this.sparePageNumber = 0;
    this.firstSpare = 0;
    this.loadComponentSpareLink(0);
    this.loadMaker();
    }
     if (tab == 'tab4') {
      // this.loadChildComponents();
      this.compPageNumber = 0;
    this.firstComp = 0;
    this.loadChildComponents();
     }
  }

  loadSafetyProcedure() {
    this.libraryService.getMaintenanceProcedures(0,'Safety')
      .subscribe((response) => {
        if (response.status) {
          this.safetyProcedureData = response.data;
        } else {
          this.safetyProcedureData = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  loadOperationalProcedure() {
    this.libraryService.getMaintenanceProcedures(0,'Operational')
      .subscribe((response) => {
        if (response.status) {
          this.operationalProcData = response.data;
        } else {
          this.operationalProcData = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  loadScheduleReference() {
    this.libraryService.getMaintenanceReferences(0,'Schedule')
      .subscribe((response) => {
        if (response.status) {
          this.documentReferenceData = response.data;
        } else {
          this.documentReferenceData = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  loadProcedureReference() {
    this.libraryService.getMaintenanceReferences(0,'Procedure')
      .subscribe((response) => {
        if (response.status) {
          this.procedureReferenceData = response.data;
        } else {
          this.procedureReferenceData = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

editComponent() {
    this.isMultiSelectDisable = false;
    $("#tab1 :input").attr("disabled", false);
    $("#btnSubmit").attr("dirty", false);
    $("#btnEdit").attr("disabled", false);

    $("#btnSubmit").show();
    $("#btnEdit").hide();
  }

cancelEditComponent() {
    this.isMultiSelectDisable = true;
    $("#tab1 :input").attr("disabled", true);
    $("#btnSubmit").attr("disabled", false);
    $("#btnEdit").attr("disabled", false);

    $("#btnEdit").show();
    $("#btnSubmit").hide();
  }

UpdateComponentData(id) {
    this.vesselLevelService.GetShipComponentById(id)
      .subscribe((response) => {
        if (response.status) {
          this.shipComponentForm.patchValue(response.data);
          this.cancelEditComponent();
          this.getMachineryComponentName(response.data.macComponentId);
           if(response.data.shipComponentCode){
            this.macComponentCode = response.data.shipComponentCode;
           }
//            else{
// this.getLibComponentCode(id);
//            }
          
          this.shipComponentForm.controls['machineryComponentSearchvalue'].disable();
          this.shipComponentName = this.shipComponentForm.controls.shipComponentName.value;
          if (response.data.componentId != null || response.data.componentId > 0) {
            this.shipComponentForm.controls.componentCode.setValue(response.data.componentMaster.componentCode);
          }
        }
      },
        (error) => {

        });
  }

getLibComponentCode(id){
  this.vesselLevelService.GetShipComponentById(id)
      .subscribe((response) => {
        if (response.status) {
          if(response.data.libComponentCode==undefined){
            this.macComponentCode = '';
          }
          this.macComponentCode = response.data.libComponentCode;

        }
      },
        (error) => {

        });
}

getMachineryComponentName(id){
  this.machineryService.GetComponentMachineryById(id)
          .subscribe((response) => {
            if (response.status) {
this.fm.machineryComponentSearchvalue.setValue(response.data.componentName);
            }
          },
            (error) => {
    
            });
}

onSubmit() {
    this.ngxUiLoaderService.start();
    const formData = new FormData();
    if (this.ShipComponentId > 0)
      this.shipComponentForm.controls.shipComponentId.setValue(this.ShipComponentId);
    formData.append('data', JSON.stringify(this.shipComponentForm.value));
    this.vesselLevelService.AddShipComponent(formData)
      .subscribe(data => {
        this.shipComponentName = this.fm.shipComponentName.value;
        if (data.message == "data added") {
          this.swal.success('Added successfully.');
          this.ngxUiLoaderService.stop();
          this.ShipComponentId = data.componentId;
          this.getLibComponentCode(data.componentId);
          this.cancelEditComponent();
        }

        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.ngxUiLoaderService.stop();
          this.ShipComponentId = data.componentId;
          this.cancelEditComponent();
        }
        else if (data.message == "duplicateCode") {
          this.swal.info('Component Code already exist. Please enter a unique Code for this vessel.');
          this.ngxUiLoaderService.stop();
        }
        else if (data.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
          this.ngxUiLoaderService.stop();
        }
        else if (data.message == "not found") {
          this.swal.info('Data exist not exist');
          this.ngxUiLoaderService.stop();
        }
        else {
          (error) => {
            this.ngxUiLoaderService.stop();
          }
        }
      });
  }

getVesselDetails() {
    this.vesselManagementService.getVesselById(atob(this.route.snapshot.paramMap.get('vesselId')!))
      .subscribe((response) => {
        if (response.status) {
          this.VesselName = response.data["vesselName"];
          (document.getElementById('abc') as HTMLElement).focus();
        } else {
          this.VesselName = "";
          (document.getElementById('abc') as HTMLElement).focus();
        }
      },
        (error) => {
          console.log(error);
        })
  }

getLink(Id) {
    return `${btoa(Id)}`;
  }

getMachineryComponents(job) {
    this.shipComponentForm.controls.macComponentId.setValue(job.macComponentId);
    this.macComponentCode = job.componentCode;
  }

search($event: any) {

    this.vesselLevelService.loadautoMachineryComponents($event.query).subscribe(
      (response) => {
        this.selected = response;
      }
    );
  }

loadCounterComponents() {
    this.vesselLevelService.getSourceCounter(this.VesselId)
      .subscribe((response) => {
        if (response.status) {
          this.counterComponents = response.data.filter(x=>x.isSourceCounter==true);
        } else {
          this.counterComponents = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

loadPositions() {
    this.shipmasterService.getworkingPositionByVessel(0, this.VesselId)
      .subscribe((response) => {
        if (response.status) {
          this.workingPositions = response.data;
        } else {
          this.workingPositions = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

loadStoragePositions() {
    this.shipmasterService.getStoragePositionByVessel(0, this.VesselId)
      .subscribe((response) => {
        if (response.status) {
          this.storagePositions = response.data;
        } else {
          this.storagePositions = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

//#region  Job Link

// loadComponentJobLink(status) {
//     this.selectionJob = [];
//     this.msfm.pageNumber.setValue(this.pageNumber);
//     this.msfm.pageSize.setValue(this.rows);
//     this.msfm.shipComponentId.setValue(this.ShipComponentId);
//     this.vesselLevelService.GetComponentJobLinks(this.MaintenanceSearchForm.value)
//       .subscribe((response) => {
//         this.Maintenanceflag = status;
//         this.dataJobSource = response.data;
//         this.PageTotal2 = response.total;
//       },
//         (error) => {
//           console.log(error);
//         })
//   }

loadComponentJobLink(status) {
  this.selectionJob = [];
  this.msfm.pageNumber.setValue(this.pageNumber);
  this.msfm.pageSize.setValue(this.rows);
  this.msfm.shipComponentId.setValue(this.ShipComponentId);
  this.ngxUiLoaderService.start('job');
  this.vesselLevelService.GetComponentJobLinks(this.MaintenanceSearchForm.value)
    .pipe(finalize(() => this.ngxUiLoaderService.stop('job')))
    .subscribe({
      next: (response) => {
        this.Maintenanceflag = status;
        this.dataJobSource = response.data;
        this.PageTotal2 = response.total;
      },
      error: (error) => {
        console.log(error);
        this.dataJobSource = [];
        this.PageTotal2 = 0;
      }
    });
}

// applyJobLinksFilter() {
//     this.page = 1; this.pageNumber = 0;
//     this.loadComponentJobLink(this.Maintenanceflag);
//   }

applyJobLinksFilter() {
  this.page = 1;
  this.pageNumber = 0;
  this.firstJob = 0;                       // add
  this.loadComponentJobLink(this.Maintenanceflag);
}

  clearSearchJobInput() {
    this.msfm.keyword.setValue('');
    this.applyJobLinksFilter();
  }

 DeleteJobLink() {
    var message = ""
    var title = "";

    // if (this.Maintenanceflag == 1) {
    //   message = "Un-archived successfully.";
    //   title = "you want to un-archive data."
    // }
    // else {
    message = "Archived successfully.";
    title = "you want to archive data."

    // }
    // const numSelected = this.dataJobSource.filter((val) => this.selectionJob?.includes(val));
    const numSelected = this.dataSpareSource.filter((val) => this.selectionSpare?.includes(val));
    if (numSelected.length > 0) {
      Swal.fire({
        title: 'Are you sure?',
        text: title,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes',
        cancelButtonText: 'No'
      }).then((result) => {
        if (result.value) {
          this.vesselLevelService.ArchiveComponentJobLink(numSelected).subscribe(result => {
            this.selectionJob = [];
            this.swal.success(message);
            this.loadComponentJobLink(this.Maintenanceflag);
          })
        }
      })
    } else {
      this.swal.info('Select at least one row');
    }
  }

  UnArchiveJobLinkData() {
    var message = ""
    var title = "";
    // if (this.flag == 1) {
    message = "Un-archived successfully.";
    title = "you want to un-archive data."
    // }
    // else {
    //   message = "Archived successfully.";
    //   title = "you want to archive data."

    // }
    const numSelected = this.dataJobSource.filter((val) => this.selectionJob?.includes(val));
    if (numSelected.length > 0) {

      Swal.fire({
        title: 'Are you sure?',
        text: title,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes',
        cancelButtonText: 'No'
      }).then((result) => {
        if (result.value) {
          this.vesselLevelService.UnArchiveComponentJobLink(numSelected).subscribe(result => {
            this.selectionJob = [];
            this.swal.success(message);
            this.loadComponentJobLink(this.Maintenanceflag);
          })

        }
      })

    } else {
      this.swal.info('Select at least one row')
    }


  }

 generateJobLinkExcel() {
    if (this.dataJobSource.length == 0)
      this.swal.info('No data to Export');
    else
      this.exportAsXLSXJobLink(JSON.parse(JSON.stringify(this.dataJobSource)));
  }

  exportAsXLSXJobLink(data: any[]): void {
    data = data.map(item => ({
      Name: item.jobName, Code: item.jobCode, Type: item.jobType, Group: item.jobGroup, Responsibility: item.positionName,
      Frequency: item.frequency,
    }));
    this.exportExcelService.exportAsExcelFile(data, 'ComponentJobLinking', 'LinkedJobs :' + this.shipComponentName);
  }

  //gurmani
  // onPageChangeJob(event: any) {
  //   if (event == undefined) {

  //   }
  //   else {
  //     this.rows = event.rows;
  //     this.pageNumber = event.page;
  //     this.loadComponentJobLink(this.Maintenanceflag);
  //   }
  // }
  
  onPageChangeJob(event: PageChangeEvent) {
  if (event == undefined) return;
  this.firstJob = event.first;
  this.rows = event.rows;
  this.pageNumber = event.page;
  this.loadComponentJobLink(this.Maintenanceflag);
}

UpdateMaintenanceData(id) {
    this.vesselLevelService.GetComponentJobLinkById(id)
      .subscribe((response) => {
        if (response.status) {
          // if (response.data.manualWindow == true) {
          //   $("#windowStart").attr("readonly", false);
          //   $("#windowEnd").attr("readonly", false);
          // }
          this.JobEditForm.patchValue(response.data);
          console.log(response.data)
          this.JobEditForm.controls.jobName.setValue(response.data.vesselMaintenances?.jobName);
 this.JobEditForm.controls.jobCode.setValue(response.data.vesselMaintenances.jobCode);
          if (response.data.lastDoneDate != null && response.data.lastDoneDate != undefined)
            this.JobEditForm.controls.lastDoneDate.setValue(response.data.lastDoneDate.split("T")[0]);

          if (response.data.nextScheduleDate != null && response.data.nextScheduleDate != undefined)
            this.JobEditForm.controls.nextScheduleDate.setValue(response.data.nextScheduleDate.split("T")[0]);

          if (response.data.estScheduleDate != null && response.data.estScheduleDate != undefined)
            this.JobEditForm.controls.estScheduleDate.setValue(response.data.estScheduleDate.split("T")[0]);

let original = { ...this.JobEditForm.getRawValue() };
        original.safetyProcedureIds = this.selectedSafetyProc.join(',');
        original.operationalProcedureIds = this.selectedOperationalProc.join(',');
        original.scheduleReferenceIds = this.selectedDocumentReference.join(',');
        original.procedureReferenceIds = this.selectedProcedureReference.join(',');
        this.originalJobData = JSON.parse(JSON.stringify(original));

        // Disable fields jo already overridden hain
        this.applyOverriddenDisabledFields(response.data.overriddenColumns);


        // Safety Procedure Patch
         var objSafety = [];
          this.selectSafetyProc = [];
       if (response.data.safetyProcedureIds != '' && response.data.safetyProcedureIds != null) {
            objSafety = response.data.safetyProcedureIds.split(',')
            this.selectedSafetyProc = response.data.safetyProcedureIds.split(',');
            objSafety.forEach((item) => {
              this.selectSafetyProc.push(this.safetyProcedureData.filter(x => x.procedureId == item));
            })
            const merge1 = this.selectSafetyProc.flat(1);
            this.selectSafetyProc = merge1;
          }

 // Operational Procedure Patch

          var objOp = [];
          this.selectOperationalProc = [];
          if (response.data.operationalProcedureIds != '' && response.data.operationalProcedureIds != null) {
            objOp = response.data.operationalProcedureIds.split(',')
            this.selectedOperationalProc = response.data.operationalProcedureIds.split(',');
            objOp.forEach((item) => {
              this.selectOperationalProc.push(this.operationalProcData.filter(x => x.procedureId == item));
            })
            const merge2 = this.selectOperationalProc.flat(1);
            this.selectOperationalProc = merge2;
          }
// Operational Reference Patch

        var objDocR = [];
          this.selectDocumentReference = [];
          if (response.data.scheduleReferenceIds != '' && response.data.scheduleReferenceIds != null) {
            objDocR = response.data.scheduleReferenceIds.split(',')
            this.selectedOperationalProc = response.data.scheduleReferenceIds.split(',');
            objDocR.forEach((item) => {
              this.selectDocumentReference.push(this.documentReferenceData.filter(x => x.referenceId == item));
            })
            const merge3 = this.selectDocumentReference.flat(1);
            this.selectDocumentReference = merge3;
          }
// Procedure Reference Patch
            var objProcR = [];
            this.selectProcedureReference = [];
            if (response.data.procedureReferenceIds != '' && response.data.procedureReferenceIds != null) {
            objProcR = response.data.procedureReferenceIds.split(',')
            this.selectedProcedureReference = response.data.procedureReferenceIds.split(',');
            objProcR.forEach((item) => {
              this.selectProcedureReference.push(this.procedureReferenceData.filter(x => x.referenceId == item));
            })
            const merge4 = this.selectProcedureReference.flat(1);
            this.selectProcedureReference = merge4;
          }


        }
      },
        (error) => {

        });
    //  $("#editJobModal").modal('show');

  }

onComponentJobEditSubmit() {
    this.ngxUiLoaderService.start();
// let formValues = this.JobEditForm.value;



let formValues = this.JobEditForm.getRawValue();





    formValues.safetyProcedureIds = this.selectedSafetyProc.join(',');
    formValues.operationalProcedureIds = this.selectedOperationalProc.join(',');
    formValues.scheduleReferenceIds = this.selectedDocumentReference.join(',');
    formValues.procedureReferenceIds = this.selectedProcedureReference.join(',');
// const fmdata = new FormData();
//     fmdata.append('data', JSON.stringify(formValues));


// if (this.JobEditForm.controls.shipComponentJobLinkId.value > 0) {
//     const ignoredControls = ['shipComponentJobLinkId', 'vesselId', 'shipComponentId', 'componentJobLinkId', 'jobName', 'jobCode', 'overriddenColumns'];
//     const newlyChangedColumns: string[] = [];

//     const columnMapping: { [key: string]: string } = {
//       frequencyType: 'FrequencyType',
//       frequency: 'Frequency',
//       alternateFrequencyType: 'AlternateFrequencyType',
//       alternateFrequency: 'AlternateFrequency',
//       responsibilityId: 'ResponsibilityId',
//       lastDoneDate: 'LastDoneDate',
//       nextScheduleDate: 'NextScheduleDate',
//       estScheduleDate: 'EstScheduleDate',
//       lastCounterValue: 'LastCounterValue',
//       remainingHours: 'RemainingHours',
//       cmsId: 'CMSId',
//       windowStart: 'WindowStart',
//       windowEnd: 'WindowEnd',
//       includeWindowAfter: 'IncludeWindowAfter',
//       isCritical: 'IsCritical',
//       initialFrequency: 'InitialFrequency',
//       safetyProcedureIds: 'SafetyProcedureIds',
//       operationalProcedureIds: 'OperationalProcedureIds',
//       scheduleReferenceIds: 'ScheduleReferenceIds',
//       procedureReferenceIds: 'ProcedureReferenceIds'
//     };

//     Object.keys(columnMapping).forEach(key => {
//       if (!ignoredControls.includes(key)) {
//         let origVal = this.originalJobData[key] ?? '';
//         let currVal = formValues[key] ?? '';

//         if (String(origVal).trim() !== String(currVal).trim()) {
//           newlyChangedColumns.push(columnMapping[key]);
//         }
//       }
//     });

//     // Pehle se jo overridden columns DB se aaye the unhe retain karein
//     let existingColumns: string[] = [];
//     const currentDbOverridden = this.JobEditForm.controls.overriddenColumns.value;
//     if (currentDbOverridden && currentDbOverridden.trim() !== '') {
//       existingColumns = currentDbOverridden.split(',').map(x => x.trim());
//     }

//     // Purane aur naye columns ka unique merge
//     const allOverridden = Array.from(new Set([...existingColumns, ...newlyChangedColumns]));
//     formValues.overriddenColumns = allOverridden.join(',');
//     this.JobEditForm.controls.overriddenColumns.setValue(formValues.overriddenColumns);
//   }

    const formData = new FormData();
    formData.append('data', JSON.stringify(this.JobEditForm.value));
    this.vesselLevelService.AddComponentJobLink(formData)
      .subscribe(data => {
        if (data.message == "data added") {
          this.swal.success('Added successfully.');
          this.ngxUiLoaderService.stop();
          this.JobEditForm.reset();
          this.closeJobEditModal();
          this.loadComponentJobLink(this.Maintenanceflag);
        }
        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.ngxUiLoaderService.stop();
          this.JobEditForm.reset();
          this.closeJobEditModal();
          this.loadComponentJobLink(this.Maintenanceflag);
        }
        else if (data.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
          this.ngxUiLoaderService.stop();
          this.loadComponentJobLink(this.Maintenanceflag);
        }
        else if (data.message == "not found") {
          this.swal.info('Data exist not exist');
          this.ngxUiLoaderService.stop();
          this.loadComponentJobLink(this.Maintenanceflag);
        }
        else {
          (error) => {
            this.ngxUiLoaderService.stop();
          }
        }

      });
  }

 closeJobEditModal() {
this.JobEditForm.reset();
  this.JobEditForm.enable();
    this.isFieldDisabled = {};
  this.originalJobData = {};
   $("#editJobModal").modal('hide');
  }

loadResponsibility() {
    this.userManagementService.getUserPostions(0)
      .subscribe((response) => {
        if (response.status) {
          this.responsibilities = response.data
        } else {
          this.responsibilities = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

calculateDue() {
    var dueDate;
    var lastDonedate = new Date(this.JobEditForm.controls.lastDoneDate.value);
    var frqType = this.JobEditForm.controls.frequencyType.value;
    var frq = this.JobEditForm.controls.frequency.value;
    if (frqType == 'Weekly') {
      dueDate = moment(new Date(lastDonedate)).add(7 * frq, 'd').format("YYYY-MM-DD").toString();
    }
    else if (frqType == 'Monthly') {
      dueDate = moment(new Date(lastDonedate)).add(1 * frq, 'M').format("YYYY-MM-DD").toString();
    }
    else if (frqType == 'Yearly') {
      dueDate = moment(new Date(lastDonedate)).add(1 * frq, 'y').format("YYYY-MM-DD").toString();
    }

    this.JobEditForm.controls.nextScheduleDate.setValue(dueDate);

    var estDueDate;
    var altFrq = this.JobEditForm.controls.alternateFrequency.value;
    if (this.startupAvg <= 0 || this.startupAvg == undefined) {
      this.errorMsg = 'Startup avg is missing. Counter based due date cannot be calculated.';
      return null;
    }
    else {
      if (altFrq > 0) {
        var days = altFrq / this.startupAvg;
        estDueDate = moment(new Date(lastDonedate)).add(days, 'd').format("YYYY-MM-DD").toString();
        this.JobEditForm.controls.estScheduleDate.setValue(estDueDate);
      }
    }
  }
//#endregion

//#region  Spare Link

// loadComponentSpareLink(status) {
//     this.selectionJob = [];
//     this.ssfm.pageNumber.setValue(this.sparePageNumber);
//     this.ssfm.pageSize.setValue(this.spareRows)
//     this.ssfm.shipComponentId.setValue(this.ShipComponentId);
//     this.vesselLevelService.GetComponentSpareLinks(this.SpareSearchForm.value)
//       .subscribe((response) => {
//         this.Spareflag = status;
//         this.dataSpareSource = response.data;
//         this.PageTotalSpare = response.total;
//       },
//         (error) => {
//           console.log(error);
//         })
//   }

loadComponentSpareLink(status) {
  this.selectionSpare = [];                                  // was selectionJob
  this.ssfm.pageNumber.setValue(this.sparePageNumber);
  this.ssfm.pageSize.setValue(this.spareRows);
  this.ssfm.shipComponentId.setValue(this.ShipComponentId);
  this.ngxUiLoaderService.start('spare');
  this.vesselLevelService.GetComponentSpareLinks(this.SpareSearchForm.value)
    .pipe(finalize(() => this.ngxUiLoaderService.stop('spare')))
    .subscribe({
      next: (response) => {
        this.Spareflag = status;
        this.dataSpareSource = response.data;
        this.PageTotalSpare = response.total;
      },
      error: (error) => {
        console.log(error);
        this.dataSpareSource = [];
        this.PageTotalSpare = 0;
      }
    });
}

//gurmani
// onPageChangeSpare(event: any) {
//     if (event == undefined) {

//     }
//     else {
//       this.spareRows = event.rows;
//       this.sparePageNumber = event.page;
//       this.loadComponentSpareLink(this.Spareflag);
//     }
//   }

onPageChangeSpare(event: PageChangeEvent) {
  if (event == undefined) return;
  this.firstSpare = event.first;
  this.spareRows = event.rows;
  this.sparePageNumber = event.page;
  this.loadComponentSpareLink(this.Spareflag);
}

applySpareLinksFilter() {
    this.pageSpare = 1; this.sparePageNumber = 0;
    this.firstSpare = 0; //New Add
    this.loadComponentSpareLink(this.Spareflag);
  }

  clearSearchSpareInput() {
    this.ssfm.keyword.setValue('');
    this.applySpareLinksFilter();
  }

DeleteSpareLink() {
    var message = ""
    var title = "";

    // if (this.Maintenanceflag == 1) {
    //   message = "Un-archived successfully.";
    //   title = "you want to un-archive data."
    // }
    // else {
    message = "Archived successfully.";
    title = "you want to archive data."

    // }
    const numSelected = this.dataSpareSource.filter((val) => this.selectionSpare?.includes(val));
    if (numSelected.length > 0) {
      Swal.fire({
        title: 'Are you sure?',
        text: title,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes',
        cancelButtonText: 'No'
      }).then((result) => {
        if (result.value) {
          this.vesselLevelService.ArchiveComponentSpareLink(numSelected).subscribe(result => {
            this.selectionSpare = [];
            this.swal.success(message);
            this.loadComponentSpareLink(this.Spareflag);
          })
        }
      })
    } else {
      this.swal.info('Select at least one row');
    }
  }

  UnArchiveSpareLinkData() {
    var message = ""
    var title = "";
    // if (this.flag == 1) {
    message = "Un-archived successfully.";
    title = "you want to un-archive data."
    // }
    // else {
    //   message = "Archived successfully.";
    //   title = "you want to archive data."

    // }
    const numSelected = this.dataJobSource.filter((val) => this.selectionSpare?.includes(val));
    if (numSelected.length > 0) {

      Swal.fire({
        title: 'Are you sure?',
        text: title,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes',
        cancelButtonText: 'No'
      }).then((result) => {
        if (result.value) {
          this.vesselLevelService.UnArchiveComponentSpareLink(numSelected).subscribe(result => {
            this.selectionSpare = [];
            this.swal.success(message);
            this.loadComponentSpareLink(this.Spareflag);
          })

        }
      })

    } else {
      this.swal.info('Select at least one row')
    }


  }

 generateSpareLinkExcel() {
    if (this.dataSpareSource.length == 0)
      this.swal.info('No data to Export');
    else
      this.exportAsXLSXSpareLink(JSON.parse(JSON.stringify(this.dataSpareSource)));
  }

  exportAsXLSXSpareLink(data: any[]): void {
    data = data.map(item => ({
      Name: item.inventoryName, DrawingNo: item.drawingNo, PartNo: item.partNo, ModelNo: item.modelNo, ROB: item.rob
    }));
    this.exportExcelService.exportAsExcelFile(data, 'ComponentSpareLinking', 'LinkedSpares :' + this.shipComponentName);
  }

  //Gurmani
  applyOverriddenDisabledFieldsSpare(overriddenColumnsStr: string) {
    debugger;
    this.SpareEditForm.enable();
    this.isFieldDisabledSpare = {};

    if (!overriddenColumnsStr || overriddenColumnsStr.trim() === '') {
     return;
    }

    const columnToControlMap: { [key: string]: string } = {
    'DrawingNo': 'drawingNo',
    'PartNo': 'partNo',
    'ModelNo': 'modelNo',
    'PartPositionNumber': 'partPositionNumber',
    'AccountCode': 'accountCode',
    'IsCritical': 'isCritical',
    'IsOwnerEssential': 'isOwnerEssential'
  };

  const overriddenCols = overriddenColumnsStr
    .split(',')
    .map(x => x.trim().toLowerCase());


     Object.keys(columnToControlMap).forEach(col => {
    if (overriddenCols.includes(col.toLowerCase())) {
      const controlName = columnToControlMap[col];

      debugger;
      if (this.SpareEditForm.controls[controlName]) {
        this.SpareEditForm.controls[controlName].disable();
        this.isFieldDisabled[controlName] = true;
      }

    }
  });
  }


UpdateSpareData(id) {
    this.vesselLevelService.GetComponentSpareLinkById(id)
      .subscribe((response) => {
        if (response.status) {
          this.SpareEditForm.patchValue(response.data);
          this.SpareEditForm.controls.spareName.setValue(response.data.componentSpareLinkMachinery?.spareLibrary?.inventoryName);        }

         // Disable fields based on API response
         this.applyOverriddenDisabledFieldsSpare(response.data.overriddenColumns);
      },
        (error) => {

        });

  }

    onComponentSpareEditSubmit() {
    this.ngxUiLoaderService.start();
    const formData = new FormData();
    formData.append('data', JSON.stringify(this.SpareEditForm.value));
    this.vesselLevelService.AddComponentSpareLink(formData)
      .subscribe(data => {
        if (data.message == "data added") {
          this.swal.success('Added successfully.');
          this.ngxUiLoaderService.stop();
          this.SpareEditForm.reset();
          this.closeSpareEditModal();
          this.loadComponentSpareLink(this.Spareflag);
        }
        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.ngxUiLoaderService.stop();
          this.SpareEditForm.reset();
          this.closeSpareEditModal();
          this.loadComponentSpareLink(this.Spareflag);
        }
        else if (data.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
          this.ngxUiLoaderService.stop();
          this.loadComponentSpareLink(this.Spareflag);
        }
        else if (data.message == "not found") {
          this.swal.info('Data exist not exist');
          this.ngxUiLoaderService.stop();
          this.loadComponentSpareLink(this.Spareflag);
        }
        else {
          (error) => {
            this.ngxUiLoaderService.stop();
          }
        }

      });
  }

closeSpareEditModal() {
    $("#editSpareModal").modal('hide');
  }

   loadMaker() {
    this.typeService.getMakers(0)
      .subscribe((response) => {
        if (response.status) {
          this.makers = response.data;
        } else {
          this.makers = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
//#endregion
 getDue(nextScheduleDate, estScheduleDate, freq, alternateFreq) {
    if (freq <= 0 || freq == null) {
      return estScheduleDate;
    }
    else if (alternateFreq <= 0 || alternateFreq == null) {
      return nextScheduleDate;
    }
    else if ((freq <= 0 || freq == null) && (alternateFreq <= 0 || alternateFreq == null)) {
      return null;
    }
    else if (nextScheduleDate != '1970-01-01T00:00:00' && nextScheduleDate != null && estScheduleDate != null && estScheduleDate != '1970-01-01T00:00:00' && (nextScheduleDate < estScheduleDate)) {
      return nextScheduleDate;
    }
    else if ((nextScheduleDate == '1970-01-01T00:00:00' || nextScheduleDate == null) && (estScheduleDate != null && estScheduleDate != '1970-01-01T00:00:00'))
      return estScheduleDate;
    else if ((estScheduleDate == '1970-01-01T00:00:00' || estScheduleDate == null) && (nextScheduleDate != null && nextScheduleDate != '1970-01-01T00:00:00'))
      return nextScheduleDate;
    else
      return null;
  }

   onSafetyProcedureSelect(event: any) {
    let isSelect = event.procedureId;
    if (isSelect) {
      this.selectedSafetyProc.push(event.procedureId);
    }
  }

  onProcedureSafetySelectAll(event: any) {
    if (event)
      this.selectedSafetyProc = event.map((x: { procedureId: any; }) => x.procedureId);
  }

  onProcedureSafetyDeSelect(event: any) {
    let rindex = this.selectedSafetyProc.findIndex(procedureId => procedureId == event.procedureId);
    if (rindex != -1) {
      this.selectedSafetyProc.splice(rindex, 1)
    }
  }

  onProcedureSafetyDeSelectAll(event: any) {
    this.selectedSafetyProc.length = 0;
    // this.selectedCountries.splice(0, this.selectedCountries.length);
  }


 
  onOperationalProcedureSelect(event: any) {
    let isSelect = event.procedureId;
    if (isSelect) {
      this.selectedOperationalProc.push(event.procedureId);
    }
  }

  onProcedureOperationalSelectAll(event: any) {
    if (event)
      this.selectedOperationalProc = event.map((x: { procedureId: any; }) => x.procedureId);
  }

  onProcedureOperationalDeSelect(event: any) {
    let rindex = this.selectedOperationalProc.findIndex(procedureId => procedureId == event.procedureId);
    if (rindex != -1) {
      this.selectedOperationalProc.splice(rindex, 1)
    }
  }
  
  onProcedureOperationalDeSelectAll(event: any) {
    this.selectedOperationalProc.length = 0;
    // this.selectedCountries.splice(0, this.selectedCountries.length);
  }

 onDocumentReferenceSelect(event: any) {
    let isSelect = event.referenceId;
    if (isSelect) {
      this.selectedDocumentReference.push(event.referenceId);

    }
  }

  onDocumentReferenceSelectAll(event: any) {
    if (event)
      this.selectedDocumentReference = event.map((x: { referenceId: any; }) => x.referenceId);
  }

  onDocumentReferenceDeSelect(event: any) {
    let rindex = this.selectedDocumentReference.findIndex(referenceId => referenceId == event.referenceId);
    if (rindex != -1) {
      this.selectedDocumentReference.splice(rindex, 1)
    }
  }

  onDocumentReferenceDeSelectAll(event: any) {
    this.selectedDocumentReference.length = 0;
    // this.selectedCountries.splice(0, this.selectedCountries.length);
  }


  onProcedureReferenceSelect(event: any) {
    let isSelect = event.referenceId;
    if (isSelect) {
      this.selectedProcedureReference.push(event.referenceId);

    }
  }

  onProcedureReferenceSelectAll(event: any) {
    if (event)
      this.selectedProcedureReference = event.map((x: { referenceId: any; }) => x.referenceId);
  }

  onProcedureReferenceDeSelect(event: any) {
    let rindex = this.selectedProcedureReference.findIndex(referenceId => referenceId == event.referenceId);
    if (rindex != -1) {
      this.selectedProcedureReference.splice(rindex, 1)
    }
  }

  onProcedureReferenceDeSelectAll(event: any) {
    this.selectedProcedureReference.length = 0;
    // this.selectedCountries.splice(0, this.selectedCountries.length);
  }

//#region  Overriden Functionality

applyOverriddenDisabledFields(overriddenColumnsStr: string) {
  // 1. Pehle saare controls enable karein aur flags reset karein
  this.JobEditForm.enable();
  this.isFieldDisabled = {};

  // Readonly fields ko hamesha disable rakhein
  this.JobEditForm.controls['jobCode'].disable();
  this.JobEditForm.controls['jobName'].disable();

  if (!overriddenColumnsStr || overriddenColumnsStr.trim() === '') {
    return;
  }

  // C# Table Column Name -> Angular FormControl Name mapping
  const columnToControlMap: { [key: string]: string } = {
    'FrequencyType': 'frequencyType',
    'Frequency': 'frequency',
    'AlternateFrequencyType': 'alternateFrequencyType',
    'AlternateFrequency': 'alternateFrequency',
    'ResponsibilityId': 'responsibilityId',
    'LastDoneDate': 'lastDoneDate',
    'NextScheduleDate': 'nextScheduleDate',
    'EstScheduleDate': 'estScheduleDate',
    'LastCounterValue': 'lastCounterValue',
    'RemainingHours': 'remainingHours',
    'CMSId': 'cmsId',
    'WindowStart': 'windowStart',
    'WindowEnd': 'windowEnd',
    'IncludeWindowAfter': 'includeWindowAfter',
    'IsCritical': 'isCritical',
    'InitialFrequency': 'initialFrequency',
    'SafetyProcedureIds': 'safetyProcedureIds',
    'OperationalProcedureIds': 'operationalProcedureIds',
    'ScheduleReferenceIds': 'scheduleReferenceIds',
    'ProcedureReferenceIds': 'procedureReferenceIds'
  };

  const overriddenCols = overriddenColumnsStr
    .split(',')
    .map(x => x.trim().toLowerCase());

  Object.keys(columnToControlMap).forEach(col => {
    if (overriddenCols.includes(col.toLowerCase())) {
      const formControlName = columnToControlMap[col];

      if (this.JobEditForm.controls[formControlName]) {
        this.JobEditForm.controls[formControlName].disable();
      }

      this.isFieldDisabled[formControlName] = true;
    }
  });
}


//#endregion

//#region  Linked Components

// applyComponentLinksFilter() {
//     this.page = 1; this.pageNumber = 0;
//     this.loadChildComponents();
//   }

applyComponentLinksFilter() {
  this.page = 1;
  this.compPageNumber = 0;                 // changed from pageNumber
  this.firstComp = 0;                      // add
  this.loadChildComponents();
}

  clearComponentSearchInput() {
    this.csfm.keyword.setValue('');
    this.applyComponentLinksFilter();
  }

//  loadChildComponents() {
//     this.csfm.pageNumber.setValue(this.pageNumber);
//     this.csfm.pageSize.setValue(this.rows);
//     this.csfm.shipComponentId.setValue(this.ShipComponentId);
//     this.vesselLevelService.GetShipChildComponentss(this.componentSearchForm.value)
//       .subscribe((response) => {
//         this.dataSourceChild = response.data;
//         this.TotalPageComp = response.total;
//       },
//         (error) => {
//           console.log(error);
//         })
//   }

loadChildComponents() {
  this.csfm.pageNumber.setValue(this.compPageNumber);   // was this.pageNumber
  this.csfm.pageSize.setValue(this.compRows);           // was this.rows
  this.csfm.shipComponentId.setValue(this.ShipComponentId);
  this.ngxUiLoaderService.start('comp');
  this.vesselLevelService.GetShipChildComponentss(this.componentSearchForm.value)
    .pipe(finalize(() => this.ngxUiLoaderService.stop('comp')))
    .subscribe({
      next: (response) => {
        this.dataSourceChild = response.data;
        this.TotalPageComp = response.total;
      },
      error: (error) => {
        console.log(error);
        this.dataSourceChild = [];
        this.TotalPageComp = 0;
      }
    });
}

  //gurmani
// onPageChangeComp(event: any) {
//     if (event == undefined) {

//     }
//     else {
//       this.rows = event.rows;
//       this.pageNumber = event.page;
//       this.loadChildComponents();
//     }
//   }

onPageChangeComp(event: PageChangeEvent) {
  if (event == undefined) return;
  this.firstComp = event.first;
  this.compRows = event.rows;
  this.compPageNumber = event.page;
  this.loadChildComponents();
}

//#endregion


}
