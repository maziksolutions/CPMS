import { HttpClient } from '@angular/common/http';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import * as moment from 'moment';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { debounceTime, finalize, switchMap, tap } from 'rxjs';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { moduleEnum, shipMasterEnum } from 'src/app/Pages/Shared/rights-enum';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { PmsgroupService } from 'src/app/services/pmsgroup.service';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { environment } from 'src/environments/environment';

// import * as moment from 'moment';
declare let Swal, $: any;
@Component({
  selector: 'app-add-ship-pms',
  templateUrl: './add-ship-pms.component.html',
  styleUrls: ['./add-ship-pms.component.css']
})
export class AddShipPmsComponent implements OnInit {
  selectionAss: any[];
  dataSourceChild: any[]; pageNumber: number = 0;
  componentSearchForm: FormGroup;
  rows: number = 200; isMultiSelectDisable: boolean;
  dataSpareSource: any[]; selected: any[];
  selectionSpare: any[]; spares: any; isLoading: boolean;
  flag; pkey: number = 0; Maintenanceflag;
  status: number = 0; jobs: any; componentTypes: any;
  priorities: any; CounterName: any; searchEngCtrl: FormControl = new FormControl();
  CounterNameData: any; ShipCompId: any = 0;
  makers: any; workingPositions: any; storagePositions: any;
  spareAssemblies: any;
  categories: any;
  componentNameDrop: string = "";
  SparesList: any;
  abc: any;
  shipComponentForm: FormGroup;
  searchForm: FormGroup; spareLinkForm: FormGroup; searchSapreForm: FormGroup; MaintenanceSearchForm: FormGroup;
  componentName: any; JobLinkSearchForm: FormGroup;
  VesselId: any = 0;
  VesselName: any; components: any; selectComponent: string[] = [];
  attachmentfrm: FormGroup;
  attachmentdataSource: any[];
  selectionattachment: any[]; fileToUpload: File; fileUrl;
  @ViewChild('attachments') fileInput: ElementRef;
  myFiles: string[] = [];
  listOfFiles: any[] = [];
  fileList: File[] = [];
  selection: any[];
  FileName: string = "Choose file";
  attachmenttypelist: any;
  dataSource: any[];
  selectionJob: any[];
  selectionLinkJob: any[];
  JobLinkForm: FormGroup;
  JobEditForm: FormGroup;
  userData: any[];
  dataJobSource: any[];
  dataSourceLinkedJob: any[];
  dataSourceAss: any[];
  Task: boolean = false; TechForm: boolean = false; CompanyApproval: boolean = false; Inactivetoggle: boolean = false; Criticaltoggle: boolean = false; UnitBased: boolean = false; ConditionBased: boolean = false; AsRequired: boolean = false; frequencytype: any;
  frequency: number = 0; frequencywps = 0; frequencywpe = 0; alternatefrequencywps = 0; alternatefrequencywpe = 0;
  resultfrequencywps = 0; resultfrequencywpe = 0; resultalternatefrequencywps = 0; resultalternatefrequencywpe = 0;
  nonrvalue = 0; nonRoutinelimit = 0; windowperiodstart: any; windowperiodend: any; alternatefrequency: number = 0; responsibilities: any;
  nonrfvalue = 0; nonroutinevalue: any; alternatefrequencytype: any;
  startupAvg: any;
  errorMsg: string;
  departments: any;
  rights: RightsModel;
  shipComponentId: any;
  page: number = 1;
  dropdownComponentSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
  componentData: any;
  sparePartName: any;
  PageTotal: any;
  PageTotal2: any;
  TotalPageComp: any = 0;
  atttachmentTotal: any;
  totalJobLink: any;
  constructor(private fb: FormBuilder, private route: ActivatedRoute, private router: Router, private http: HttpClient,
    private pmsService: PmsgroupService, private unitService: UnitmasterService, private exportExcelService: ExportExcelService, private userManagementService: UserManagementService,
    private typeService: TypemasterService, private swal: SwalToastService, private shipmasterService: ShipmasterService, private vesselManagementService: VesselManagementService, private ngxUiLoaderService: NgxUiLoaderService) { }

  ngOnDestroy() {
    $('#listShipPms').removeClass('active');
  }
  ngAfterViewInit() {
    setTimeout(() => {
      $('#listShipPms').addClass('active');
    }, 500)
  }

  ngOnInit(): void {
    this.ShipCompId = atob(this.route.snapshot.paramMap.get('id')!);
    this.VesselId = atob(this.route.snapshot.paramMap.get('vesselId')!);
    //this.VesselName = this.route.snapshot.paramMap.get('vesselName');

    this.shipComponentForm = this.fb.group({
      shipComponentId: [0],
      shipComponentName: ['', [Validators.required]],
      shipComponentCode: ['', [Validators.required]],
      componentTypeId: ['', [Validators.required]],
      Capacity: [''],
      componentId: ['', [Validators.required]],
      priorityId: ['', [Validators.required]],
      referenceCode1: [''],
      referenceCode2: [''],
      referenceCode3: [''],
      electronicCode: [''],
      // quantity: ['', [Validators.required]],
      critical: [''],
      environmentlyCritical: [''],
      unitBased: [''],
      rotate: [''],
      ffa: [''],
      lsa: [''],
      ppe: [''],
      spare: [''],
      tools: [''],
      instrument: [''],
      calibrationEquipment: [''],
      inactive: [''],
      isOwnerEssential: [''],
      power: [''],
      poles: [''],
      rpm: [''],
      storeLocationId: [''],
      volts: [''],
      amPs: [''],
      hz: [''],
      firingOrder: [''],
      frameType: [''],
      specifications: [''],
      makerId: ['', [Validators.required]],
      dateofManufacture: [''],
      categoryId: ['', [Validators.required]],
      modelNo: ['', [Validators.required]],
      drawingNo: [''],
      serialNo: [''],
      partNo: [''],
      imoNo: [''],
      warranty: [''],
      vesselId: [this.VesselId],
      category: [''],
      runningAverage: [''],
      lifeTimeHrs: [''],
      counterId: [0],
      installationDate: [''],
      workLocationId: [''],
      status: [''],
      accountCode: [''],
      departmentId: [''],
      componentCode: ['', [Validators.required]],
      lastCounterValue: [''],
      cmsId: [''],
    });
    this.attachmentfrm = this.fb.group({
      shipAttachmentId: [0],
      attachmentTypeId: ['', [Validators.required]],
      tableName: ['tblShipComponentMaster'],
      tablePkeyId: [this.ShipCompId],
      pageName: ['Ship PMS Master'],
      attachment: [''],
      description: [''],
      vesselId: [this.VesselId]
    })
    this.JobEditForm = this.fb.group({
      shipComponentJobLinkId: [0],
      vesselId: [this.VesselId],
      shipComponentId: [''],
      shipMaintenanceId: [''],
      jobCode: [''],
      jobName: [''],
      isInactive: [''],
      isOwnerEssential: [''],
      isCritical: [''],
      jobDescription: [''],
      procedure: [''],
      responsibilityId: ['0'],
      frequencyType: [''],
      frequency: [''],
      alternateFrequencyType: [''],
      alternateFrequency: [''],
      lastDoneDate: [''],
      nextScheduleDate: [''],
      estScheduleDate: [''],
      windowStart: [''],
      windowEnd: [''],
      asRequired: [''],
      companyApproval: [''],
      techForm: [''],
      task: [''],
      manualWindow: [''],
      lastCounterValue: ['']
    });
    this.searchSapreForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      shipComponentId: [this.ShipCompId]
    });
    this.MaintenanceSearchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      shipComponentId: [this.ShipCompId]
    });
    this.componentSearchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      excel: [''],
      shipComponentId: [this.ShipCompId]
    });
    this.JobLinkForm = this.fb.group({
      shipComponentJobLinkId: [0],
      shipComponentId: [''],
      vesselId: [''],
      shipMaintenanceId: ['0', [Validators.required]],
      jobIds: [''],
      keyword: ['']
    })
    this.JobLinkSearchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      shipComponentId: [this.ShipCompId],
      vesselId: [this.VesselId],
    });
    this.spareLinkForm = this.fb.group({
      shipComponentSpareId: [0],
      shipComponentId: [''],
      shipSpareAssemblyId: [''],
      shipSpareId: ['0'],
      drawingNo: [''],
      partNo: ['0'],
      modelNo: [''],
      drgPosition: ['0'],
      vesselId: [this.VesselId],
      spareIds: [''],
      isSimilar: [''],
      similarComps: [''],
      searchvalue: [''],
    })
    this.searchForm = this.fb.group({
      // pageNumber:[''],
      // pageSize:[this.pageSize],
      // status: ['0'],
      keyword: [''],
      componentNameDrop: [''],
      // location: [''],
      // locationname: [''],
      // state: [''],
      // Coordinates: [''],
    });

    this.dropdownComponentSetting = {
      singleSelection: false,
      idField: 'componentId',
      textField: 'component',
      selectAllText: 'Select All',
      unSelectAllText: 'Unselect All',
      itemsShowLimit: 1,
      allowSearchFilter: true
    };
    this.loadComponents();
    this.FillSpareAssemb();
    this.loadRights();
    this.loadDepartment();
    this.getVesselDetails();
    // vesselName
    this.loadCounterName(0);

    this.loadcomponentType();
    this.loadPriority();
    this.loadMaker();
    this.loadPositions();
    this.loadStoragePositions();
    // this.loadSpareAssembly();
    this.loadCategory();
    if (parseInt(this.ShipCompId) > 0) {
      this.loadResponsibility();
      this.UpdateComponentData(this.ShipCompId);

    } else
      this.editComponent();

  }

  get slfm() { return this.spareLinkForm.controls };
  get fm() { return this.shipComponentForm.controls };
  get ssfm() { return this.searchSapreForm.controls };
  get msfm() { return this.MaintenanceSearchForm.controls };
  get csfm() { return this.componentSearchForm.controls };
  get jsfm() { return this.JobLinkSearchForm.controls };
  get afm() { return this.attachmentfrm.controls };
  tabSelect(tab) {
    if (tab == 'tab2') {
      this.loadComponentSpare(0);
    }
    if (tab == 'tab3') {
      this.loadChildComponents();

    }
    if (tab == 'tab5') {
      this.loadComponentJobLink(0);

    }
    if (tab == 'tab6') {
      this.fillattachmenttype();
      this.loadattachment(0);
    }
  }
  // loadjobLists(){
  //   this.loadjobList();
  // }

  loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, shipMasterEnum.listShipPms).subscribe((response) => {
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

  loadCounterName(status) {
    this.shipmasterService.GetCounterName(status, this.ShipCompId)
      .subscribe((response) => {
        if (response.status) {
          this.CounterNameData = response.data.map(item => item.counter.counterName);
          this.startupAvg = response.data.map(item => item.counter.startupAverage);
        } else {
          this.CounterNameData = [];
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

  loadChildComponents() {
    this.csfm.pageNumber.setValue(this.pageNumber);
    this.csfm.pageSize.setValue(this.rows);
    this.csfm.shipComponentId.setValue(this.ShipCompId);
    this.shipmasterService.GetShipChildComponentss(this.componentSearchForm.value)
      .subscribe((response) => {
        this.dataSourceChild = response.data;
        this.TotalPageComp = response.total;
      },
        (error) => {
          console.log(error);
        })
  }
  fillattachmenttype() {
    this.typeService.getAttachmentTypes(0)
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
  loadcomponentType() {
    this.unitService.getComponentTypes(0)
      .subscribe((response) => {
        if (response.status) {
          this.componentTypes = response.data;
        } else {
          this.componentTypes = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  loadPriority() {
    this.typeService.getPriorityList(0)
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


  loadComponents() {
    this.pmsService.GetComponent(0)
      .subscribe((response) => {
        if (response.status) {
          this.components = response.data;
        } else {
          this.components = [];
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

  //#region  Ship SpareParts Link

  loadComponentSpare(status) {
    this.selectionSpare = [];
    this.ssfm.pageNumber.setValue(this.pageNumber);
    this.ssfm.pageSize.setValue(this.rows)
    this.shipmasterService.GetComponentSparess(this.searchSapreForm.value)
      .subscribe((response) => {
        this.flag = status;
        this.dataSpareSource = response.data;
        this.PageTotal = response.total;
      },
        (error) => {
          console.log(error);
        })
  }
  applyFilter() {
    this.page = 1; this.pageNumber = 0;
    this.loadComponentSpare(this.flag);
  }

  clearSearchInput() {
    this.ssfm.keyword.setValue('');
    this.applyFilter()
  }
  DeleteComponentSpareData() {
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

          this.shipmasterService.ArchiveComponentSpare(numSelected).subscribe(result => {
            this.selectionSpare = [];
            this.swal.success(message);
            this.loadComponentSpare(this.flag);
          })
        }
      })
    } else {
      this.swal.info('Select at least one row');
    }
  }
  UnArchiveComponentSpareData() {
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
          this.shipmasterService.UnArchiveComponentSpare(numSelected).subscribe(result => {
            this.selectionSpare = [];
            this.swal.success(message);
            this.loadComponentSpare(this.flag);
          })

        }
      })

    } else {
      this.swal.info('Select at least one row')
    }


  }
  generateExcel() {
    if (this.dataSpareSource.length == 0)
      this.swal.info('No data to Export');
    else
      this.exportAsXLSX(JSON.parse(JSON.stringify(this.dataSpareSource)));
  }
  exportAsXLSX(data: any[]): void {
    data = data.map(item => ({

      Name: item.inventoryName, Code: item.inventoryCode, SpareAssembly: item.spareAssembly, DrawingNo: item.drawingNo, PartNo: item.partNo,
      ModelNo: item.modelNo, ROB: item.rob, Position: item.drgPosition

    }));
    this.exportExcelService.exportAsExcelFile(data, 'Ship Component-Spare Parts', 'Ship Component-Spare Parts');
  }


  onSpareLinkSubmit() {
    // if (this.spares.length <= 0 && this.spareLinkForm.controls.shipSpareId.value<=0 ) {
    //   this.swal.error('There is no spare under this spare assembly');
    //   return;
    // }
    this.ngxUiLoaderService.start();
    const formData = new FormData();
    if (this.ShipCompId > 0) {
      this.spareLinkForm.controls.shipComponentId.setValue(this.ShipCompId);
      formData.append('data', JSON.stringify(this.spareLinkForm.value));
      this.shipmasterService.AddComponentSpare(formData)
        .subscribe(data => {
          if (data.message == "data added") {
            this.swal.success('Added successfully.');
            this.ngxUiLoaderService.stop();
            this.clear();
            this.loadComponentSpare(0);
          }
          else if (data.message == "Saved") {
            this.swal.success('Data has been updated successfully.');
            this.ngxUiLoaderService.stop();
            this.clear();
            this.loadComponentSpare(0);
            (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
          }
          else if (data.message == "duplicate") {
            this.swal.info('Data already exist. Please enter new data');
            this.ngxUiLoaderService.stop();
            this.loadComponentSpare(0);
          }
          else if (data.message == "not found") {
            this.swal.info('Data exist not exist');
            this.ngxUiLoaderService.stop();
            this.loadComponentSpare(0);
          }
          else {
          }
        });
      this.ngxUiLoaderService.stop();
    }
  }
  clear() {
    this.slfm.drawingNo.setValue('');
    this.slfm.partNo.setValue(0);
    // this.slfm.shipSpareAssemblyId.setValue('');
    this.slfm.modelNo.setValue('');
    this.slfm.isSimilar.setValue(false);
    this.sparePartName = '';
    this.searchEngCtrl.setValue('');
    //  this.selectComponent=[];
    this.selectionAss = [];
    //  this.spares = [];
    this.componentData = [];
    this.dataSourceAss = [];
    // this.spareLinkForm.reset();
    this.spareLinkForm.controls.shipComponentSpareId.setValue(0);
    this.spareLinkForm.controls.shipSpareAssemblyId.setValue('');
    this.spareLinkForm.controls.searchvalue.setValue('');
    $("#addModal").modal('hide');
  }


  Updatedata(id) {
    (document.getElementById('collapse1') as HTMLElement).classList.remove("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.add("show");
    this.shipmasterService.GetComponentSpareById(id)
      .subscribe((response) => {
        if (response.status) {
          // this.spares = this.SparesList.filter(x => x.shipSpareAssemblyId == response.data.shipSpareAssemblyId);
          this.sparePartName = response.data.shipSpares.inventoryName;
          this.spareLinkForm.patchValue(response.data);
          this.pkey = response.data.componentSpareId;
        }
      },
        (error) => {

        });
  }
  onSpareLinkAdd() {
    const numSelected = this.dataSourceAss.filter((val) => this.selectionAss?.includes(val));
    if (numSelected.length <= 0) {
      this.swal.error('There is no spare selected');
      return;
    }
    const formData = new FormData();
    if (this.ShipCompId > 0) {
      this.spareLinkForm.controls.shipComponentId.setValue(this.ShipCompId);

      if (this.spareLinkForm.controls.shipSpareId.value == null || this.spareLinkForm.controls.shipSpareId.value == undefined)
        this.spareLinkForm.controls.shipSpareId.setValue(0);

      this.spareLinkForm.controls.spareIds.setValue(numSelected.map(x => x.shipSpareId).join(','));
      this.spareLinkForm.controls.vesselId.setValue(this.VesselId);
      this.spareLinkForm.controls.similarComps.setValue(this.selectComponent.join(','));
      formData.append('data', JSON.stringify(this.spareLinkForm.value));

      this.shipmasterService.AddComponentSpare(formData)
        .subscribe(data => {
          if (data.message != "Saved") {
            this.swal.success('Data updated successfully.' + data.message);
            this.clear();
            this.closeModal();
            this.loadComponentSpare(0);
          }
          else if (data.message == "Saved") {
            alert('Saved')
            this.swal.success('Data has been updated successfully.');
            this.clear();
            this.closeModal();
            this.loadComponentSpare(0);
          }
          else if (data.message == "duplicate") {
            this.swal.info('Data already exist. Please enter new data');
            this.loadComponentSpare(0);
          }
          else if (data.message == "not found") {
            this.swal.info('Data exist not exist');
            this.loadComponentSpare(0);
          }
          else {

          }
        });
    }
  }

  closeModal() {
    this.clear();
    // this.spareParts=[]; 
    this.OpenLinkSparePartsModal();

    $("#addModal").modal('hide');
  }


  //#endregion

  loadSpareAssembly() {
    this.shipmasterService.getspareAssembly(0)
      .subscribe((response) => {
        if (response.status) {
          this.spareAssemblies = response.data;
        } else {
          this.spareAssemblies = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  loadCategory() {
    this.typeService.GetcategoryList(0)
      .subscribe((response) => {
        if (response.status) {
          this.categories = response.data.filter(x => x.categoryType.toLowerCase() == 'component');
        } else {
          this.categories = [];
        }
      },
        (error) => {
          console.log(error);
        })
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
    this.shipmasterService.GetShipPmsComponentyId(id)
      .subscribe((response) => {
        if (response.status) {
          this.shipComponentForm.patchValue(response.data);
          this.cancelEditComponent();
          this.componentName = this.shipComponentForm.controls.shipComponentName.value;
          if (response.data.componentId != null || response.data.componentId > 0) {
            this.shipComponentForm.controls.componentCode.setValue(response.data.componentMaster.componentCode)
          }
        }
      },
        (error) => {

        });
  }
  editComponent() {
    this.isMultiSelectDisable = false;
    $("#tab1 :input").attr("disabled", false);
    $("#btnSubmit").attr("dirty", false);
    $("#btnEdit").attr("disabled", false);

    $("#btnSubmit").show();
    $("#btnEdit").hide();
    this.CheckStatus();


    if (this.JobEditForm.controls.asRequired.value == true) {
      this.JobEditForm.controls.frequencyType.disable();
      this.JobEditForm.controls.frequencyType.reset();
      this.JobEditForm.controls.frequency.disable();
      this.JobEditForm.controls.frequency.reset();
      this.JobEditForm.controls.alternateFrequencyType.disable();
      this.JobEditForm.controls.alternateFrequencyType.reset();
      this.JobEditForm.controls.alternateFrequency.disable();
      this.JobEditForm.controls.alternateFrequency.reset();
    }
  }
  OpenLinkSparePartsModal() {
    this.spareLinkForm.controls.shipSpareAssemblyId.setValue(0);
    this.spareLinkForm.controls.searchvalue.setValue('');
    this.selected = [];
  }
  onSubmit() {
    this.ngxUiLoaderService.start();
    const formData = new FormData();
    if (this.ShipCompId > 0)
      this.shipComponentForm.controls.shipComponentId.setValue(this.ShipCompId);
    formData.append('data', JSON.stringify(this.shipComponentForm.value));
    this.shipmasterService.AddShipPmsComponentMaster(formData)
      .subscribe(data => {
        this.componentName = this.fm.shipComponentName.value;
        if (data.message == "data added") {
          this.swal.success('Added successfully.');
          this.ngxUiLoaderService.stop();
          this.ShipCompId = data.componentId;
          this.cancelEditComponent();
        }

        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.ngxUiLoaderService.stop();
          this.ShipCompId = data.componentId;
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

  closeJobModal() {
    $("#searchLinkjob").val('');
    this.selectionLinkJob = [];
    this.jsfm.keyword.setValue('');
    this.dataSourceLinkedJob = [];
    this.jobs = [];
    this.totalJobLink = 0;
    $("#addJobModal").modal('hide');
  }

  close() {
    this.spareLinkForm.reset();
    this.spareLinkForm.controls.shipComponentSpareId.setValue(0);
    (document.getElementById('collapse1') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
  }
  //#region Component-Maintenance Linking 
  loadjobList() {
    this.ngxUiLoaderService.start();
    this.jsfm.pageNumber.setValue(this.pageNumber);
    this.jsfm.pageSize.setValue(this.rows)
    this.shipmasterService.GetJobListss(this.JobLinkSearchForm.value)
      .subscribe((response) => {
        if (response.status == true) {
          // this.jobs = response.data;
          this.dataSourceLinkedJob = response.data;
          this.totalJobLink = response.total;
        }
        else {
          this.dataSourceLinkedJob = [];
          this.jobs = [];
          this.totalJobLink = 0;
        }
        this.ngxUiLoaderService.stop();
      },
        (error) => {

        });
  }

  loadComponentJobLink(status) {
    this.selectionJob = [];
    this.msfm.pageNumber.setValue(this.pageNumber);
    this.msfm.pageSize.setValue(this.rows)
    this.shipmasterService.GetComponentJobLinks(this.MaintenanceSearchForm.value)
      .subscribe((response) => {
        this.Maintenanceflag = status;
        this.dataJobSource = response.data;
        this.PageTotal2 = response.total;
      },
        (error) => {
          console.log(error);
        })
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
          this.shipmasterService.ArchiveComponentJobLink(numSelected).subscribe(result => {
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
          this.shipmasterService.UnArchiveComponentJobLink(numSelected).subscribe(result => {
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
  closeJob() {
    this.JobLinkForm.reset();
    this.JobLinkForm.controls.shipComponentJobLinkId.setValue(0);
    (document.getElementById('collapse3') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse3') as HTMLElement).classList.remove("show");
  }

  UpdateJobLink(id) {
    (document.getElementById('collapse3') as HTMLElement).classList.remove("collapse");
    (document.getElementById('collapse3') as HTMLElement).classList.add("show");
    this.shipmasterService.GetComponentJobLinkById(id)
      .subscribe((response) => {
        if (response.status) {
          this.JobLinkForm.patchValue(response.data);
          this.pkey = response.data.shipComponentJobLinkId;
        }
      },
        (error) => {

        });
  }

  onComponentJobLinkSubmit() {
    const numSelected = this.dataSourceLinkedJob.filter((val) => this.selectionLinkJob?.includes(val));
    if (numSelected.length <= 0) {
      this.swal.error('There is no maintenance job selected');
      return;
    }
    const formData = new FormData();
    if (this.ShipCompId > 0) {
      this.JobLinkForm.controls.shipComponentId.setValue(this.ShipCompId);
      this.JobLinkForm.controls.vesselId.setValue(this.VesselId);
      this.JobLinkForm.controls.jobIds.setValue(numSelected.map(x => x.shipMaintenanceId).join(','));
      formData.append('data', JSON.stringify(this.JobLinkForm.value));
      this.shipmasterService.AddComponentJobLink(formData)
        .subscribe(data => {
          if (data.message == "data added") {
            this.swal.success('Added successfully.');
            this.clearJobLink();
            this.closeJobModal();
            this.loadComponentJobLink(this.Maintenanceflag);
          }
          else if (data.message == "updated") {
            this.swal.success('Data has been updated successfully.');
            this.clearJobLink();
            this.closeJobModal();
            this.loadComponentJobLink(this.Maintenanceflag);
          }
          else if (data.message == "duplicate") {
            this.swal.info('Data already exist. Please enter new data');
            this.loadComponentJobLink(this.Maintenanceflag);
          }
          else if (data.message == "not found") {
            this.swal.info('Data exist not exist');
            this.loadComponentJobLink(this.Maintenanceflag);
          }
          else {
          }

        });
    }
  }
  clearJobLink() {
    this.jobs = [];
    this.selectionLinkJob = [];
    this.JobLinkForm.reset();
    this.JobLinkForm.controls.shipMaintenanceId.setValue(0);
    this.JobLinkForm.controls.shipComponentJobLinkId.setValue(0);
  }

  // export excel
  generateJobLinkExcel() {
    if (this.dataJobSource.length == 0)
      this.swal.info('No data to Export');
    else
      this.exportAsXLSXJobLink(JSON.parse(JSON.stringify(this.dataJobSource)));
  }
  exportAsXLSXJobLink(data: any[]): void {
    data = data.map(item => ({
      Name: item.jobName, Code: item.jobCode, Type: item.jobType, Group: item.jobGroup, Responsibility: item.positionName,
      Frequency: item.frequency, DueDate: moment(this.getDue(item.nextScheduleDate, item.estScheduleDate, item.frequency, item.alternateFrequency)).format("DD-MMM-YYYY")
    }));
    this.exportExcelService.exportAsExcelFile(data, 'ComponentJobLinking', 'LinkedJobs :' + this.componentName);
  }
  applyJobLinksFilter() {
    this.page = 1; this.pageNumber = 0;
    this.loadComponentJobLink(this.Maintenanceflag);
  }
  clearSearchJobInput() {
    this.msfm.keyword.setValue('');
    this.applyJobLinksFilter();
  }


  //#endregion
  UpdateMaintenanceData(id) {
    this.shipmasterService.GetComponentJobLinkById(id)
      .subscribe((response) => {
        if (response.status) {
          if (response.data.manualWindow == true) {
            $("#windowStart").attr("readonly", false);
            $("#windowEnd").attr("readonly", false);
          }
          this.JobEditForm.patchValue(response.data);


          this.JobEditForm.controls.jobName.setValue(response.data.maintenance?.jobName);

          if (response.data.lastDoneDate != null && response.data.lastDoneDate != undefined)
            this.JobEditForm.controls.lastDoneDate.setValue(response.data.lastDoneDate.split("T")[0]);

          if (response.data.nextScheduleDate != null && response.data.nextScheduleDate != undefined)
            this.JobEditForm.controls.nextScheduleDate.setValue(response.data.nextScheduleDate.split("T")[0]);

          if (response.data.estScheduleDate != null && response.data.estScheduleDate != undefined)
            this.JobEditForm.controls.estScheduleDate.setValue(response.data.estScheduleDate.split("T")[0]);

        }
      },
        (error) => {

        });
    //  $("#editJobModal").modal('show');

  }
  closeJobEditModal() {
    $("#editJobModal").modal('hide');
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

  checkData() {
    const start = this.JobEditForm.controls.windowStart.value;
    const result = Math.ceil(start)
    this.JobEditForm.controls.windowStart.setValue(result)
  }
  checkEnd() {
    const start = this.JobEditForm.controls.windowEnd.value;
    const result = Math.ceil(start)
    this.JobEditForm.controls.windowEnd.setValue(result)
  }

  checkAsRequired() {
    if (this.JobEditForm.controls.asRequired.value == true) {
      this.JobEditForm.controls.frequencyType.disable();
      this.JobEditForm.controls.frequencyType.reset();
      this.JobEditForm.controls.frequency.disable();
      this.JobEditForm.controls.frequency.reset();
      this.JobEditForm.controls.alternateFrequencyType.disable();
      this.JobEditForm.controls.alternateFrequencyType.reset();
      this.JobEditForm.controls.alternateFrequency.disable();
      this.JobEditForm.controls.alternateFrequency.reset();

      this.JobEditForm.controls.manualWindow.setValue(false);
      this.windowperiodstart = 0;
      this.windowperiodend = 0;
      this.nonroutinevalue = 0;
    }
    else {
      this.JobEditForm.controls.frequencyType.enable();
      this.JobEditForm.controls.frequency.enable();
      this.JobEditForm.controls.alternateFrequencyType.enable();
      this.JobEditForm.controls.alternateFrequency.enable();
    }
  }

  onComponentJobEditSubmit() {
    this.ngxUiLoaderService.start();
    if (this.JobEditForm.controls.asRequired.value == true) {
    }
    else {
      if ((this.frequencytype == undefined) && (this.alternatefrequencytype == undefined)) {
        this.swal.error("Please select frequency type or counter field.")
        return;
      }
    }
    const formData = new FormData();
    formData.append('data', JSON.stringify(this.JobEditForm.value));
    this.shipmasterService.AddComponentJobLink(formData)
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

  //#region  Attachment

  loadattachment(status: number) {
    this.selectionattachment = [];
    this.shipmasterService.getmattachment(status, 'Ship PMS Master', this.ShipCompId)
      .subscribe(response => {
        this.flag = status;
        this.attachmentdataSource = response.data;
        this.atttachmentTotal = response.total;
      });
    this.loadUser();
  }

  openFile(id: number): void {
    this.shipmasterService.getfiles(id).subscribe(blob => {
      const fileURL = URL.createObjectURL(blob);
      window.open(fileURL); // open in new browser tab
    });
  }

  loadUser() {
    this.userManagementService.getLineManagers(0)
      .subscribe(response => {
        // console.log(response.data)
        this.userData = response.data;
      });
  }
  getUserName(userId) {
    if (userId != null && userId != undefined) {
      var UserName = this.userData.filter(x => x.userId == userId);
      return UserName[0]?.firstName + ' ' + UserName[0]?.lastName;
    }
    else
      return '';
  }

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
            this.loadattachment(this.flag);
          })
        }
      })
    } else {
      this.swal.info('Select at least one row');
    }
  }

  UnArchiveattachmentData() {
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
            this.loadattachment(this.flag);
          })

        }
      })

    } else {
      this.swal.info('Select at least one row')
    }


  }
  addAttachmentCollapse() {
    this.attachmentfrm.controls.shipAttachmentId.setValue(0);
    this.attachmentfrm.controls.attachmentTypeId.setValue('');
    this.fileUrl = undefined;
    this.myFiles = []; this.listOfFiles = [];
  }
  submitattachmentfrm(form: any) {
    this.ngxUiLoaderService.start();
    if (this.ShipCompId == 0) {
      this.swal.error('Firstly please add (select) the maintenance ');
      return;
    }
    if (this.myFiles.length === 0 && this.fileUrl == undefined) {
      this.swal.error('Firstly please add attachment ');
      return;
    }
    let formValues = form.value;
    formValues.shipComponentId = this.ShipCompId;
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
          this.clearattachmentfrm(); this.loadattachment(0);
          this.myFiles.length === 0;
          this.fileInput.nativeElement.value = null;
        }
        else if (res.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.ngxUiLoaderService.stop();
          this.clearattachmentfrm();
          this.loadattachment(0);
          this.myFiles.length === 0;
          this.fileInput.nativeElement.value = null;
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
            this.ngxUiLoaderService.stop();
          }
        }
      });
  }
  clearattachmentfrm() {
    this.myFiles = []; this.listOfFiles = [];
    this.attachmentfrm.controls.attachmentTypeId.setValue('');
    this.attachmentfrm.controls.description.setValue('');
    (document.getElementById('collapse3') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse3') as HTMLElement).classList.remove("show");
  }

  removeSelectedFile(index) {
    // Delete the item from fileNames list
    this.listOfFiles.splice(index, 1);
    // delete file from FileList
    this.fileList.splice(index, 1);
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
          this.fileList.push(selectedFile);
          this.listOfFiles.push(selectedFile);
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
        }
      },
        (error) => {

        });
  }
  //#endregion
  applyComponentLinksFilter() {
    this.page = 1; this.pageNumber = 0;
    this.loadChildComponents();
  }

  clearComponentSearchInput() {
    this.csfm.keyword.setValue('');
    this.applyComponentLinksFilter();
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
        // console.log(this.startupAvg)
        // console.log(days)
        // console.log(altFrq)
        estDueDate = moment(new Date(lastDonedate)).add(days, 'd').format("YYYY-MM-DD").toString();
        this.JobEditForm.controls.estScheduleDate.setValue(estDueDate);
      }
    }
  }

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
  showAttachment(filePath) {
    if (filePath.indexOf(".") !== -1) {
      window.open(environment.url + filePath);
    }
    else {
      this.swal.info('No attachment found');
    }
    $('.tooltip').remove();
  }

  showPosition(event) {
    if (event.currentTarget.checked == true) {
      $("#windowStart").attr("readonly", false);
      $("#windowEnd").attr("readonly", false);
    }
    else {
      $("#windowStart").attr("readonly", true);
      $("#windowEnd").attr("readonly", true);
    }
  }

  loadDepartment() {
    this.userManagementService.getDepartment(0)
      .subscribe((response) => {
        if (response.status) {
          this.departments = response.data.filter(x => x.siteDepartment == 'Vessel');
        } else {
          this.departments = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  // #region Multi select Settings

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

  loadSimilarComponents() {
    this.shipmasterService.getSimilarComps(this.ShipCompId)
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
  //#endregion

  checkSimilar(event: any) {
    let isChecked = event.target.checked;
    if (isChecked) {
      this.loadSimilarComponents();
    } else {
      this.componentData = [];
    }
  }

  CheckStatus() {
    if (this.shipComponentForm.controls.status.value == "In Use") {
      this.shipComponentForm.controls.workLocationId.enable();
      this.shipComponentForm.controls.storeLocationId.disable();
      this.shipComponentForm.controls.storeLocationId.setValue('');
    }
    else {
      this.shipComponentForm.controls.storeLocationId.enable();
      this.shipComponentForm.controls.workLocationId.disable();
      this.shipComponentForm.controls.workLocationId.setValue('');
    }
  }


  //#region Auto Search Spare Assembly
  getEngPosts(spareAssem) {
    this.spareLinkForm.controls.shipSpareAssemblyId.setValue(spareAssem.shipSpareAssemblyId);
    this.filterSpares(spareAssem.shipSpareAssemblyId);
  }
  search($event: any) {
    this.shipmasterService.loadautodata($event.query, this.VesselId).subscribe(
      (response) => {
        this.selected = response;
      }
    );
  }
  FillSpareAssemb() {
    this.searchEngCtrl.valueChanges
      .pipe(
        debounceTime(500),
        tap(() => {
          this.spareAssemblies = [];
          this.isLoading = true;
        }),
        // switchMap(value => this.http.get(environment.apiurl + "shipMaster/searchSpareAssemb?search=" + value)
        switchMap(value => this.http.get(environment.apiurl + "shipMaster/searchSpareAssembWithVessel?search=" + value + "/vesselId?=" + this.VesselId)
          .pipe(
            finalize(() => {
              this.isLoading = false
            }),
          )
        )
      )
      .subscribe(data => {
        if (data == undefined) {
          this.spareAssemblies = [];
        } else {
          this.spareAssemblies = data;
        }
      });
  }

  displayFn(user: any) {
    if (user) { return user.spareAssembly; }
    else {
      return "";
    }
  }

  // loadSpares() {
  //   this.shipmasterService.getSpareComponents(this.ShipCompId,this.VesselId)
  //     .subscribe((response) => {
  //       if (response.status) {
  //         this.SparesList = response.data;
  //       } else {
  //         this.SparesList = [];
  //       }
  //     },
  //       (error) => {
  //         console.log(error);
  //       })
  // }

  filterSpares(spareAssembly) {
    this.shipmasterService.getSpareComponents(this.ShipCompId, this.VesselId, spareAssembly)
      .subscribe((response) => {
        if (response.status) {
          this.dataSourceAss = response.data;
        } else {
          this.dataSourceAss = [];
        }
      },
        (error) => {
          console.log(error);
        })

    // this.dataSourceAss.sort = this.sort;
  }

  //#endregion
  onPageChange(event: any) {
    if (event == undefined) {

    }
    else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loadComponentSpare(this.flag);
    }
  }
  onPageChangeComp(event: any) {
    if (event == undefined) {

    }
    else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loadChildComponents();
    }
  }
  onPageChangeJob(event: any) {
    if (event == undefined) {

    }
    else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loadComponentJobLink(this.Maintenanceflag);
    }
  }

  applyFilterLinkMaintenance() {
    this.page = 1; this.pageNumber = 0;
    this.loadjobList();
  }
  searchComponents($event: any) {
    this.pmsService.loadComponentautodata($event.query).subscribe(
      (response) => {
        this.selected = response;
      }
    );
  }
  getEngPostsComp(event) {
    this.fm.componentId.setValue(event.componentId);
    this.shipComponentForm.controls.componentId.setValue(event.componentId);
    this.shipComponentForm.controls.componentCode.setValue(event.componentCode);

    // this.shipComponentForm.controls.componentCode.setValue(event.componentCode);
  }
  // clearSearchInput() {
  //   this.ssfm.keyword.setValue('');
  //   this.applyFilter()
  // }
  getLink(Id) {
    return `${btoa(Id)}`;
  }

}

