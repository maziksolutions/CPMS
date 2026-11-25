import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { DialogService } from 'primeng/dynamicdialog';
import { PaginatorState } from 'primeng/paginator';
import { finalize } from 'rxjs';
import { PageChangeEvent } from 'src/app/Pages/common/pagination/table-paginator/table-paginator.component';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { MachineryNavEnum, moduleEnum } from 'src/app/Pages/Shared/rights-enum';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { LibraryService } from 'src/app/services/library.service';
import { MachineryService } from 'src/app/services/machinery.service';
import { PmsgroupService } from 'src/app/services/pmsgroup.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
declare let $, Swal: any;
@Component({
  selector: 'app-add-component-machinery',
  templateUrl: './add-component-machinery.component.html',
  styleUrls: ['./add-component-machinery.component.css'],
  providers: [DialogService]
})
export class AddComponentMachineryComponent implements OnInit {
compRows: number = 200;
compPageNumber: number = 0;

  ComponentId: any; componentForm: FormGroup; componentName: any; isMultiSelectDisable: boolean;IsChildComponentDisable: boolean;
  rights: RightsModel; componentLibraries: any[]; makers: any[]; counterComponents: any[];
  componentSearchForm: FormGroup; rows: number = 200; pageNumber: number = 0; firstComponentLinked: number = 0;
  selection: any[]; componentFlag; dataSource: any[]; PageTotal2: any; page: number = 1;
  selectionComp: any[]; CompLinkForm: FormGroup; flag; searchForm: FormGroup; dataSourceComp: any[]; totalcomp: number;
  maintenanceSearchForm: FormGroup; maintenanceRows: number = 200; maintenancePageNumber: number = 0;
  firstMaintenanceLinked: number = 0; jobSelection: any[]; jobDataSource: any[]; jobFlag; PageTotalJob: any;
  JobLinkForm: FormGroup; selected: any[]; pkey: number = 0; spareRows: number = 200; spareFlag;
  jobRows: number = 200; dataSourceJobs: any[]; responsibilities: any[]; spareSearchForm: FormGroup;
  sparePageNumber: number = 0; firstSpareLinked: number = 0; spareSelection: any[]; spareDataSource: any[];
  PageTotalSpare: any; spareLinkForm: FormGroup; sparepkey: number = 0; spareAssemblyData: any[];
  selectedSpare: any[]; libComponentCode: string = ''; RunningHourstoggle: boolean = false;
safetyProcedureData:any;operationalProcData:any;documentReferenceData:any;procedureReferenceData:any;
selectSafetyProc: string[] = [];selectedSafetyProc: string[] = [];
dropdownSafetyProcedureSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
dropdownOperationalProcedureSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
selectOperationalProc: string[] = [];selectedOperationalProc: string[] = [];selectDocumentReference: string[] = [];
dropdownDocumentReferenceSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };selectedDocumentReference: string[] = [];selectProcedureReference: string[] = [];
  selectedProcedureReference: string[] = [];originalJobData: any = {}; originalSpareData: any = {};isFieldDisabled: { [key: string]: boolean } = {};
  dropdownProcedureReferenceSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
  constructor(private fb: FormBuilder, private route: ActivatedRoute,
    private exportExcelService: ExportExcelService, private router: Router, private userManagementService: UserManagementService, private machineryService: MachineryService, private unitService: UnitmasterService, private typeService: TypemasterService, private swal: SwalToastService, private loader: NgxUiLoaderService, private libraryService: LibraryService,) { }

  ngOnDestroy() {
    $('#componentMachinery').removeClass('active');
  }
  ngAfterViewInit() {
    setTimeout(() => {
      $('#componentMachinery').addClass('active');
    }, 500)
  }

  ngOnInit(): void {
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    };

    this.ComponentId = atob(this.route.snapshot.paramMap.get('id')!);
    this.componentForm = this.fb.group({
      macComponentId: [0],
      componentName: ['', [Validators.required]],
      componentCode: [''],
      libComponentId: ['', [Validators.required]],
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
      isSourceCounter: [''],
      isChildCounter: [''],
      sourceCounterId: [''],
      startupAverage: [''],
      entriestoCalculateRunningAverage: [''],
      isRunningHours: [''],
      benchMarkAverage: [''],
      longTimeNoEntry: [''],
      maximumPerDayAverageHrs: [''],
      maximumRHRCounterUpdate: ['']

    });
    this.componentSearchForm = this.fb.group({
      pageNumber: [''],
      // pageSize: [this.rows],
      pageSize: [this.compRows], 
      status: ['0'],
      keyword: [''],
      excel: [''],
      componentId: [this.ComponentId]
    });

    this.CompLinkForm = this.fb.group({
      componentMachineryLinkId: [0],
      parentComponentId: [''],
      childComponentId: ['0', [Validators.required]],
      componentIds: ['']
    });

    this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: ['']
    });
    this.maintenanceSearchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.maintenanceRows],
      status: ['0'],
      keyword: [''],
      excel: [''],
      componentId: [this.ComponentId]
    });

    this.spareSearchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.spareRows],
      status: ['0'],
      keyword: [''],
      excel: [''],
      componentId: [this.ComponentId]
    });



    this.JobLinkForm = this.fb.group({
      componentJobLinkMachineryId: [0],
      macComponentId: [''],
      macMaintenanceId: ['0', [Validators.required]],
      frequency: ['0'],
      frequencyType: [''],
      alternateFrequency: ['0'],
      alternateFrequencyType: [''],
      responsibilityId: ['0'],
      isCritical: [''],
      cmsId: [''],
      searchvalue: [''],
      windowStart: [''],
      windowEnd: [''],
      // initialFrequency: [''],
      // permitToWork: [''],
      // isPhotoMandatory: [''],
      // companyApproval: [''],
      // techForm: [''],
      // moc: [''],
      // isUnitBased: [''],
      // isConditionBased: [''],
      // riskAssessment: [''],
      // safetyChecklist: [''],
      // includeWindowAfter: [''],
      // safetyProcedureIds:[''],
      // operationalProcedureIds:[''],
      // scheduleReferenceIds:[''],
      // procedureReferenceIds:[''],
      overriddenColumns: ['']
    });

    this.spareLinkForm = this.fb.group({
      macComponentSpareId: [0],
      macComponentId: ['0'],
      macSpareId: ['0'],
      libSpareAssemblyId: ['0'],
      drawingNo: [''],
      partNo: [''],
      modelNo: [''],
      partPositionNumber: [''],
      isCritical: [''],
      isOwnerEssential: [''],
      accountCode: [''],
      minimumLevel: ['0'],
      makerId: ['0'],
      searchSparevalue: [''],
      overriddenColumns: ['']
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



    this.loadRights();
    this.loadLibrarycomponent();
    this.loadMakers();
    this.loadCounterComponents();

    if (parseInt(this.ComponentId) > 0) {

      this.UpdateComponentData(this.ComponentId);
      this.loadComponentLink(0);
    }

  }

  get fm() { return this.componentForm.controls };
  get csfm() { return this.componentSearchForm.controls };
  get msfm() { return this.maintenanceSearchForm.controls };
  get ssfm() { return this.spareSearchForm.controls };
  get clfm() { return this.CompLinkForm.controls };
  get jlfm() { return this.JobLinkForm.controls };
  get sfm() { return this.searchForm.controls };
  get slfm() { return this.spareLinkForm.controls };



    tabSelect(tab) {
      // if (tab == 'tab1') {
      //   this.UpdateComponentData(this.ComponentId);

      // }
      if (tab == 'tab2') {
        this.loadComponentLink(0);
      }
      if (tab == 'tab3') {
        this.loadJobLink(0);
        this.loadResponsibility();
        this.loadSafetyProcedure();
    this.loadOperationalProcedure();
    this.loadScheduleReference();
    this.loadProcedureReference();
      }
      if (tab == 'tab4') {
        this.loadSpareLink(0);
        this.getSpareAssembly();
      }
    }

  loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, MachineryNavEnum.ComponentMachinery).subscribe((response) => {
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

  UpdateComponentData(id) {
    this.machineryService.GetComponentMachineryById(id)
      .subscribe((response) => {
        if (response.status) {
          this.componentForm.patchValue(response.data);
          this.componentName = this.componentForm.controls.componentName.value;
          this.getLibComponentCode(id);
          setTimeout(() => {
            this.cancelEditComponent();
          }, 0);
        }
      },
        (error) => {

        });
  }

  getLibComponentCode(id) {
    this.machineryService.GetComponentLibCode(id)
      .subscribe((response) => {
        if (response.status) {
          if (response.data.libComponentCode == undefined) {
            this.libComponentCode = '';
          }
          this.libComponentCode = response.data.libComponentCode;
          this.componentForm.controls.componentCode.setValue(response.data.libComponentCode);
          this.fm.componentCode.setValue(response.data.libComponentCode);
          // this.componentForm.patchValue(response.data);
          // this.cancelEditComponent();
          // this.componentName = this.componentForm.controls.componentName.value;

        }
      },
        (error) => {

        });
  }


  cancelEditComponent() {
    this.isMultiSelectDisable = true;
    this.IsChildComponentDisable = true;
    $("#tab1 :input").prop("disabled", true);
    $("#btnSubmit").attr("disabled", false);
    $("#btnEdit").attr("disabled", false);
    $("#btnEdit").show();
    $("#btnSubmit").hide();
  }
  editComponent() {
    if(this.ComponentId>0){
      this.IsChildComponentDisable = true;
    }
    else{
      this.IsChildComponentDisable = false;
    }
    this.isMultiSelectDisable = false;
    $("#tab1 :input").attr("disabled", false);
    $("#btnSubmit").attr("disabled", false);
    $("#btnEdit").attr("disabled", false);
    $("#btnSubmit").show();
    $("#btnEdit").hide();
  }
  onSubmit() {
    this.loader.start();
    const formData = new FormData();

if(this.ComponentId==0){
  this.libComponentCode = this.componentForm.controls.componentCode.value;
}
    if (this.ComponentId > 0)
      this.componentForm.controls.macComponentId.setValue(this.ComponentId);
    formData.append('data', JSON.stringify(this.componentForm.value));

    this.componentForm.controls.macComponentId.setValue(this.ComponentId);


    this.machineryService.AddComponentMachinery(formData)
      .subscribe(data => {
        this.componentName = this.fm.componentName.value;
        if (data.message == "data added") {
          this.swal.success('Added successfully.');
          this.loader.stop();
          this.ComponentId = data.componentId;
          this.getLibComponentCode(data.componentId);
          this.cancelEditComponent();
        }

        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.loader.stop();
          this.ComponentId = data.componentId;
          this.cancelEditComponent();
        }
        else if (data.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
          this.loader.stop();
        }
        else if (data.message == "not found") {
          this.swal.info('Data exist not exist');
          this.loader.stop();
        }
        else {
          (error) => {
            //  this.loader.stop();
          }
        }
      });
    this.loader.stop();
  }

  loadLibrarycomponent() {
    this.libraryService.getComponentLibraries(0)
      .subscribe((response) => {
        if (response.status) {
          this.componentLibraries = response.data;
        } else {
          this.componentLibraries = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  loadMakers() {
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

  loadCounterComponents() {
    this.machineryService.getComponentsMachineries(0)
      .subscribe((response) => {
        if (response.status) {

          if (parseInt(this.ComponentId) > 0) {

            this.counterComponents = response.data.filter(x => x.isSourceCounter == true && x.macComponentId != this.ComponentId);
          }
          else {
            this.counterComponents = response.data.filter(x => x.isSourceCounter == true);
          }
        } else {
          this.counterComponents = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  getLink(Id) {
    return `${btoa(Id)}`;
  }

  //#region  linked Component

  loadDataComponentLinkToStatus(value: number) {
    this.pageNumber = 0;
    this.firstComponentLinked = 0;
    this.loadComponentLink(value);
  }

  loadComponentLink(status) {
    this.selection = [];
    // this.csfm.pageNumber.setValue(this.pageNumber);
    // this.csfm.pageSize.setValue(this.rows);
    this.csfm.pageNumber.setValue(this.compPageNumber);
this.csfm.pageSize.setValue(this.compRows);
    this.csfm.excel.setValue('False');
    this.loader.start('comp');
    this.machineryService.GetComponentMachineryLinksByDTO(this.componentSearchForm.value)
      .pipe(finalize(() => this.loader.stop('comp')))
      .subscribe({
      next: (response) => {
        this.componentFlag = status;
        this.dataSource = response.data;
        this.PageTotal2 = response.total;
        if (response.total == 0) {
          this.firstComponentLinked = 0;                // was -1
        }
      },
      error: () => {
        this.dataSource = [];
        this.PageTotal2 = 0;
      }
    });
}

  applyComponentLinksFilter() {
    this.page = 1; this.pageNumber = 0;
    this.loadComponentLink(this.componentFlag);
  }
  clearComponentSearchInput() {
    this.csfm.keyword.setValue('');
    this.applyComponentLinksFilter()
  }

  closeCompModal() {
    // this.clear();
    this.selectionComp = [];
    $("#addCompModal").modal('hide');
    this.clearSearchInputComp();
    this.closeComponent();
  }

  clear() {
    this.dataSource = [];
    // this.spareLinkForm.reset();
    // this.spareLinkForm.controls.componentSpareId.setValue(0);
    // this.spareLinkForm.controls.spareAssemblyId.setValue('');
  }

  closeComponent() {
    this.CompLinkForm.reset();
    this.CompLinkForm.controls.componentMachineryLinkId.setValue(0);
  }


  DeleteComponentLink() {
    var message = ""
    var title = "";

    // if (this.componentFlag == 1) {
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
          this.machineryService.ArchiveComponentMachineryLink(numSelected).subscribe(result => {
            this.selection = [];
            this.swal.success(message);
            this.loadComponentLink(this.componentFlag);
          })
        }
      })
    } else {
      this.swal.info('Select at least one row');
    }
  }

  UnArchiveComponentLinkData() {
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
          this.machineryService.UnArchiveComponentMachineryLink(numSelected).subscribe(result => {
            this.selection = [];
            this.swal.success(message);
            this.loadComponentLink(this.flag);
          })

        }
      })

    } else {
      this.swal.info('Select at least one row')
    }


  }

  generateLinkExcel() {
    this.csfm.pageNumber.setValue(this.pageNumber);
    this.csfm.pageSize.setValue(this.rows);
    this.csfm.excel.setValue('True');
    this.machineryService.GetComponentMachineryLinksByDTO(this.componentSearchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0)
          this.swal.info('No data to Export');
        else
          this.exportAsXLSXLink(JSON.parse(JSON.stringify(response.data)));

      });
  }
  exportAsXLSXLink(data: any[]): void {
    data = data.map(item => ({
      componentName: item.childComponentName, componentCode: item.childComponentCode, Maker: item.makerName
    }));
    this.exportExcelService.exportAsExcelFile(data, 'Component Machinery Linking', 'Linked Component Machinery:' + this.componentName);
  }

  filteredData() {
    this.selectionComp = [];
    this.page = 1; this.pageNumber = 0;
    this.loadComponentList();
  }

  loadComponentList() {
    if (this.sfm.keyword.value == '' || this.sfm.keyword.value == null) {
      this.totalcomp = 0;
      this.dataSourceComp = [];
      return;
    }
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.machineryService.GetComponentsMachinery(this.searchForm.getRawValue())
      .subscribe((response) => {
        if (response.status) {
          this.dataSourceComp = response.data.filter(x => x.macComponentId != this.ComponentId && !this.dataSource.some(y => y.childComponentId === x.macComponentId));
          this.totalcomp = this.dataSourceComp.length;

        }
        else {

          this.dataSourceComp = [];
        }
      },
        (error) => {

        });
  }
  clearSearchInputComp() {
    this.sfm.keyword.setValue('');
    this.dataSourceComp = [];
    // this.filteredData()
    this.totalcomp = 0;
  }


  onComponentLinkSubmit() {
    const numSelected = this.dataSourceComp.filter((val) => this.selectionComp?.includes(val));
    if (numSelected.length <= 0) {
      this.swal.error('There is no child component selected');
      return;
    }
    this.loader.start();
    const formData = new FormData();
    if (this.ComponentId > 0) {
      this.CompLinkForm.controls.parentComponentId.setValue(this.ComponentId);

      if (this.CompLinkForm.controls.childComponentId.value == null || this.CompLinkForm.controls.childComponentId.value == undefined) {
        this.CompLinkForm.controls.childComponentId.setValue(0);
      }
      this.CompLinkForm.controls.componentIds.setValue(numSelected.map(x => x.macComponentId).join(','));
      formData.append('data', JSON.stringify(this.CompLinkForm.value));
      this.machineryService.AddComponentMachineryLink(formData)
        .subscribe(data => {
          if (data.message == "data added") {
            this.swal.success('Added successfully.');
            this.loader.stop();
            this.clearLink();
            this.closeCompModal();
            this.loadComponentLink(this.componentFlag);
          }
          else if (data.message == "updated") {
            this.swal.success('Data has been updated successfully.');
            this.loader.stop();
            this.clearLink();
            this.closeCompModal();
            this.loadComponentLink(this.componentFlag);
          }
          else if (data.message == "duplicate") {
            this.swal.info('Data already exist. Please enter new data');
            this.loader.stop();
            this.loadComponentLink(this.componentFlag);
          }
          else if (data.message == "not found") {
            this.swal.info('Data exist not exist');
            this.loader.stop();
            this.loadComponentLink(this.componentFlag);
          }
          else {
            (error) => {
              //  this.loader.stop();
            }
          }
        });
      this.loader.stop();
    }
  }

  clearLink() {
    // this.CompLinkForm.reset();
    this.CompLinkForm.controls.componentMachineryLinkId.setValue(0);
  }

  onPageChangeComp(event: PageChangeEvent) {
  if (event == undefined) return;
  this.firstComponentLinked = event.first;   // moved here from onChangePageComponentLink
   this.compRows = event.rows;              // not this.rows
  this.compPageNumber = event.page;        // not this.pageNumber
  this.loadComponentLink(this.componentFlag);
}

  // onPageChangeComp(event: any) {
  //   if (event == undefined) {

  //   }
  //   else {
  //     this.rows = event.rows;
  //     this.pageNumber = event.page;
  //     this.loadComponentLink(this.componentFlag);
  //   }
  // }

  // onChangePageComponentLink(event: PaginatorState) {
  //   this.firstComponentLinked = event.first ?? 0;
  // }

  //#endregion



  //#region  Linked Maintenance

  loadDataJobLinkToStatus(value: number) {
    this.maintenancePageNumber = 0;
    this.firstMaintenanceLinked = 0;
    this.loadJobLink(value);
  }

  loadJobLink(status) {
    this.jobSelection = [];
    this.msfm.pageNumber.setValue(this.maintenancePageNumber);
    this.msfm.pageSize.setValue(this.maintenanceRows);
    this.csfm.excel.setValue('False');
    this.loader.start('job');
    this.machineryService.GetComponentJobMachineryLinks(this.maintenanceSearchForm.value)
    .pipe(finalize(() => this.loader.stop('job')))
      .subscribe({
      next: (response) => {
        this.jobFlag = status;
        this.jobDataSource = response.data;
        this.PageTotalJob = response.total;

        if (response.total == 0) {
          // this.firstMaintenanceLinked = -1;
          this.firstMaintenanceLinked = 0;  
        }
      },
        error: (error) => {
        console.log(error);
        this.jobDataSource = [];
        this.PageTotalJob = 0;
      }
    });
}

  onPageChangeCompJob(event: PageChangeEvent) {
  if (event == undefined) return;
  this.firstMaintenanceLinked = event.first;     // moved here
  this.maintenanceRows = event.rows;
  this.maintenancePageNumber = event.page;
  this.loadJobLink(this.jobFlag);
  }

  // onPageChangeCompJob(event: any) {
  //   if (event == undefined) {

  //   }
  //   else {
  //     this.maintenanceRows = event.rows;
  //     this.maintenancePageNumber = event.page;
  //     this.loadJobLink(this.jobFlag);
  //   }
  // }
  // onChangePageComponentJobLink(event: PaginatorState) {
  //   this.firstMaintenanceLinked = event.first ?? 0;
  // }



  applyComponentJobLinksFilter() {
    this.maintenancePageNumber = 0;
    this.loadJobLink(this.jobFlag);
  }
  clearComponentJobSearchInput() {
    this.msfm.keyword.setValue('');
    this.applyComponentJobLinksFilter();
  }

  closeJobModal() {
    // this.clear();
     $("#addJobModal").modal('hide');
    this.clearSearchInputComp();
    this.closeJob();

  }
openJobModal(){
     this.closeJob();
     this.JobLinkForm.enable();
  this.isFieldDisabled = {};
}
  DeleteJobLink() {
    var message = ""
    var title = "";

    // if (this.componentFlag == 1) {
    //   message = "Un-archived successfully.";
    //   title = "you want to un-archive data."
    // }
    // else {
    message = "Archived successfully.";
    title = "you want to archive data."
    // }
    const numSelected = this.jobDataSource.filter((val) => this.jobSelection?.includes(val));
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
          this.machineryService.ArchiveComponentJobLinkMachinery(numSelected).subscribe(result => {
            this.selection = [];
            this.swal.success(message);
            this.loadJobLink(this.jobFlag);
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
    const numSelected = this.jobDataSource.filter((val) => this.jobSelection?.includes(val));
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
          this.machineryService.UnArchiveComponentJobLinkMachinery(numSelected).subscribe(result => {
            this.selection = [];
            this.swal.success(message);
            this.loadJobLink(this.jobFlag);
          })

        }
      })

    } else {
      this.swal.info('Select at least one row')
    }


  }

  generateComponentJobLinkExcel() {
    this.msfm.pageNumber.setValue(this.maintenancePageNumber);
    this.msfm.pageSize.setValue(this.maintenanceRows);
    this.msfm.excel.setValue('True');
    this.machineryService.GetComponentJobMachineryLinks(this.maintenanceSearchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0)
          this.swal.info('No data to Export');
        else
          this.exportAsXLSXComponentJobLink(JSON.parse(JSON.stringify(response.data)));

      });
  }
  exportAsXLSXComponentJobLink(data: any[]): void {
    data = data.map(item => ({
      componentName: item.componentName, JobName: item.jobName, JobCode: item.jobCode, Responsibility: item.positionName,
    }));
    this.exportExcelService.exportAsExcelFile(data, 'Component Job Machinery Linking', 'Linked Component Job Machinery:' + this.componentName);
  }



  onComponentJobLinkSubmit(form: any) {    
    this.loader.start();
    if (this.ComponentId > 0) {
      this.JobLinkForm.controls.macComponentId.setValue(this.ComponentId);
    let formValues = this.JobLinkForm.getRawValue();
    // let formValues = this.JobLinkForm.value;
    // formValues.safetyProcedureIds = this.selectedSafetyProc.join(',');
    // formValues.operationalProcedureIds = this.selectedOperationalProc.join(',');
    // formValues.scheduleReferenceIds = this.selectedDocumentReference.join(',');
    // formValues.procedureReferenceIds = this.selectedProcedureReference.join(',');




    if (this.JobLinkForm.controls.componentJobLinkMachineryId.value > 0) {
      const ignoredControls = ['componentJobLinkMachineryId', 'macComponentId', 'searchvalue', 'overriddenColumns'];
      const changedColumns: string[] = [];

      // Backend table mapping ke liye mapping dictionary
      const columnMapping: { [key: string]: string } = {
        macMaintenanceId: 'MacMaintenanceId',
        frequency: 'Frequency',
        frequencyType: 'FrequencyType',
        alternateFrequency: 'AlternateFrequency',
        alternateFrequencyType: 'AlternateFrequencyType',
        responsibilityId: 'ResponsibilityId',
        isCritical: 'IsCritical',
        cmsId: 'CMSId',
        initialFrequency: 'InitialFrequency',
        permitToWork: 'PermitToWork',
        isPhotoMandatory: 'IsPhotoMandatory',
        companyApproval: 'CompanyApproval',
        techForm: 'TechForm',
        moc: 'MOC',
        isUnitBased: 'IsUnitBased',
        isConditionBased: 'IsConditionBased',
        riskAssessment: 'RiskAssessment',
        safetyChecklist: 'SafetyChecklist',
        windowStart: 'WindowStart',
        windowEnd: 'WindowEnd',
        includeWindowAfter: 'IncludeWindowAfter',
        safetyProcedureIds: 'SafetyProcedureIds',
        operationalProcedureIds: 'OperationalProcedureIds',
        scheduleReferenceIds: 'ScheduleReferenceIds',
        procedureReferenceIds: 'ProcedureReferenceIds'
      };

      Object.keys(columnMapping).forEach(key => {
        if (!ignoredControls.includes(key)) {
          let origVal = this.originalJobData[key] ?? '';
          let currVal = formValues[key] ?? '';

          // Number ya boolean type normalize karke compare karein
          if (String(origVal).trim() !== String(currVal).trim()) {
            changedColumns.push(columnMapping[key]);
          }
        }
      });

      formValues.overriddenColumns = changedColumns.join(',');
      this.JobLinkForm.controls.overriddenColumns.setValue(formValues.overriddenColumns);
    }

const fmdata = new FormData();
    fmdata.append('data', JSON.stringify(formValues));
    // this.shipmasterService.AddShipMaintenanceMaster(fmdata)

      this.machineryService.AddComponentJobLinkMachinery(fmdata)
        .subscribe(data => {
          if (data.message == "data added") {
            this.swal.success('Added successfully.');
            this.loader.stop();
            this.clearLink(); 
            this.closeJobModal();
            this.loadJobLink(0);
            
          }
          else if (data.message == "updated") {
            this.swal.success('Data has been updated successfully.');
            this.loader.stop();
            this.clearLink();
            this.closeJobModal();
            this.loadJobLink(0);
          }
          else if (data.message == "duplicate") {
            this.swal.info('Data already exist. Please enter new data');
            this.loader.stop();
            this.loadJobLink(0);
          }
          else if (data.message == "not found") {
            this.swal.info('Data exist not exist');
            this.loader.stop();
            this.loadJobLink(0);
          }
          else {
            (error) => {
              //  this.loader.stop();
            }
          }
        });
      this.loader.stop();
    }
  }


  clearJobLink() {
    // this.CompLinkForm.reset();
    this.JobLinkForm.controls.componentJobLinkMachineryId.setValue(0);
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

  getEngPosts(job) {
    this.JobLinkForm.controls.macMaintenanceId.setValue(job.macMaintenanceId);
  }

  search($event: any) {

    this.machineryService.loadautoJobdata($event.query).subscribe(
      (response) => {
        this.selected = response.filter(x => !this.jobDataSource.some(y => y.macMaintenanceId === x.macMaintenanceId));
      }
    );
  }

  UpdateJobdata(id) {
    this.machineryService.getComponentJobLinkMachineryById(id)
      .subscribe((response) => {
        if (response.status) {
          this.JobLinkForm.patchValue(response.data);
          this.JobLinkForm.controls['searchvalue'].disable();
          this.getJobName(response.data.macMaintenanceId);
          this.pkey = response.data.componentJobLinkMachineryId;
          // this.applyOverriddenDisabledFields(response.data.overriddenColumns);
let original = { ...this.JobLinkForm.getRawValue() };
this.originalJobData = JSON.parse(JSON.stringify(original));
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
         else {
          this.safetyProcedureData = [];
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
        else {
          this.operationalProcData = [];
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

          $("#addJobModal").modal('show');
        }
      },
        (error) => {

        });
  }


  closeJob() {
    this.JobLinkForm.reset();
    this.originalJobData = {};
    this.JobLinkForm.enable();
    this.isFieldDisabled = {};
    this.JobLinkForm.controls.componentJobLinkMachineryId.setValue(0);
    this.jlfm.macComponentId.setValue('');
    // this.jlfm.libMaintenanceId.setValue('0');
    this.jlfm.frequency.setValue('0');
    this.jlfm.frequencyType.setValue('');
    this.jlfm.alternateFrequency.setValue('0');
    this.jlfm.alternateFrequencyType.setValue('');
    this.jlfm.responsibilityId.setValue('0');
    this.jlfm.isCritical.setValue('');
    this.jlfm.cmsId.setValue('');
    this.jlfm.initialFrequency.setValue('');
    this.jlfm.permitToWork.setValue('');
    this.jlfm.isPhotoMandatory.setValue('');
    this.jlfm.companyApproval.setValue('');
    this.jlfm.techForm.setValue('');
    this.jlfm.moc.setValue('');
    this.jlfm.overriddenColumns.setValue('');
    this.jlfm.isUnitBased.setValue('');
    this.jlfm.isConditionBased.setValue('');
    this.jlfm.riskAssessment.setValue('');
    this.jlfm.safetyChecklist.setValue('');
    this.jlfm.searchvalue.setValue('');

  }

  getJobName(id) {
    this.machineryService.GetMaintenanceMachineryById(id)
      .subscribe((response) => {
        if (response.status) {
          this.jlfm.searchvalue.setValue(response.data.jobName);
        }
      },
        (error) => {

        });
  }

  //#endregion



  //#region  Spares

  loadDataSpareLinkToStatus(value: number) {
    this.sparePageNumber = 0;
    this.firstSpareLinked = 0;
    this.loadSpareLink(value);
  }

  applyComponentSpareLinksFilter() {
    this.sparePageNumber = 0;
    this.loadSpareLink(this.spareFlag);
  }

  clearComponentSpareSearchInput() {
    this.ssfm.keyword.setValue('');
    this.applyComponentSpareLinksFilter();
  }


  // onPageChangeCompSpare(event: any) {
  //   if (event == undefined) {

  //   }
  //   else {
  //     this.spareRows = event.rows;
  //     this.sparePageNumber = event.page;
  //     this.loadSpareLink(this.spareFlag);
  //   }
  // }

  // onChangePageComponentSpareLink(event: PaginatorState) {
  //   this.firstSpareLinked = event.first ?? 0;
  // }

  onPageChangeCompSpare(event: PageChangeEvent) {
    if (event == undefined) return;
    this.firstSpareLinked = event.first;
    this.spareRows = event.rows;
    this.sparePageNumber = event.page;     // use your real spare page number field
    this.loadSpareLink(this.spareFlag);    // use your real load method and flag
  }

  loadSpareLink(status) {
    this.spareSelection = [];
    this.ssfm.pageNumber.setValue(this.sparePageNumber);
    this.ssfm.pageSize.setValue(this.spareRows);
    this.ssfm.excel.setValue('False');
    this.loader.start('spare');
    this.machineryService.GetComponentSpareMachineryLinks(this.spareSearchForm.value)
    .pipe(finalize(() => this.loader.stop('spare')))
      .subscribe({
      next: (response) => {
        this.spareFlag = status;
        this.spareDataSource = response.data;
        this.PageTotalSpare = response.total;
        if (response.total == 0) {
          this.firstSpareLinked = -1;
        }
      },
      error: () => {
        this.spareDataSource = [];
        this.PageTotalSpare = 0;
      }
    });
}

  closeSpareModal() {
    // this.clear();
    $("#addSpareModal").modal('hide');
    this.closeSpare();
  }
  closeSpare() {
    this.spareLinkForm.reset();
    this.originalSpareData = {};
    this.spareLinkForm.controls.macComponentSpareId.setValue(0);
    this.slfm.searchSparevalue.setValue('');
    this.slfm.macComponentId.setValue('0');
    this.slfm.macSpareId.setValue('0');
    this.slfm.libSpareAssemblyId.setValue('0');
    this.slfm.drawingNo.setValue('');
    this.slfm.partNo.setValue('');
    this.slfm.modelNo.setValue('');
    this.slfm.partPositionNumber.setValue('');
    this.slfm.isCritical.setValue('');
    this.slfm.isOwnerEssential.setValue('');
    this.slfm.accountCode.setValue('');
    this.slfm.minimumLevel.setValue('0');
    this.slfm.makerId.setValue('0');

  }


  DeleteSpareLink() {
    var message = ""
    var title = "";

    // if (this.componentFlag == 1) {
    //   message = "Un-archived successfully.";
    //   title = "you want to un-archive data."
    // }
    // else {
    message = "Archived successfully.";
    title = "you want to archive data."
    // }
    const numSelected = this.spareDataSource.filter((val) => this.spareSelection?.includes(val));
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
          this.machineryService.ArchiveComponentSpareLinkMachinery(numSelected).subscribe(result => {
            this.spareSelection = [];
            this.swal.success(message);
            this.loadSpareLink(this.spareFlag);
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
    const numSelected = this.spareDataSource.filter((val) => this.spareSelection?.includes(val));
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
          this.machineryService.UnArchiveComponentSpareLinkMachinery(numSelected).subscribe(result => {
            this.spareSelection = [];
            this.swal.success(message);
            this.loadSpareLink(this.spareFlag);
          })

        }
      })

    } else {
      this.swal.info('Select at least one row')
    }


  }

  generateComponentSpareLinkExcel() {
    this.ssfm.pageNumber.setValue(this.sparePageNumber);
    this.ssfm.pageSize.setValue(this.spareRows);
    this.ssfm.excel.setValue('True');
    this.machineryService.GetComponentSpareMachineryLinks(this.spareSearchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0)
          this.swal.info('No data to Export');
        else
          this.exportAsXLSXComponentSpareLink(JSON.parse(JSON.stringify(response.data)));

      });
  }
  exportAsXLSXComponentSpareLink(data: any[]): void {
    data = data.map(item => ({
      componentName: item.componentName, InventoryName: item.inventoryName, SpareAssembly: item.spareAssembly, PartNo: item.partNo,
    }));
    this.exportExcelService.exportAsExcelFile(data, 'Component Spare Machinery Linking', 'Linked Component Spare Machinery:' + this.componentName);
  }


  UpdateSparedata(id) {
  this.machineryService.getComponentSpareLinkMachineryById(id)
    .subscribe((response) => {
      if (response.status) {
        this.spareLinkForm.patchValue(response.data);
        this.spareLinkForm.controls['searchSparevalue'].disable();
        this.getSpareName(response.data.macSpareId);
        this.sparepkey = response.data.macComponentSpareId;
        const original = {
          ...this.spareLinkForm.getRawValue()
        };
        this.originalSpareData = JSON.parse(
          JSON.stringify(original)
        );
        $("#addSpareModal").modal('show');
      }
    },
    (error) => {
      console.error('Error loading spare data:', error);
    });
}

  onComponentSpareLinkSubmit(form: any) {
    this.loader.start();
    if (this.ComponentId > 0) {
      this.spareLinkForm.controls.macComponentId.setValue(this.ComponentId);
      let formValues = this.spareLinkForm.getRawValue();

      if (this.spareLinkForm.controls.makerId.value == 0) {
        this.spareLinkForm.controls.makerId.setValue(null);
      }

      if(this.spareLinkForm.controls.macComponentSpareId.value > 0) {
        const ignoredControls = ['MacComponentSpareId', 'macComponentId', 'searchvalue', 'overriddenColumns'];
        const changedColumns: string[] = [];

        // Backend table mapping ke liye mapping dictionary
        const ColumnMapping: { [key: string]: string } = {
        macComponentSpareId: 'MacComponentSpareId',
        macComponentId: 'MacComponentId',
        macSpareId: 'MacSpareId',
        libSpareAssemblyId: 'LibSpareAssemblyId',
        inventoryName: 'InventoryName',
        drawingNo: 'DrawingNo',
        partNo: 'PartNo',
        modelNo: 'ModelNo',
        partPositionNumber: 'PartPositionNumber',
        accountCode: 'AccountCode',
        isCritical: 'IsCritical',
        isOwnerEssential: 'IsOwnerEssential',
        makerId: 'MakerId',
      };

      Object.keys(ColumnMapping).forEach(key => {
        if(!ignoredControls.includes(key)) {
          let orginalValue = this.originalSpareData[key] ?? '';
          let currentValue = formValues[key] ?? '';

           // Number ya boolean type normalize karke compare karein
          if (String(orginalValue).trim() !== String(currentValue).trim()) {
            changedColumns.push(ColumnMapping[key]);
        }
      }});

      formValues.overriddenColumns = changedColumns.join(',');
      this.spareLinkForm.controls.overriddenColumns.setValue(formValues.overriddenColumns);
    }

    

      this.machineryService.AddComponentSpareLinkMachinery(form.value)
        .subscribe(data => {
          if (data.message == "data added") {
            this.swal.success('Added successfully.');
            this.loader.stop();
            this.clearLink();
            this.closeSpareModal();
            this.loadSpareLink(0);
          }
          else if (data.message == "updated") {
            this.swal.success('Data has been updated successfully.');
            this.loader.stop();
            this.clearLink();
            this.closeSpareModal();
            this.loadSpareLink(0);
          }
          else if (data.message == "duplicate") {
            this.swal.info('Data already exist. Please enter new data');
            this.loader.stop();
            this.loadSpareLink(0);
          }
          else if (data.message == "not found") {
            this.swal.info('Data exist not exist');
            this.loader.stop();
            this.loadSpareLink(0);
          }
          else {
            (error) => {
              //  this.loader.stop();
            }
          }
        });
      this.loader.stop();
    }
  }

  getSpares(job) {
    this.spareLinkForm.controls.macSpareId.setValue(job.macSpareId);
  }

  searchSpare($event: any) {

    this.machineryService.loadautoSparedata($event.query).subscribe(
      (response) => {
        this.selectedSpare = response.filter(x =>
          !this.spareDataSource.some(y => y.macSpareId === x.macSpareId));
      }
    );
  }

  getSpareName(id) {
    this.machineryService.GetSpareMachineryById(id)
      .subscribe((response) => {
        if (response.status) {
          this.slfm.searchSparevalue.setValue(response.data.inventoryName);
        }
      },
        (error) => {

        });
  }

  getSpareAssembly() {
    this.libraryService.getSpareAssemblies(0)
      .subscribe((response) => {
        if (response.status) {
          this.spareAssemblyData = response.data
        } else {
          this.spareAssemblyData = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  //#endregion

  //#region  Multi Select Dropdown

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
  //#endregion

fillComponentCode(id){
this.machineryService.GetComponentLibNameCode(id)
      .subscribe((response) => {
        if (response.status) {
          this.fm.componentName.setValue(response.data.libComponentName);
          this.fm.componentCode.setValue(response.data.libComponentCode);
          this.libComponentCode = response.data.libComponentCode;
           this.componentForm.controls.componentCode.setValue(response.data.libComponentCode);
        }
})
}

applyOverriddenDisabledFields(overriddenColumnsStr: string) {
  // 1. Pehle saare controls ko enable karke flags reset karein
  this.JobLinkForm.enable();
  this.isFieldDisabled = {};

  // searchvalue hamesha disabled rehta hai edit mode me
  this.JobLinkForm.controls['searchvalue'].disable();

  if (!overriddenColumnsStr || overriddenColumnsStr.trim() === '') {
    return;
  }

  // Column Name (C#) -> FormControl Name (Angular) mapping
  const columnToControlMap: { [key: string]: string } = {
    'LibMaintenanceId': 'libMaintenanceId',
    'Frequency': 'frequency',
    'FrequencyType': 'frequencyType',
    'AlternateFrequency': 'alternateFrequency',
    'AlternateFrequencyType': 'alternateFrequencyType',
    'ResponsibilityId': 'responsibilityId',
    'CMSId': 'cmsId',
    'WindowStart': 'windowStart',
    'WindowEnd': 'windowEnd',
    'IsCritical': 'isCritical',
    'SafetyProcedureIds': 'safetyProcedureIds',
    'OperationalProcedureIds': 'operationalProcedureIds',
    'ScheduleReferenceIds': 'scheduleReferenceIds',
    'ProcedureReferenceIds': 'procedureReferenceIds',
    'InitialFrequency': 'initialFrequency',
    'PermitToWork': 'permitToWork',
    'IsPhotoMandatory': 'isPhotoMandatory',
    'CompanyApproval': 'companyApproval',
    'TechForm': 'techForm',
    'MOC': 'moc',
    'IsUnitBased': 'isUnitBased',
    'IsConditionBased': 'isConditionBased',
    'RiskAssessment': 'riskAssessment',
    'SafetyChecklist': 'safetyChecklist',
    'IncludeWindowAfter': 'includeWindowAfter'
  };

  const overriddenCols = overriddenColumnsStr
    .split(',')
    .map(x => x.trim().toLowerCase());

  Object.keys(columnToControlMap).forEach(col => {
    if (overriddenCols.includes(col.toLowerCase())) {
      const formControlName = columnToControlMap[col];

      // Reactive form control disable karein
      if (this.JobLinkForm.controls[formControlName]) {
        this.JobLinkForm.controls[formControlName].disable();
      }

      // Template dropdowns ke liye flag true karein
      this.isFieldDisabled[formControlName] = true;
    }
  });
}
}
