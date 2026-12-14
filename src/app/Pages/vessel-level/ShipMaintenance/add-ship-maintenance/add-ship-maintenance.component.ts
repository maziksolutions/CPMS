import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { PaginatedListBase } from 'src/app/Pages/common/pagination/paginated-list.base';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { moduleEnum, VesselLevelNavEnum } from 'src/app/Pages/Shared/rights-enum';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { LibraryService } from 'src/app/services/library.service';
import { MachineryService } from 'src/app/services/machinery.service';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselLevelService } from 'src/app/services/vessel-level.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { finalize } from 'rxjs/operators';

declare let Swal, $: any;
@Component({
  selector: 'app-add-ship-maintenance',
  templateUrl: './add-ship-maintenance.component.html',
  styleUrls: ['./add-ship-maintenance.component.css']
})
export class AddShipMaintenanceComponent extends PaginatedListBase implements OnInit{
// safetyProcedureData: any; operationalProcData: any; documentReferenceData:any; procedureReferenceData:any;
ShipMaintenanceId:any;VesselId:any;shipMaintenanceForm: FormGroup;jobcategorylist:any[];
isMultiSelectDisable: boolean;jobName:string;VesselName:string;pkey: number = 0; Inactivetoggle: boolean = false; Criticaltoggle: boolean = false;selectSafetyProc: string[] = [];
frequencytype: any;alternatefrequencytype: any; rights: RightsModel;jobTypes:any[];jobGroups:any[];
dropdownSafetyProcedureSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
 dropdownOperationalProcedureSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
dropdownDocumentReferenceSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
  dropdownProcedureReferenceSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
  selectedSafetyProc: string[] = [];selectedOperationalProc: string[] = [];selectedDocumentReference: string[] = []; selectedProcedureReference: string[] = [];selectProcedureReference: string[] = [];selectOperationalProc: string[] = [];  selectDocumentReference: string[] = [];responsibilities:any[];alternatefrequencywps = 0;jobCode:any;page: number = 1;  flagComp: any;componentdataSource: any[];
alternatefrequency: number = 0;nonrfvalue = 0;nonRoutinelimit = 0;frequencywps = 0;frequency: number = 0;
nonrvalue = 0;windowperiodstart: any;windowperiodend: any;nonroutinevalue: any; PermitToWork: boolean = false;
InitialFrequency: boolean = false;UnitBased: boolean = false;ConditionBased: boolean = false;AsRequired: boolean = false;maintenanceMachineries:any[];IsChildMaintenanceDisable: boolean;
searchForm: FormGroup;  CompanyApproval: boolean = false;
 checksfrm: FormGroup;RiskAssesment: boolean = false;SafetyChecklist: boolean = false;TechForm: boolean = false;
IsPhotoMandatory: boolean = false; MOC: boolean = false; Task: boolean = false;

// pageNumber: number = 0; rows: number = 200; PageTotal: number=0;

constructor(private fb: FormBuilder, private route: ActivatedRoute, private router: Router,private swal: SwalToastService,  private loader: NgxUiLoaderService,private vesselLevelService: VesselLevelService,private userManagementService: UserManagementService,private typemasterservice: TypemasterService, private unitmasterService: UnitmasterService,private libraryService:LibraryService,private machineryService: MachineryService,private vesselManagementService: VesselManagementService,) 
{
  super();
 }

ngOnDestroy() {
    $('#shipMaintenance').removeClass('active');
  }


ngOnInit(): void {
$('#shipMaintenance').addClass('active');

 this.ShipMaintenanceId = atob(this.route.snapshot.paramMap.get('id')!);
    this.VesselId = atob(this.route.snapshot.paramMap.get('vesselId')!);

this.shipMaintenanceForm = this.fb.group({
shipMaintenanceId: [0],
macMaintenanceId: [0, [Validators.required]],
jobName: ['', [Validators.required]],
jobCode: [''],
vesselId: [this.VesselId],
jobTypeId: [''],
jobGroupId: [''],
categoryId: [''],
responsibilityId: [''],
maintenanceManual: [''],
isInactive: [''],
jobDescription: [''],
procedure: [''],
frequencyType: [''],
frequency: [''],
alternateFrequencyType: [''],
alternateFrequency: [''],
lastDoneDate: [''],
nextScheduleDate: [''],
estScheduleDate: [''],
manualWindow: [''],
windowStart: [''],
windowEnd: [''],
asRequired: [''],
isConditionBased: [''],
isUnitBased: [''],
safetyProcedure: [''],
operationalProcedure: [''],
scheduleReference: [''],
procedureReference: [''],
cmsId: [''],
permitToWork: [''],
includeWindowAfter: [''],
isCritical: [''],
initialFrequency: [''],
});

this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      shipMaintenanceId: [this.ShipMaintenanceId],
    });
this.checksfrm = this.fb.group({
      shipMaintenanceId: [0],
      riskAssesment: [''],
      safetyChecklist: [''],
      companyApproval: [''],
      techForm: [''],
      moc: [''],
      isPhotoMandatory: [''],
      task: ['']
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



if (parseInt(this.ShipMaintenanceId) > 0) {
      this.getdatabymaintenance(this.ShipMaintenanceId);
      //this.cancelEditComponent();
    }
else{
  this.jobCode='';
}
this.tabSelect('tab1');
this.getVesselDetails();
}
get fm() { return this.shipMaintenanceForm.controls };
get sfm() { return this.searchForm.controls };


 editComponent() {
if(this.ShipMaintenanceId>0){
      this.IsChildMaintenanceDisable = true;
    }
    else{
      this.IsChildMaintenanceDisable = false;
    }

    this.isMultiSelectDisable = false;
    $("#tab1 :input").attr("disabled", false);
    $("#tab3 :input").attr("disabled", false);

    $("#btnSubmit").attr("disabled", false);
    $("#btnEdit").attr("disabled", false);

    $("#btnSubmit2").attr("disabled", false);
    $("#btnEdit2").attr("disabled", false);

    $("#btnSubmit").show();
    $("#btnEdit").hide();

    $("#btnSubmit2").show();
    $("#btnEdit2").hide();
    if (this.fm.asRequired.value == true) {
      this.fm.frequency.disable();
      this.fm.frequency.reset();
      this.fm.frequencyType.disable();
      this.fm.frequencyType.reset();
      this.fm.alternateFrequencyType.disable();
      this.fm.alternateFrequencyType.reset();
      this.fm.alternateFrequency.disable();
      this.fm.alternateFrequency.reset();
    }
  }

  cancelEditComponent() {
    this.IsChildMaintenanceDisable = true;
    this.isMultiSelectDisable = true;

    $("#tab1 :input").attr("disabled", true);
    $("#tab3 :input").attr("disabled", true);

    $("#btnSubmit").attr("disabled", false);
    $("#btnEdit").attr("disabled", false);

    $("#btnSubmit2").attr("disabled", false);
    $("#btnEdit2").attr("disabled", false);

    $("#btnEdit").show();
    $("#btnSubmit").hide();


    $("#btnEdit2").show();
    $("#btnSubmit2").hide();
  }


tabSelect(tab) {
   if (tab == 'tab1') {
this.fillJobCategory();
this.loadJobTypes();
this.loadJobGroups();
// this.loadShipProcedure();
// this.loadShipProcedureReference();
// this.loadProcedure();
// this.loadReference();
this.loadResponsibility();
this.loadMachineryjobs();
   }
   if(tab=='tab2'){
    this.loadmaintenanceJobLink(0);
}
if (tab == 'tab3') {
  }
}

   getdatabymaintenance(id) {
    this.loader.start();
    var safetyProcedure: any;
    var operationalProcedure: any;
    var procedureReference: any;
    var documentReference: any;

    this.vesselLevelService.getmaintenancebyid(id)
      .subscribe((response) => {
        if (response.status) {
          this.fillMaintenanceCode(response.data.macMaintenanceId);
            
          if (response.data.safetyProcedure != '' && response.data.safetyProcedure != null)
          {
            safetyProcedure = response.data.safetyProcedure;
          // this.safetyProcedures = response.data.safetyProcedure;
          }
          else
            safetyProcedure = null;

          if (response.data.operationalProcedure != '' && response.data.operationalProcedure != null)
          {
            operationalProcedure = response.data.operationalProcedure;
          // this.operationalProcedures = response.data.operationalProcedure;
          }
          else
            operationalProcedure = null;

          if (response.data.procedureReference != '' && response.data.procedureReference != null)
          {
            procedureReference = response.data.procedureReference;
          // this.documentReferences = response.data.procedureReference;
          }
          else
            procedureReference = null;

          if (response.data.documentReference != '' && response.data.documentReference != null)
          {
            documentReference = response.data.documentReference;
          // this.procedureReferences = response.data.documentReference;
          }
          else
            documentReference = null;

          this.shipMaintenanceForm.patchValue(response.data);
          this.jobName = this.shipMaintenanceForm.controls.jobName.value;
          this.pkey = response.data.shipMaintenanceId;
          this.checksfrm.patchValue(response.data);

          // this.loadEditReference(documentReference, procedureReference);
          // this.loadEditProcedure(safetyProcedure, operationalProcedure);
          // this.loadEditShipProcedure(operationalProcedure);
          // this.loadEditShipReference(procedureReference);
          if (response.data.manualWindow == true) {
            $("#windowStart").attr("readonly", false);
            $("#windowEnd").attr("readonly", false);
          }     
this.cancelEditComponent();
        }
        this.loader.stop();
      },
        (error) => {

        });
  }




 getLink(Id) {
    return `${btoa(Id)}`;
  }

onSubmit() {
  
    if (this.ShipMaintenanceId > 0)
      this.shipMaintenanceForm.controls.shipMaintenanceId.setValue(this.ShipMaintenanceId);
    let formValues = this.shipMaintenanceForm.value;

    if (this.fm.asRequired.value == true) {  }
    else {
      if ((this.frequencytype == undefined) && (this.alternatefrequencytype == undefined)) {
        this.swal.error("Please select frequency type or counter field.")
        return;
      }
    }

    this.loader.start();
    const fmdata = new FormData();

    fmdata.append('data', JSON.stringify(formValues));
    this.vesselLevelService.AddShipMaintenanceMaster(fmdata)
    .pipe(finalize(() => {this.loader.stop()}))
      .subscribe(data => {
        this.jobName = this.fm.jobName.value;
        if (data.message == "data added") {
          this.ShipMaintenanceId = data.componentId;
          this.swal.success('Added successfully.');
          this.cancelEditComponent();
        }
        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.cancelEditComponent();
        }
        else if (data.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
        }
        else if (data.message == "not found") {
          this.swal.info('Data exist not exist');
        }
        else {
          (error) => {
            this.swal.info('Something went wrong. Please try again.')
          }
        }
      });
  }

  loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, VesselLevelNavEnum.ShipMaintenance).subscribe((response) => {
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

 fillJobCategory() {
    this.typemasterservice.getMaintenanceCategories(0)
      .subscribe(response => {
        if (response.status) {
          this.jobcategorylist = response.data;
        } else {
          this.jobcategorylist = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

loadJobTypes() {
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

 loadJobGroups() {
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

  // loadShipProcedure() {
  //   this.libraryService.getMaintenanceProcedures(0, 'Operational')
  //     .subscribe(response => {
  //       if (response.status) {
  //         this.operationalProcData = response.data;
  //       }
  //       else {
  //         this.operationalProcData = [];
  //       }
  //     })
  // }

  // loadShipProcedureReference() {
  //   this.libraryService.getMaintenanceReferences(0, 'Procedure')
  //     .subscribe(response => {
  //       if (response.status) {
  //         this.procedureReferenceData = response.data;
  //       }
  //       else {
  //         this.procedureReferenceData = [];
  //       }
  //     })
  // }

  // loadProcedure() {
  //   this.libraryService.getMaintenanceProcedures(0, 'Safety')
  //     .subscribe(response => {
  //       if (response.status) {
  //         this.safetyProcedureData = response.data;


  //       } else {
  //         this.safetyProcedureData = [];
  //       }
  //     },
  //       (error) => {
  //         console.log(error);
  //       })
  // }

  // loadReference() {
  //   this.libraryService.getMaintenanceReferences(0, 'Schedule')
  //     .subscribe(response => {
  //       if (response.status) {
  //         this.documentReferenceData = response.data;
  //         (document.getElementById('abc') as HTMLElement).focus();
  //       } else {
  //         this.documentReferenceData = [];
  //         (document.getElementById('abc') as HTMLElement).focus();
  //       }
  //     },
  //       (error) => {
  //         console.log(error);
  //       })
  // }

  // onSafetyProcedureSelect(event: any) {
  //   let isSelect = event.procedureId;
  //   if (isSelect) {
  //     this.selectedSafetyProc.push(event.procedureId);
  //   }
  // }
  // onProcedureSafetySelectAll(event: any) {
  //   if (event)
  //     this.selectedSafetyProc = event.map((x: { procedureId: any; }) => x.procedureId);
  // }
  // onProcedureSafetyDeSelect(event: any) {
  //   let rindex = this.selectedSafetyProc.findIndex(procedureId => procedureId == event.procedureId);
  //   if (rindex != -1) {
  //     this.selectedSafetyProc.splice(rindex, 1)
  //   }
  // }
  // onProcedureSafetyDeSelectAll(event: any) {
  //   this.selectedSafetyProc.length = 0;
  //   // this.selectedCountries.splice(0, this.selectedCountries.length);
  // }


  // onOperationalProcedureSelect(event: any) {
  //   let isSelect = event.procedureId;
  //   if (isSelect) {
  //     this.selectedOperationalProc.push(event.procedureId);

  //   }
  // }
  // onProcedureOperationalSelectAll(event: any) {
  //   if (event)
  //     this.selectedOperationalProc = event.map((x: { procedureId: any; }) => x.procedureId);
  // }

  // onProcedureOperationalDeSelect(event: any) {
  //   let rindex = this.selectedOperationalProc.findIndex(procedureId => procedureId == event.procedureId);
  //   if (rindex != -1) {
  //     this.selectedOperationalProc.splice(rindex, 1)
  //   }
  // }
  // onProcedureOperationalDeSelectAll(event: any) {
  //   this.selectedOperationalProc.length = 0;
  //   // this.selectedCountries.splice(0, this.selectedCountries.length);
  // }
  // onDocumentReferenceSelect(event: any) {
  //   let isSelect = event.referenceId;
  //   if (isSelect) {
  //     this.selectedDocumentReference.push(event.referenceId);

  //   }
  // }
  // onDocumentReferenceSelectAll(event: any) {
  //   if (event)
  //     this.selectedDocumentReference = event.map((x: { referenceId: any; }) => x.referenceId);
  // }
  // onDocumentReferenceDeSelect(event: any) {
  //   let rindex = this.selectedDocumentReference.findIndex(referenceId => referenceId == event.referenceId);
  //   if (rindex != -1) {
  //     this.selectedDocumentReference.splice(rindex, 1)
  //   }
  // }
  // onDocumentReferenceDeSelectAll(event: any) {
  //   this.selectedDocumentReference.length = 0;
  //   // this.selectedCountries.splice(0, this.selectedCountries.length);
  // }

  // onProcedureReferenceSelect(event: any) {
  //   let isSelect = event.referenceId;
  //   if (isSelect) {
  //     this.selectedProcedureReference.push(event.referenceId);

  //   }
  // }
  // onProcedureReferenceSelectAll(event: any) {
  //   if (event)
  //     this.selectedProcedureReference = event.map((x: { referenceId: any; }) => x.referenceId);
  // }

  // onProcedureReferenceDeSelect(event: any) {
  //   let rindex = this.selectedProcedureReference.findIndex(referenceId => referenceId == event.referenceId);
  //   if (rindex != -1) {
  //     this.selectedProcedureReference.splice(rindex, 1)
  //   }
  // }
  // onProcedureReferenceDeSelectAll(event: any) {
  //   this.selectedProcedureReference.length = 0;
  //   // this.selectedCountries.splice(0, this.selectedCountries.length);
  // }

 loadResponsibility() {
    this.userManagementService.getUserPostions(0)
      .subscribe((response) => {
        if (response.status) {
          this.responsibilities = response.data;
        } else {
          this.responsibilities = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
calculatewindowsday(value) {
    if (this.alternatefrequencytype == 'null') {
      this.alternatefrequencywps = 0;
      this.alternatefrequency = 0;
    }
    else {
      if (this.alternatefrequency > 0) {

        var fq = this.alternatefrequency;
        var finaldays = (fq * 3 / 100) / 24;
        this.alternatefrequencywps = Math.ceil(finaldays);
        this.nonrfvalue = Math.ceil((fq * this.nonRoutinelimit / 100) / 24);
      }
      else {
        this.alternatefrequencywps = 0;
      }
    }
    if (this.frequencytype == 'null') {
      this.frequencywps = 0;
      this.frequency = 0;
    }
    else {
      var ftype = this.frequencytype;
      var fq = this.frequency;
      if (ftype == "Weekly" && fq != 0) {
        var total = fq * 7;
        var finaldays = total * 5 / 100;
        this.frequencywps = Math.ceil(finaldays);
        this.nonrvalue = Math.ceil(total * this.nonRoutinelimit / 100);
      }
      if (ftype == "Monthly" && fq != 0) {
        var total = fq * 30;
        var finaldays = total * 5 / 100;
        this.frequencywps = Math.ceil(finaldays);
        this.nonrvalue = Math.ceil(total * this.nonRoutinelimit / 100);
      }
      if (ftype == "Yearly" && fq != 0) {
        var total = fq * 365;
        var finaldays = total * 5 / 100;
        this.frequencywps = Math.ceil(finaldays);
        this.nonrvalue = Math.ceil(total * this.nonRoutinelimit / 100);
      }
    }

    if (this.frequencywps != 0 && this.alternatefrequencywps != 0) {
      this.windowperiodstart = (this.frequencywps > this.alternatefrequencywps) ? this.alternatefrequencywps : this.frequencywps;
      this.windowperiodend = (this.frequencywps > this.alternatefrequencywps) ? this.alternatefrequencywps : this.frequencywps;
      this.nonroutinevalue = (this.nonrvalue > this.nonrfvalue) ? this.nonrfvalue : this.nonrvalue;
    }
    else if (this.frequencywps != 0) {
      this.windowperiodstart = this.frequencywps;
      this.windowperiodend = this.frequencywps;
      this.nonroutinevalue = this.nonrvalue;
    }
    else if (this.alternatefrequencywps != 0) {
      this.windowperiodstart = this.alternatefrequencywps;
      this.windowperiodend = this.alternatefrequencywps;
      this.nonroutinevalue = this.nonrfvalue;
    }
    else {
      this.windowperiodstart = 0;
      this.windowperiodend = 0;
      this.nonroutinevalue = 0;
    }
  }
 checkAsRequired() {
    if (this.fm.asRequired.value == true) {
      this.fm.frequency.disable();
      this.fm.frequency.reset();
      this.fm.frequencyType.disable();
      this.fm.frequencyType.reset();
      this.fm.alternateFrequencyType.disable();
      this.fm.alternateFrequencyType.reset();
      this.fm.alternateFrequency.disable();
      this.fm.alternateFrequency.reset();

      this.fm.manualWindow.setValue(false);
      this.windowperiodstart = 0;
      this.windowperiodend = 0;
      this.nonroutinevalue = 0;


    }
    else {
      this.fm.frequency.enable();
      this.fm.frequencyType.enable();
      this.fm.alternateFrequencyType.enable();
      this.fm.alternateFrequency.enable();
    }
  }
  checkEnd() {
    const start = this.fm.windowEnd.value;
    const result = Math.ceil(start)
    this.fm.windowEnd.setValue(result)
  }
checkData() {
    const start = this.fm.windowStart.value;
    const result = Math.ceil(start)
    this.fm.windowStart.setValue(result)
  }
setManualWindow(event) {
    if (event.currentTarget.checked == true) {
      $("#windowStart").attr("readonly", false);
      $("#windowEnd").attr("readonly", false);
    }
    else {
      $("#windowStart").attr("readonly", true);
      $("#windowEnd").attr("readonly", true);
    }
  }

loadMachineryjobs() {
    this.machineryService.getMaintenanceMachineriess(0)
      .subscribe((response) => {
        if (response.status) {
          this.maintenanceMachineries = response.data;
        } else {
          this.maintenanceMachineries = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
fillMaintenanceCode(id){
this.machineryService.GetMaintenanceMachineryById(id)
      .subscribe((response) => {
        if (response.status) {
          this.fm.jobCode.setValue(response.data.jobCode);
          this.jobCode = response.data.jobCode;
        }
})
}

  // loadEditReference(documentReference, procedureReference) {
  //   this.libraryService.getMaintenanceReferences(0, 'Schedule')
  //     .subscribe(response => {
  //       if (response.status) {
  //         this.documentReferenceData = response.data;
  //         (document.getElementById('abc') as HTMLElement).focus();
  //         // bind operational multi secelection dropdown 
  //         var objDocR = [];
  //         this.selectDocumentReference = [];
  //         if (documentReference != '' && documentReference != null) {
  //           objDocR = documentReference.split(',')
  //           this.selectedOperationalProc = documentReference.split(',');
  //           objDocR.forEach((item) => {
  //             this.selectDocumentReference.push(this.documentReferenceData.filter(x => x.referenceId == item));
  //           })
  //           const merge3 = this.selectDocumentReference.flat(1);
  //           this.selectDocumentReference = merge3;
  //         }//#EndBind
  //       } else {
  //         this.documentReferenceData = [];
  //         (document.getElementById('abc') as HTMLElement).focus();
  //       }
  //     },
  //       (error) => {
  //         console.log(error);
  //       })
  // }


  // loadEditProcedure(safetyProcedure, operationalProcedure) {
  //   this.libraryService.getMaintenanceProcedures(0, 'Safety')
  //     .subscribe(response => {
  //       if (response.status) {
          
  //         this.safetyProcedureData = response.data;
  //         var objSafety = [];
  //         this.selectSafetyProc = [];
  //         if (safetyProcedure != '' && safetyProcedure != null) {
  //           objSafety = safetyProcedure.split(',')
  //           this.selectedSafetyProc = safetyProcedure.split(',');
  //           objSafety.forEach((item) => {
  //             this.selectSafetyProc.push(this.safetyProcedureData.filter(x => x.procedureId == item));
  //           })
  //           const merge1 = this.selectSafetyProc.flat(1);
  //           this.selectSafetyProc = merge1;
  //         }
  //         //#EndBind

  //       } else {
  //         this.safetyProcedureData = [];

  //       }
  //     },
  //       (error) => {
  //         console.log(error);
  //       })
  // }


  // loadEditShipProcedure(operationalProcedure) {
  //   this.libraryService.getMaintenanceProcedures(0, 'Operational')
  //     .subscribe(response => {
  //       if (response.status) {
  //         this.operationalProcData = response.data;
  //         var objOp = [];
  //         this.selectOperationalProc = [];
  //         if (operationalProcedure != '' && operationalProcedure != null) {
  //           objOp = operationalProcedure.split(',')
  //           this.selectedOperationalProc = operationalProcedure.split(',');
  //           objOp.forEach((item) => {
  //             this.selectOperationalProc.push(this.operationalProcData.filter(x => x.procedureId == item));
  //           })
  //           const merge2 = this.selectOperationalProc.flat(1);
  //           this.selectOperationalProc = merge2;
  //         }
  //       }
  //       else {
  //         this.operationalProcData = [];
  //       }
  //     })
  // }

  // loadEditShipReference(procedureReference) {
  //   this.libraryService.getMaintenanceReferences(0, 'Procedure')
  //     .subscribe(response => {
  //       if (response.status) {
  //         this.procedureReferenceData = response.data;
  //         var objProcR = [];
  //         this.selectProcedureReference = [];
  //         if (procedureReference != '' && procedureReference != null) {
  //           objProcR = procedureReference.split(',')
  //           this.selectedProcedureReference = procedureReference.split(',');
  //           objProcR.forEach((item) => {
  //             this.selectProcedureReference.push(this.procedureReferenceData.filter(x => x.referenceId == item));
  //           })
  //           const merge4 = this.selectProcedureReference.flat(1);
  //           this.selectProcedureReference = merge4;
  //         }

  //       }
  //       else {
  //         this.procedureReferenceData = [];
  //       }

  //     })
  // }

//#region  Tab 2 

 clearSearchInput() {
    this.sfm.keyword.setValue('');
    this.applyFilter()
  }
  applyFilter() {
    this.page = 1; this.pageNumber = 0;
    this.loadmaintenanceJobLink(0);
  }

  loadmaintenanceJobLink(status) {
    this.flag = status;
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows)
    this.loader.start();
    this.vesselLevelService.getShipcomponentlinkss(this.searchForm.value)
      .pipe(finalize(() => this.loader.stop()))
      .subscribe({
        next: (response) => {
          this.flagComp = status;
          this.componentdataSource = response.data;
          this.PageTotal = response.total;
        },
        error: (error) => {
          console.log(error);
          this.componentdataSource = [];
          this.PageTotal = 0;
        }
      });
  }
//  onPageChange(event: any) {
//     if (event == undefined) {

//     }
//     else {
//       this.rows = event.rows;
//       this.pageNumber = event.page;
//       this.loadmaintenanceJobLink(this.flagComp);
//     }
//   }

//#endregion

//#region  Tab 3

 Submitcheck(form: any) {
    if (this.ShipMaintenanceId == 0) {
      this.swal.error('Firstly please add (select) the maintenance ');
      return;
    }
    let formValues = form.value;
    formValues.shipMaintenanceId = this.ShipMaintenanceId;

    this.loader.start();
    const fmdata = new FormData();
    fmdata.append('data', JSON.stringify(formValues));
    this.vesselLevelService.addShipMainenanceChecks(fmdata)
      .subscribe(res => {
        if (res.message == "data added") {
          this.swal.success('Added successfully.');
          this.loader.stop();
        }
        else if (res.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.loader.stop();
        }
        else if (res.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
          this.loader.stop();
        }
        else if (res.message == "not found") {
          this.swal.info('Data exist not exist');
          this.loader.stop();
        }
        else {
          (error) => {
            //  this.ngxUiLoaderService.stop();
          }
        }
      });
    this.loader.stop();
  }


//#endregion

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

  loadData(flag?: any) {
  this.loadmaintenanceJobLink(flag); // the real method name that fills componentdataSource
}
}
