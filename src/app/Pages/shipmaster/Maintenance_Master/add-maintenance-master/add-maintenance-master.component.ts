import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { moduleEnum, shipMasterEnum } from 'src/app/Pages/Shared/rights-enum';
import { PmsgroupService } from 'src/app/services/pmsgroup.service';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { environment } from 'src/environments/environment';

declare let $, Swal: any;
@Component({
  selector: 'app-add-maintenance-master',
  templateUrl: './add-maintenance-master.component.html',
  styleUrls: ['./add-maintenance-master.component.css']
})
export class AddMaintenanceMasterComponent implements OnInit {

  @ViewChild('attachments') fileInput: ElementRef;
  searchForm: FormGroup;
  selectionAss: any[];
  flag; pkey: number = 0; pmsJobs: any;
  componentdataSource: any[]; dataSourceAss: any[];
  sparesdataSource: any[]; SparesData: any;
  sparelist: any;
  selectionspares: any[]; page: number = 1;
  classificationlist: any; myFiles: string[] = [];
  selectionCSM: any[]; dataSourceCSM: any[]; csmJobs: any;
  Task: boolean = false; IsPhotoMandatory: boolean = false; MOC: boolean = false; TechForm: boolean = false;
  CompanyApproval: boolean = false; SafetyChecklist: boolean = false; RiskAssesment: boolean = false;
  dataSource: any[];
  status: number = 0; Inactivetoggle: boolean = false; Criticaltoggle: boolean = false;
  jobcategorylist: any; UnitBased: boolean = false; ConditionBased: boolean = false; AsRequired: boolean = false;
  ShipMaintenanceId: any = 0; componentName: any; frequencytype: any;
  frequency: number = 0; frequencywps = 0; frequencywpe = 0; alternatefrequencywps = 0; alternatefrequencywpe = 0; resultfrequencywps = 0; resultfrequencywpe = 0; resultalternatefrequencywps = 0;
  resultalternatefrequencywpe = 0;
  nonrvalue = 0; nonRoutinelimit = 0; windowperiodstart: any; windowperiodend: any; alternatefrequency: number = 0;
  nonrfvalue = 0; nonroutinevalue: any; alternatefrequencytype: any;
  VesselId: any = 0; responsibilities: any; jobTypes: any; jobGroups: any;
  shipMaintenanceForm: FormGroup; checksfrm: FormGroup;
  classificationfrm: FormGroup; sparefrm: FormGroup; attachmentfrm: FormGroup;
  jobName: any; deletetooltip: any; spareAssemblies: any;
  selection: any[];
  rights: RightsModel;InitialFrequency: boolean = false;PermitToWork: boolean = false;
  selectionattachment: any[];
  attachmentdataSource: any[];
  fileToUpload: File; fileUrl;
  listOfFiles: any[] = [];
  FileName: string = "Choose file";
  fileList: File[] = [];
  attachmenttypelist: any;
  VesselName: any;
  shipMaintenanceId: any;

  //#region MultiDrop select

  safetyProcedureData: any;
  selectSafetyProc: string[] = [];
  selectedSafetyProc: string[] = [];
  dropdownSafetyProcedureSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };

  operationalProcData: any;
  selectOperationalProc: string[] = [];
  selectedOperationalProc: string[] = [];
  dropdownOperationalProcedureSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };

  procedureReferenceData: any;
  selectDocumentReference: string[] = [];
  selectedDocumentReference: string[] = [];
  dropdownDocumentReferenceSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
  documentReferenceData: any;
  selectProcedureReference: string[] = [];
  selectedProcedureReference: string[] = [];
  dropdownProcedureReferenceSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
  isMultiSelectDisable: boolean;

  //#endregion


  userData: any[];
  PageTotal: any;
  pageNumber: number = 0;
  rows: number = 200;
  flagSpare: number;
  flagComp: any;
  pageTotalCsm: any;
  sparePageTotal: any;
  atttachmentTotal: any;
  flagAttach: number;
safetyProcedures:any;
operationalProcedures:any;
procedureReferences:any;documentReferences:any;
filteredSafetyProcedure:any[];
filteredOperationalProcedure:any[];filteredScheduleReference:any[];
filteredDocumentReference:any[];
  constructor(private fb: FormBuilder, private router: Router, private route: ActivatedRoute, private unitmasterService: UnitmasterService,
    private pmsService: PmsgroupService, private userManagementService: UserManagementService, public typemasterservice: TypemasterService,
    private vesselManagementService: VesselManagementService, private swal: SwalToastService, private shipmasterService: ShipmasterService,
    private ngxUiLoaderService: NgxUiLoaderService,) { }

  ngOnDestroy() {
    $('#maintenanceMasterList').removeClass('active');
  }
  ngAfterViewInit() {
    setTimeout(() => {
      $('#maintenanceMasterList').addClass('active');
    }, 500)
  }

  ngOnInit(): void {
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    };
    this.ShipMaintenanceId = atob(this.route.snapshot.paramMap.get('id')!);
    this.VesselId = atob(this.route.snapshot.paramMap.get('vesselId')!);
    this.shipMaintenanceForm = this.fb.group({
      shipMaintenanceId: [0],
      vesselId: [this.VesselId],
      maintenanceId: [''],
      jobCode: [''],
      jobName: ['', [Validators.required]],
      categoryId: [''],
      jobTypeId: ['', [Validators.required]],
      jobGroupId: ['', [Validators.required]],
      maintenanceManual: [''],
      isInactive: [''],
      isCritical: [''],
      jobDescription: ['', [Validators.required]],
      procedure: [''],
      responsibilityId: ['', [Validators.required]],
      frequencyType: ['', [Validators.required]],
      frequency: [''],
      alternateFrequencyType: [''],
      alternateFrequency: [''],
      lastDoneDate: [''],
      nextScheduleDate: [''],
      estScheduleDate: [''],
      windowStart: [''],
      windowEnd: [''],
      asRequired: [''],
      isConditionBased: [''],
      isUnitBased: [''],
      safetyProcedure: [''],
      operationalProcedure: [''],
      documentReference: [''],
      procedureReference: [''],
      manualWindow: [''],
      cmsId: [''],
      initialFrequency: [''],
      permitToWork: [''],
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

    this.classificationfrm = this.fb.group({
      shipMaintenanceClassificationId: [0],
      shipMaintenanceId: [0],
      surveyId: [0],
      csmJobIds: [''],
      classificationSocietyId: ['']
    });

    this.sparefrm = this.fb.group({
      shipSpareLinkId: [0],
      shipMaintenanceId: [0],
      shipSpareId: [0],
      quantity: ['', [Validators.required]],
      spareIds: [''],
      spareAssemblyId: ['']
    })
    this.attachmentfrm = this.fb.group({
      shipAttachmentId: [0],
      attachmentTypeId: ['', [Validators.required]],
      tableName: ['tblShipMaintenanceMaster'],
      tablePkeyId: [this.ShipMaintenanceId],
      pageName: ['Ship Maintenance Master'],
      attachment: [''],
      description: [''],
      vesselId: [this.VesselId]
    })
    this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      shipMaintenanceId: [this.ShipMaintenanceId],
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
      idField: 'shipProcedureId',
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
      idField: 'shipReferenceId',
      textField: 'reference',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
      allowSearchFilter: true
    };

    this.loadRights();
    this.getVesselDetails();
    this.fillJobCategory();
    this.fillspares();
    this.loadJobTypes();

    this.loadJobGroups();





    this.loadResponsibility();



    if (parseInt(this.ShipMaintenanceId) > 0) {
      this.getdatabymaintenance(this.ShipMaintenanceId);
      //this.cancelEditComponent();
    }
    else {
      this.loadReference();
      this.loadShipProcedure();
      this.loadProcedure();
      //this.loadProcedureReference();
      this.loadShipProcedureReference();
      this.editComponent();
    }
  }
  get fm() { return this.shipMaintenanceForm.controls };
  get sfm() { return this.searchForm.controls };
  get afm() { return this.attachmentfrm.controls };
  editComponent() {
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
      this.loadProcedure();
      this.loadShipProcedure();
      this.loadReference();
      this.loadShipProcedureReference();
      this.loadResponsibility();
    }
    if (tab == 'tab2') {
      this.loadmaintenanceJobLink(0);
    }
    if (tab == 'tab4') {
      this.loaddata(0);
      this.loadCSMJobs();
    }
    if (tab == 'tab5') {
      this.loadsparesdata(0);
      this.loadSpares();
    }
    if (tab == 'tab6') {
      this.fillattachmenttype();
      this.loadattachment(0);
    }
  }
  addSpares() {
    this.loadSpareAssembly();
  }
  addCSMMaintenances() {
    this.fillclassification();
  }
  getdatabymaintenance(id) {
    this.ngxUiLoaderService.start();
    var safetyProcedure: any;
    var operationalProcedure: any;
    var procedureReference: any;
    var documentReference: any;

    this.shipmasterService.getmaintenancebyid(id)
      .subscribe((response) => {
        if (response.status) {

          if (response.data.safetyProcedure != '' && response.data.safetyProcedure != null)
          {
            safetyProcedure = response.data.safetyProcedure;
          this.safetyProcedures = response.data.safetyProcedure;
          }
          else
            safetyProcedure = null;

          if (response.data.operationalProcedure != '' && response.data.operationalProcedure != null)
          {
            operationalProcedure = response.data.operationalProcedure;
          this.operationalProcedures = response.data.operationalProcedure;
          }
          else
            operationalProcedure = null;

          if (response.data.procedureReference != '' && response.data.procedureReference != null)
          {
            procedureReference = response.data.procedureReference;
          this.documentReferences = response.data.procedureReference;
          }
          else
            procedureReference = null;

          if (response.data.documentReference != '' && response.data.documentReference != null)
          {
            documentReference = response.data.documentReference;
          this.procedureReferences = response.data.documentReference;
          }
          else
            documentReference = null;

          this.shipMaintenanceForm.patchValue(response.data);
          this.jobName = this.shipMaintenanceForm.controls.jobName.value;
          this.pkey = response.data.shipMaintenanceId;
          this.checksfrm.patchValue(response.data);

          this.loadEditReference(documentReference, procedureReference);
          this.loadEditProcedure(safetyProcedure, operationalProcedure);
          this.loadEditShipProcedure(operationalProcedure);
          this.loadEditShipReference(procedureReference);
          this.cancelEditComponent();
          if (response.data.manualWindow == true) {
            $("#windowStart").attr("readonly", false);
            $("#windowEnd").attr("readonly", false);
          }
          //this.shipMaintenanceForm.patchValue(response.data);         

        }
        this.ngxUiLoaderService.stop();
      },
        (error) => {

        });
  }

  fillattachmenttype() {
    this.typemasterservice.getAttachmentTypes(0)
      .subscribe(response => {
        if (response.status) {
          this.attachmenttypelist = response.data;
        } else {
          this.attachmenttypelist = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, shipMasterEnum.maintenanceMasterList).subscribe((response) => {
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
  fillclassification() {
    this.unitmasterService.getClassificationList(0)
      .subscribe(response => {
        if (response.status) {
          this.classificationlist = response.data;
        } else {
          this.classificationlist = [];
        }
      },
        (error) => {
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

  getVesselDetails() {
    this.vesselManagementService.getVesselById(atob(this.route.snapshot.paramMap.get('vesselId')!))
      .subscribe((response) => {
        if (response.status) {
          this.VesselName = response.data["vesselName"];
        } else {
          this.VesselName = "";
        }
      },
        (error) => {
          console.log(error);
        })
  }

  loadmaintenanceJobLink(status) {
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows)
    this.shipmasterService.getShipcomponentlinkss(this.searchForm.value)
      .subscribe((response) => {
        this.flagComp = status;
        this.componentdataSource = response.data;
        this.PageTotal = response.total;
      },
        (error) => {
          console.log(error);
        })
  }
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
  clearSearchInput() {
    this.sfm.keyword.setValue('');
    this.applyFilter()
  }
  applyFilter() {
    this.page = 1; this.pageNumber = 0;
    this.loadmaintenanceJobLink(0);
  }

  checkData() {
    const start = this.fm.windowStart.value;
    const result = Math.ceil(start)
    this.fm.windowStart.setValue(result)
  }
  checkEnd() {
    const start = this.fm.windowEnd.value;
    const result = Math.ceil(start)
    this.fm.windowEnd.setValue(result)
  }

  onSubmit() {

    if (this.ShipMaintenanceId > 0)
      this.shipMaintenanceForm.controls.shipMaintenanceId.setValue(this.ShipMaintenanceId);
    let formValues = this.shipMaintenanceForm.value;
    formValues.safetyProcedure = this.selectedSafetyProc.join(',');
    formValues.operationalProcedure = this.selectedOperationalProc.join(',');
    formValues.documentReference = this.selectedDocumentReference.join(',');
    formValues.procedureReference = this.selectedProcedureReference.join(',');

    if (this.fm.asRequired.value == true) {
    }
    else {
      if ((this.frequencytype == undefined) && (this.alternatefrequencytype == undefined)) {
        this.swal.error("Please select frequency type or counter field.")
        return;
      }
    }

    this.ngxUiLoaderService.start();
    const fmdata = new FormData();

    // const start = this.fm.windowStart.value;
    // const result = Math.ceil(start)
    // this.fm.windowStart.setValue(result)

    // const end = this.fm.windowStart.value;
    // const endresult = Math.ceil(end)
    // this.fm.windowStart.setValue(endresult)

    fmdata.append('data', JSON.stringify(formValues));
    this.shipmasterService.AddShipMaintenanceMaster(fmdata)
      .subscribe(data => {
        this.componentName = this.fm.jobName.value;
        if (data.message == "data added") {
          this.ShipMaintenanceId = data.componentId;
          this.swal.success('Added successfully.');
          this.ngxUiLoaderService.stop();
          //  this.ComponentId = data.componentId;
          this.cancelEditComponent();
        }
        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.ngxUiLoaderService.stop();
          //  this.ComponentId = data.componentId;
          this.cancelEditComponent();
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
            //  this.ngxUiLoaderService.stop();
          }
        }
      });
    this.ngxUiLoaderService.stop();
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

  Submitcheck(form: any) {
    if (this.ShipMaintenanceId == 0) {
      this.swal.error('Firstly please add (select) the maintenance ');
      return;
    }
    let formValues = form.value;
    formValues.shipMaintenanceId = this.ShipMaintenanceId;

    this.ngxUiLoaderService.start();
    const fmdata = new FormData();
    fmdata.append('data', JSON.stringify(formValues));
    this.shipmasterService.addShipMainenanceChecks(fmdata)
      .subscribe(res => {
        if (res.message == "data added") {
          this.swal.success('Added successfully.');
          this.ngxUiLoaderService.stop();
        }
        else if (res.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.ngxUiLoaderService.stop();
        }
        else if (res.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
          this.ngxUiLoaderService.stop();
        }
        else if (res.message == "not found") {
          this.swal.info('Data exist not exist');
          this.ngxUiLoaderService.stop();
        }
        else {
          (error) => {
            //  this.ngxUiLoaderService.stop();
          }
        }
      });
    this.ngxUiLoaderService.stop();
  }

  DeleteData() {
    var message = ""
    var title = "";

    // if (this.flag == 1) {
    //   message = "Un-archived successfully.";
    //   title = "you want to un-archive data."
    // }
    // else {
    message = "Archived successfully.";
    title = "you want to archive data."

    // }
    const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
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
          this.shipmasterService.archiveShipMaintenanceClassification(numSelected).subscribe(result => {
            this.selection = [];
            this.swal.success(message);
            this.loaddata(this.flag);
          })
        }
      })
    } else {
      this.swal.info('Select at least one row');
    }
  }
  UnArchiveData() {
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
    const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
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
          this.shipmasterService.UnArchiveShipMaintenanceClassification(numSelected).subscribe(result => {
            this.selection = [];
            this.swal.success(message);
            this.loaddata(this.flag);
          })

        }
      })

    } else {
      this.swal.info('Select at least one row')
    }


  }
  loaddata(status: number) {
    this.selection = [];
    this.shipmasterService.getShipmclassification(status, this.ShipMaintenanceId)
      .subscribe(response => {
        this.jobName = this.fm.jobName.value;
        this.flag = status;
        this.dataSource = response.data;
        this.pageTotalCsm = response.data.length;
      });
  }

  SubmitClassification(form: any) {
    if (this.ShipMaintenanceId == 0) {
      this.swal.error('Firstly please add (select) the maintenance ');
      return;
    }
    let formValues = form.value;
    formValues.maintenanceId = this.ShipMaintenanceId;

    this.ngxUiLoaderService.start();
    const fmdata = new FormData();
    fmdata.append('data', JSON.stringify(formValues));
    this.shipmasterService.addclassification(fmdata)
      .subscribe(res => {
        if (res.message == "data added") {
          this.swal.success('Added successfully.');
          this.ngxUiLoaderService.stop();
          this.loaddata(0);
          //this.clear();
        }
        else if (res.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.ngxUiLoaderService.stop();
          //this.clear(); this.loaddata(0);
        }
        else if (res.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
          this.ngxUiLoaderService.stop();
          this.loaddata(0);
        }
        else if (res.message == "not found") {
          this.swal.info('Data exist not exist');
          this.ngxUiLoaderService.stop();
          this.loaddata(0);
        }
        else {
        }
      });
    this.ngxUiLoaderService.stop();
  }

  close() {
    this.classificationfrm.reset();
    this.classificationfrm.controls.shipMaintenanceClassificationId.setValue(0);
    this.classificationfrm.controls.shipMaintenanceId.setValue(0);
    this.classificationfrm.controls.surveyId.setValue(0);
    this.classificationfrm.controls.csmJobIds.setValue('');
    (document.getElementById('collapse1') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
  }

  filterSpares(CSMJobs) {
    this.dataSourceCSM = this.csmJobs.filter(x => x.classificationId == CSMJobs);
  }
  loadCSMJobs() {
    this.pmsService.getClassificationSurveys(0)
      .subscribe(response => {
        this.csmJobs = response.data;
      });
  }

  closeModal() {
    this.clear();
    this.selectionCSM = [];
    this.dataSourceCSM = [];
    // this.spareParts=[];   
    $("#addModal").modal('hide');
  }

  clear() {
    this.classificationfrm.reset();
    this.classificationfrm.controls.shipMaintenanceClassificationId.setValue(0);
    this.classificationfrm.controls.classificationSocietyId.setValue('');
    this.classificationfrm.controls.surveyId.setValue(0);
  }

  Updatedata(id) {
    (document.getElementById('collapse1') as HTMLElement).classList.remove("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.add("show");
    this.shipmasterService.GetMaintenanceClassById(id)
      .subscribe((response) => {
        if (response.status) {
          this.pmsJobs = this.csmJobs.filter(x => x.surveyId == response.data.surveyId);
          this.classificationfrm.patchValue(response.data);
          this.pkey = response.data.shipMaintenanceClassificationId;
        }
        this.clearClassification()
      },

        (error) => {

        });
  }
  clearClassification() {
    this.classificationfrm.reset();
    this.classificationfrm.controls.shipMaintenanceClassificationId.setValue(0);
    this.classificationfrm.controls.shipMaintenanceId.setValue(0);
    this.classificationfrm.controls.surveyId.setValue(0);
    this.classificationfrm.controls.csmJobIds.setValue('');
  }

  SubmitClassificationLink(form: any) {
    const numSelected = this.dataSourceCSM.filter((val) => this.selectionCSM?.includes(val));
    if (this.ShipMaintenanceId == 0) {
      this.swal.error('Firstly please add (select) the maintenance ');
      return;
    }

    this.ngxUiLoaderService.start();

    const fmdata = new FormData();
    this.classificationfrm.controls.shipMaintenanceId.setValue(this.ShipMaintenanceId);
    this.classificationfrm.controls.csmJobIds.setValue(numSelected.map(x => x.surveyId).join(','));
    fmdata.append('data', JSON.stringify(this.classificationfrm.value));
    this.shipmasterService.addclassification(fmdata)
      .subscribe(res => {
        if (res.message == "data added") {
          this.swal.success('Added successfully.');
          this.ngxUiLoaderService.stop();
          this.loaddata(0);
          this.clear();
          this.closeModal();
        }
        else if (res.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.ngxUiLoaderService.stop();
          this.clear(); this.loaddata(0); this.closeModal();
        }
        else if (res.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data'); this.loaddata(0);
        }
        else if (res.message == "not found") {
          this.swal.info('Data exist not exist'); this.loaddata(0);
        }
        else {

        }
      });
    this.ngxUiLoaderService.stop();
  }

  loadsparesdata(status: number) {
    this.selectionspares = [];
    this.shipmasterService.getShipMaintenancesparesLink(status, this.ShipMaintenanceId)
      .subscribe(response => {
        this.flagSpare = status;
        this.sparesdataSource = response.data;
        this.sparePageTotal = response.data.length;
      });
  }

  Deletespares() {
    var message = ""
    var title = "";

    // if (this.flag == 1) {
    //   message = "Un-archived successfully.";
    //   title = "you want to un-archive data."
    // }
    // else {
    message = "Archived successfully.";
    title = "you want to archive data."

    // }
    const numSelected = this.sparesdataSource.filter((val) => this.selectionspares?.includes(val));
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
          this.shipmasterService.archiveShipMaintenancespares(numSelected).subscribe(result => {
            this.selectionspares = [];
            this.swal.success(message);
            this.loadsparesdata(this.flagSpare);
          })
        }
      })
    } else {
      this.swal.info('Select at least one row');
    }
  }
  UnArchivesparesData() {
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
    const numSelected = this.sparesdataSource.filter((val) => this.selectionspares?.includes(val));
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
          this.shipmasterService.UnArchiveShipMaintenancespares(numSelected).subscribe(result => {
            this.selectionspares = [];
            this.swal.success(message);
            this.loadsparesdata(this.flagSpare);
          })

        }
      })

    } else {
      this.swal.info('Select at least one row')
    }


  }
  submitspares() {
    const numSelected = this.dataSourceAss.filter((val) => this.selectionAss?.includes(val));
    if (numSelected.length <= 0 && this.sparefrm.controls.shipSpareLinkId.value <= 0) {
      this.swal.error('There is no spare selected');
      return;
    }

    const formData = new FormData();
    if (this.ShipMaintenanceId > 0) {
      this.sparefrm.controls.shipMaintenanceId.setValue(this.ShipMaintenanceId);
      if (this.sparefrm.controls.shipSpareLinkId.value == null) {
        this.sparefrm.controls.shipSpareLinkId.setValue(0);
      }
      if (this.sparefrm.controls.shipSpareId.value == null) {
        this.sparefrm.controls.shipSpareId.setValue(0);
      }

      this.sparefrm.controls.spareIds.setValue(numSelected.map(x => x.shipSpareId).join(','));
      //alert(this.sparefrm.controls.spareIds.value)
      formData.append('data', JSON.stringify(this.sparefrm.value));
      this.shipmasterService.addmaintenancespares(formData)
        .subscribe(res => {
          this.jobName = this.fm.jobName.value;
          if (res.message == "data added") {
            this.swal.success('Added successfully.');
            this.loadsparesdata(0);
            this.clearsparesfrm();
            this.closeModalAss();
            this.loadSpares();
          }
          else if (res.message == "updated") {
            this.swal.success('Data has been updated successfully.');
            this.loadsparesdata(0);
            this.clearsparesfrm();
            this.closeModalAss();
            this.loadSpares();
          }
          else if (res.message == "duplicate") {
            this.swal.info('Data already exist. Please enter new data');
          }
          else if (res.message == "not found") {
            this.swal.info('Data exist not exist');
          }
          else {

          }
        });
    }
  }
  clearsparesfrm() {
    this.SparesData = [];
    this.sparefrm.reset();
    this.sparefrm.controls.shipSpareLinkId.setValue(0);
    this.sparefrm.controls.shipSpareId.setValue(0);
  }
  closeModalAss() {
    this.clear();
    this.dataSourceAss = [];
    this.sparefrm.reset();
    this.sparefrm.controls.spareAssemblyId.setValue('');
    this.selectionAss = [];
    // this.spareParts=[];   
    $("#addModalAss").modal('hide');
  }

  fillspares() {
    this.pmsService.GetSpareList(0)
      .subscribe(response => {
        if (response.status) {
          this.sparelist = response.data;
        } else {
          this.sparelist = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  closeForm() {
    this.sparefrm.reset();
    this.sparefrm.controls.shipSpareLinkId.setValue(0);
    (document.getElementById('collapse2') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse2') as HTMLElement).classList.remove("show");
  }
  Updatedspares(id) {
    (document.getElementById('collapse2') as HTMLElement).classList.remove("collapse");
    (document.getElementById('collapse2') as HTMLElement).classList.add("show");
    this.shipmasterService.getMsparesbyid(id)
      .subscribe((response) => {
        if (response.status) {
          this.sparefrm.patchValue(response.data);
          this.pkey = response.data.spareLinkId;
        }
      },
        (error) => {

        });
  }

  loadSpares() {
    this.shipmasterService.GetJobSpareList(this.ShipMaintenanceId)
      .subscribe((response) => {
        if (response.status) {
          this.SparesData = response.data;
        } else {
          this.SparesData = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  loadSpareAssembly() {
    this.ngxUiLoaderService.start();
    this.shipmasterService.getspareAssembly(0)
      .subscribe((response) => {
        if (response.status) {
          this.spareAssemblies = response.data;

        } else {
          this.spareAssemblies = [];
        }
        this.ngxUiLoaderService.stop();
      },
        (error) => {
          console.log(error);
        })
  }
  filterSpareData(spareAssembly) {
    this.dataSourceAss = this.SparesData.filter(x => x.shipSpareAssemblyId == spareAssembly);
  }

  //#region  Attachments

  Deleteattachment() {
    var message = ""
    var title = "";

    // if (this.flag == 1) {
    //   message = "Un-archived successfully.";
    //   title = "you want to un-archive data."
    // }
    // else {
    message = "Archived successfully.";
    title = "you want to archive data."

    // }
    const numSelected = this.attachmentdataSource.filter((val) => this.selectionattachment?.includes(val));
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
          this.shipmasterService.archiveattachments(numSelected).subscribe(result => {
            this.selectionattachment = [];
            this.swal.success(message);
            this.loadattachment(this.flagAttach);
          })
        }
      })
    } else {
      this.swal.info('Select at least one row');
    }
  }
  UnArchiveDataachment() {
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

    const numSelected = this.attachmentdataSource.filter((val) => this.selectionattachment?.includes(val));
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
          this.shipmasterService.UnArchiveattachments(numSelected).subscribe(result => {
            this.selectionattachment = [];
            this.swal.success(message);
            this.loadattachment(this.flagAttach);
          })

        }
      })

    } else {
      this.swal.info('Select at least one row')
    }


  }
  loadattachment(status: number) {
    this.selectionattachment = [];
    this.shipmasterService.getmattachment(status, 'Ship Maintenance Master', this.ShipMaintenanceId)
      .subscribe(response => {
        this.flagAttach = status;
        this.attachmentdataSource = response.data;
        this.atttachmentTotal = response.total;
      });
    this.loadUser();
  }

  loadUser() {
    this.userManagementService.getLineManagers(0)
      .subscribe(response => {
        // console.log(response.data)
        this.userData = response.data;
      });
  }
  getUserName(userId) {
    var UserName = this.userData.filter(x => x.userId == userId);
    return UserName[0]?.firstName + ' ' + UserName[0]?.lastName;
  }
  addAttachmentCollapse() {
    this.attachmentfrm.controls.shipAttachmentId.setValue(0);
    this.attachmentfrm.controls.attachmentTypeId.setValue('');
    this.fileUrl = undefined;
    this.myFiles = []; this.listOfFiles = [];
  }
  submitattachmentfrm(form: any) {
    if (this.ShipMaintenanceId == 0) {
      this.swal.error('Firstly please add (select) the maintenance ');
      return;
    }
    if (this.myFiles.length === 0 && this.fileUrl == undefined) {
      this.swal.error('Firstly please add attachment ');
      return;
    }

    let formValues = form.value;
    formValues.maintenanceId = this.ShipMaintenanceId;
    this.ngxUiLoaderService.start();
    const fmdata = new FormData();
    fmdata.append('data', JSON.stringify(formValues));
    if (this.fileToUpload != null) {
      this.myFiles.forEach((f) => fmdata.append('attachment', f));
      //fmdata.append('attachment', this.myFiles);
    }
    this.shipmasterService.addattachment(fmdata)
      .subscribe(res => {
        if (res.message == "data added") {
          this.swal.success('Added successfully.');
          this.ngxUiLoaderService.stop();
          this.clearattachmentfrm();
          this.fileInput.nativeElement.value = null;
          this.loadattachment(0);
          this.myFiles.length === 0;
        }
        else if (res.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.ngxUiLoaderService.stop();
          this.clearattachmentfrm();
          this.fileInput.nativeElement.value = null;
          this.loadattachment(0);
          this.myFiles.length === 0;
        }
        else if (res.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
        }
        else if (res.message == "not found") {
          this.swal.info('Data exist not exist');
        }
        else {

        }
      });
    this.ngxUiLoaderService.stop();
  }
  clearattachmentfrm() {
    this.myFiles = [];
    this.myFiles.length === 0;
    this.fileList = [];
    this.fileList.length === 0;
    this.listOfFiles = [];
    this.listOfFiles.length === 0;
    this.attachmentfrm.controls.attachmentTypeId.setValue('');
    this.attachmentfrm.controls.description.setValue('');
    (document.getElementById('collapse3') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse3') as HTMLElement).classList.remove("show");
  }

  FileSelect(event) {

    if (event.target.files.length > 0) {
      const file = event.target.files[0];
      this.fileToUpload = file;
      this.FileName = file.name;
      for (var i = 0; i <= event.target.files.length - 1; i++) {
        this.myFiles.push(event.target.files[i]);
        var selectedFile = event.target.files[i];
        if (this.listOfFiles.indexOf(selectedFile.name) === -1) {
          this.listOfFiles.push(selectedFile);
          this.fileList.push(selectedFile);
        }

      }
    } else {
      this.FileName = "Choose file";
    }
  }


  Updatesttachment(id) {
    (document.getElementById('collapse3') as HTMLElement).classList.remove("collapse");
    (document.getElementById('collapse3') as HTMLElement).classList.add("show");
    this.shipmasterService.GetattachmentById(id)
      .subscribe((response) => {
        if (response.status) {
          this.attachmentfrm.patchValue(response.data);
          this.fileUrl = response.data.filePath;
          this.pkey = response.data.shipAttachmentId;
          // this.FileName = response.data.filename;
        }
      },
        (error) => {

        });
  }
  //#endregion

  //#region SafetyProcedure MultiSelect Drop


  loadEditShipProcedure(operationalProcedure) {
    this.shipmasterService.getOperatioalProceduresByVessel(0, this.VesselId)
      .subscribe(response => {
        if (response.status) {
          this.operationalProcData = response.data;
          var objOp = [];
          this.selectOperationalProc = [];
          if (operationalProcedure != '' && operationalProcedure != null) {
            objOp = operationalProcedure.split(',')
            this.selectedOperationalProc = operationalProcedure.split(',');
            objOp.forEach((item) => {
              this.selectOperationalProc.push(this.operationalProcData.filter(x => x.shipProcedureId == item));
            })
            const merge2 = this.selectOperationalProc.flat(1);
            this.selectOperationalProc = merge2;
          }

        }
        else {
          this.operationalProcData = [];
        }
      })



  }

  loadEditProcedure(safetyProcedure, operationalProcedure) {
    this.unitmasterService.getSafetyProcedures(0)
      .subscribe(response => {
        if (response.status) {
          
          this.safetyProcedureData = response.data;
          var objSafety = [];
          this.selectSafetyProc = [];
          if (safetyProcedure != '' && safetyProcedure != null) {
            objSafety = safetyProcedure.split(',')
            this.selectedSafetyProc = safetyProcedure.split(',');
            objSafety.forEach((item) => {
              this.selectSafetyProc.push(this.safetyProcedureData.filter(x => x.procedureId == item));
            })
            const merge1 = this.selectSafetyProc.flat(1);
            this.selectSafetyProc = merge1;
          }
          //#EndBind

        } else {
          this.safetyProcedureData = [];

        }
      },
        (error) => {
          console.log(error);
        })
  }


  loadEditShipReference(procedureReference) {
    this.shipmasterService.getMaintenanceReferencesByVessel(0, this.VesselId)
      .subscribe(response => {
        if (response.status) {
          this.procedureReferenceData = response.data;
          var objProcR = [];
          this.selectProcedureReference = [];
          if (procedureReference != '' && procedureReference != null) {
            objProcR = procedureReference.split(',')
            this.selectedProcedureReference = procedureReference.split(',');
            objProcR.forEach((item) => {
              this.selectProcedureReference.push(this.procedureReferenceData.filter(x => x.shipReferenceId == item));
            })
            const merge4 = this.selectProcedureReference.flat(1);
            this.selectProcedureReference = merge4;
          }

        }
        else {
          this.procedureReferenceData = [];
        }

      })
  }


  loadEditReference(documentReference, procedureReference) {
    this.unitmasterService.getDocumentReferences(0)
      .subscribe(response => {
        if (response.status) {
          // this.procedureReferenceData = response.data.filter(x => x.referenceType == 'Procedure');
          this.documentReferenceData = response.data;
          (document.getElementById('abc') as HTMLElement).focus();
          // bind operational multi secelection dropdown 
          var objDocR = [];
          this.selectDocumentReference = [];
          if (documentReference != '' && documentReference != null) {
            objDocR = documentReference.split(',')
            this.selectedOperationalProc = documentReference.split(',');
            objDocR.forEach((item) => {
              this.selectDocumentReference.push(this.documentReferenceData.filter(x => x.referenceId == item));
            })
            const merge3 = this.selectDocumentReference.flat(1);
            this.selectDocumentReference = merge3;
          }
          //#EndBind

          // bind operational multi secelection dropdown 

          // var objProcR = [];
          // this.selectProcedureReference = [];
          // if (procedureReference != '' && procedureReference != null) {
          //   objProcR = procedureReference.split(',')
          //   this.selectedProcedureReference = procedureReference.split(',');
          //   objProcR.forEach((item) => {
          //     this.selectProcedureReference.push(this.procedureReferenceData.filter(x => x.referenceId == item));
          //   })
          //   const merge4 = this.selectProcedureReference.flat(1);
          //   this.selectProcedureReference = merge4;
          // }
          //#EndBind


        } else {
          // this.procedureReferenceData = [];
          this.documentReferenceData = [];
          (document.getElementById('abc') as HTMLElement).focus();
        }
      },
        (error) => {
          console.log(error);
        })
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
    let isSelect = event.shipProcedureId;
    if (isSelect) {
      this.selectedOperationalProc.push(event.shipProcedureId);

    }
  }
  onProcedureOperationalSelectAll(event: any) {
    if (event)
      this.selectedOperationalProc = event.map((x: { shipProcedureId: any; }) => x.shipProcedureId);
  }

  onProcedureOperationalDeSelect(event: any) {
    let rindex = this.selectedOperationalProc.findIndex(shipProcedureId => shipProcedureId == event.shipProcedureId);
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
    let isSelect = event.shipReferenceId;
    if (isSelect) {
      this.selectedProcedureReference.push(event.shipReferenceId);

    }
  }
  onProcedureReferenceSelectAll(event: any) {
    if (event)
      this.selectedProcedureReference = event.map((x: { shipReferenceId: any; }) => x.shipReferenceId);
  }

  onProcedureReferenceDeSelect(event: any) {
    let rindex = this.selectedProcedureReference.findIndex(shipReferenceId => shipReferenceId == event.shipReferenceId);
    if (rindex != -1) {
      this.selectedProcedureReference.splice(rindex, 1)
    }
  }
  onProcedureReferenceDeSelectAll(event: any) {
    this.selectedProcedureReference.length = 0;
    // this.selectedCountries.splice(0, this.selectedCountries.length);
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

  removeSelectedFile(index) {
    // Delete the item from fileNames list
    this.listOfFiles.splice(index, 1);
    // delete file from FileList
    this.fileList.splice(index, 1);
  }
  //manual Window Period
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


  getDue(nextScheduleDate, estScheduleDate, freq, alternateFreq) {
    if (freq <= 0) {
      return estScheduleDate;
    }
    else if (alternateFreq <= 0) {
      return nextScheduleDate;
    }
    else if (freq <= 0 && alternateFreq <= 0) {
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

  //#endregion

  loadShipProcedure() {
    this.shipmasterService.getOperatioalProceduresByVessel(0, this.VesselId)
      .subscribe(response => {
        if (response.status) {
          this.operationalProcData = response.data;
        }
        else {
          this.operationalProcData = [];
        }
      })
  }
  // async loadShipProcedure(){
  //   await this.shipmasterService.getMaintenanceProceduresByVessel(0,this.VesselId)
  //   .subscribe(response => {
  //     if (response.status) {
  //       this.operationalProcData= response.data;
  //     }
  //     else {
  //       this.operationalProcData = [];
  //     }
  //   })
  // }

  loadShipProcedureReference() {
    this.shipmasterService.getMaintenanceReferencesByVessel(0, this.VesselId)
      .subscribe(response => {
        if (response.status) {
          this.procedureReferenceData = response.data;
        }
        else {
          this.procedureReferenceData = [];
        }
      })
  }

  loadProcedure() {
    this.unitmasterService.getSafetyProcedures(0)
      .subscribe(response => {
        if (response.status) {
          this.safetyProcedureData = response.data;
          // this.operationalProcData = response.data.filter(x => x.procedureType == 'Operational');


        } else {
          this.safetyProcedureData = [];
          // this.operationalProcData = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  loadReference() {
    this.unitmasterService.getDocumentReferences(0)
      .subscribe(response => {
        if (response.status) {
          this.documentReferenceData = response.data;
          (document.getElementById('abc') as HTMLElement).focus();
        } else {
          this.documentReferenceData = [];
          (document.getElementById('abc') as HTMLElement).focus();
        }
      },
        (error) => {
          console.log(error);
        })
  }

  //   loadProcedureReference() {
  //     this.unitmasterService.getProcedureReferences(0)
  //      .subscribe(response => {
  //        if (response.status) {
  //          this.procedureReferenceData = response.data;
  //          (document.getElementById('abc') as HTMLElement).focus();
  //        } else {
  //          this.procedureReferenceData = [];
  //          (document.getElementById('abc') as HTMLElement).focus();
  //        }
  //      },
  //        (error) => {
  //          console.log(error);
  //        })
  //  }
  onPageChange(event: any) {
    if (event == undefined) {

    }
    else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loadmaintenanceJobLink(this.flagComp);
    }
  }
  onPageChangeCSM(event: any) {
    if (event == undefined) {

    }
    else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loaddata(this.flag);
    }
  }
  onPageChangeSpare(event: any) {
    if (event == undefined) {

    }
    else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loadsparesdata(this.flagSpare);
    }
  }
  onPageChangeAttach(event: any) {
    if (event == undefined) {

    }
    else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loadattachment(this.flagAttach);
    }
  }
  getLink(Id) {
    return `${btoa(Id)}`;
  }


//#region Safety Procedure popup

openModalSafetyProcedure() {
    $("#openModalSafetyProcedure").modal('show');

const procedureIds = this.safetyProcedures
    .split(',')
    .map(id => Number(id.trim()));

  this.filteredSafetyProcedure = this.safetyProcedureData.filter(item =>
    procedureIds.includes(item.procedureId)
  );
  }


CloseSafetyProcedureModal(){
  this.filteredSafetyProcedure=[];
  $("#openModalSafetyProcedure").modal('hide');
}

openModalOperationalProcedure() {
    $("#openModalOperationalProcedure").modal('show');
const procedureIds = this.operationalProcedures
    .split(',')
    .map(id => Number(id.trim()));

  this.filteredOperationalProcedure = this.operationalProcData.filter(item =>
    procedureIds.includes(item.shipProcedureId)
  );
  }

CloseOperationalProcedureModal(){
  this.filteredOperationalProcedure=[];
  $("#openModalOperationalProcedure").modal('hide');
}

openModalScheduleReference() {
    $("#openModalScheduleReference").modal('show');
const procedureIds = this.procedureReferences
    .split(',')
    .map(id => Number(id.trim()));

  this.filteredScheduleReference = this.documentReferenceData.filter(item =>
    procedureIds.includes(item.referenceId)
  );
  }

CloseScheduleReferenceModal(){
  this.filteredScheduleReference=[];
  $("#openModalScheduleReference").modal('hide');
}


openModalProcedureReference() {
    $("#openModalProcedureReference").modal('show');
const procedureIds = this.documentReferences
    .split(',')
    .map(id => Number(id.trim()));
  this.filteredDocumentReference = this.procedureReferenceData.filter(item =>
    procedureIds.includes(item.shipReferenceId)
  );
  }

CloseProcedureReferenceModal(){
  this.filteredDocumentReference=[];
  $("#openModalProcedureReference").modal('hide');
}
formatRemarks(remarks: string): string {
  if (!remarks) return '';
  return remarks.replace(/\/\*-/g, '<br>');
}
//#endregion


}
