import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { moduleEnum, pmsMasterNavEnum } from 'src/app/Pages/Shared/rights-enum';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { PmsgroupService } from 'src/app/services/pmsgroup.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { environment } from 'src/environments/environment';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { PaginatorState } from 'primeng/paginator';
declare let $,Swal: any;
@Component({
  selector: 'app-add-component',
  templateUrl: './add-component.component.html',
  styleUrls: ['./add-component.component.css']
})
export class AddComponentComponent implements OnInit{
  selectionAss:any[];flag; pkey: number = 0; jobFlag; componentFlag;
  status: number = 0;componentForm: FormGroup;
  spareLinkForm: FormGroup;
  CompLinkForm: FormGroup;JobLinkForm: FormGroup;
  total: number;isMultiSelectDisable: boolean;
  totalcomp: number;
  totallink: number;componentName: any;
  totallinkmantc: number; private selectedAccessModules: any[] = [];
  ComponentId: any;
  dataSource:any[];
  dataSpareSource:any[];
  dataJobSource:any[];
  dataSourceAss:any[];
  dataSourceLinkedJob:any[];
  dataSourceComp:any[];userData:any[];
  selection:any[];
  selectionJob:any[];
  selectionSpare:any[];
  selectionLinkJob:any[];
  selectionComp:any[];
  componentTypes: any;
  SparesList: any;
  priorities: any;
  makers: any;
  categories: any;
  searchForm: FormGroup; spareSearchForm: FormGroup; componentSearchForm: FormGroup; MaintenanceSearchForm: FormGroup; AddMaintenancesearchForm: FormGroup;page: number = 1;
  components: any;
  jobs: any;
  spareAssemblies: any;
  spares: any; attachmentfrm: FormGroup;
  attachmentdataSource:any[];attachmenttypelist: any;
  fileList: File[] = []; myFiles: string[] = []; FileName: string = "Choose file";
  selectionattachment:any[];
  listOfFiles: any[] = []; fileToUpload: File; fileUrl;
  departments: any;
  rights: RightsModel;
  PageTotal: any;
  PageTotal2: any;
  pageNumber: number = 0;

  rows: number = 200;
  PageTotalAttach: any;

  firstSpareLinked: number = 0;
  firstComponentLinked: number = 0;
  firstMaintenanceLinked: number = 0;

  constructor(private fb: FormBuilder, private route: ActivatedRoute,
    private exportExcelService: ExportExcelService, private router: Router, private userManagementService: UserManagementService,
    private pmsService: PmsgroupService, private unitService: UnitmasterService, private typeService: TypemasterService,
    private swal: SwalToastService, private loader: NgxUiLoaderService) {

    // this.dataSource.filterPredicate = (data, filter: string) => {
    //   const accumulator = (currentTerm, key) => {
    //     return this.nestedFilterCheck(currentTerm, data, key);
    //   };
    //   const dataStr = Object.keys(data).reduce(accumulator, '').toLowerCase();
    //   // Transform the filter by converting it to lowercase and removing whitespace.
    //   const transformedFilter = filter.trim().toLowerCase();
    //   return dataStr.indexOf(transformedFilter) !== -1;
    // };

    // this.dataJobSource.filterPredicate = (data, filter: string) => {
    //   const accumulator = (currentTerm, key) => {
    //     return this.nestedFilterCheck(currentTerm, data, key);
    //   };
    //   const dataStr = Object.keys(data).reduce(accumulator, '').toLowerCase();
    //   // Transform the filter by converting it to lowercase and removing whitespace.
    //   const transformedFilter = filter.trim().toLowerCase();
    //   return dataStr.indexOf(transformedFilter) !== -1;
    // };

    // this.dataSpareSource.filterPredicate = (data, filter: string) => {
    //   const accumulator = (currentTerm, key) => {
    //     return this.nestedFilterCheck(currentTerm, data, key);
    //   };
    //   const dataStr = Object.keys(data).reduce(accumulator, '').toLowerCase();
    //   // Transform the filter by converting it to lowercase and removing whitespace.
    //   const transformedFilter = filter.trim().toLowerCase();
    //   return dataStr.indexOf(transformedFilter) !== -1;
    // };

  }

  nestedFilterCheck(search, data, key) {
    if (typeof data[key] === 'object') {
      for (const k in data[key]) {
        if (data[key][k] !== null) {
          search = this.nestedFilterCheck(search, data[key], k);
        }
      }
    } else {
      search += data[key];
    }
    return search;
  }

  ngOnDestroy() {
    $('#component').removeClass('active');
  }

  ngOnInit(): void {
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    };

    $('#component').addClass('active');
    this.ComponentId = atob(this.route.snapshot.paramMap.get('id')!);
    this.componentForm = this.fb.group({
      componentId: [0],
      componentName: ['', [Validators.required]],
      componentCode: ['', [Validators.required]],
      componentTypeId: ['', [Validators.required]],
      priorityId: ['', [Validators.required]],
      referenceCode1: [''],
      referenceCode2: [''],
      referenceCode3: [''],
      electronicCode: [''],
      quantity: ['', [Validators.required]],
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
      power: [''],
      poles: [''],
      rpm: [''],
      volts: [''],
      amPs: [''],
      hz: [''],
      firingOrder: [''],
      frameType: [''],
      specifications: [''],
      makerId: [''],
      dateofManufacture: [''],
      categoryId: ['', [Validators.required]],
      modelNo: [''],
      drawingNo: [''],
      serialNo: [''],
      partNo: [''],
      shipComponentName: [''],
      accountCode: [''],
      departmentId: ['']
    });
    this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: ['']
    });
    this.AddMaintenancesearchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: ['']
    });
    this.spareSearchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      excel: [''],
      componentId:[this.ComponentId]
    });
    this.componentSearchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      excel: [''],
      componentId:[this.ComponentId]
    });

    this.MaintenanceSearchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      excel: [''],
      componentId:[this.ComponentId]
    });
    this.spareLinkForm = this.fb.group({
      componentSpareId: [0],
      componentId: [''],
      spareAssemblyId: ['', [Validators.required]],
      spareId: ['0', [Validators.required]],
      drawingNo: [''],
      partNo: ['0'],
      modelNo: [''],
      drgPosition: ['0'],
      spareIds: ['']
    })

    this.JobLinkForm = this.fb.group({
      componentJobLinkId: [0],
      componentId: [''],
      maintenanceId: ['0', [Validators.required]],
      jobIds: ['']
    })

    this.CompLinkForm = this.fb.group({
      componentLinkId: [0],
      componentId: [''],
      childComponentId: ['0', [Validators.required]],
      componentIds: ['']
    })

    this.attachmentfrm = this.fb.group({
      attachmentLinkingId: [0],
      attachmentTypeId: ['', [Validators.required]],
      tableName: ['tblComponentMaster'],
      tablePkeyId: [this.ComponentId],
      pageName: ['Component Master'],
      description: [''],
      module: [''],
      pageURL: [''],
      itemName: [''],
    })
    this.loadRights();
    this.loadDepartment();
    // this.loadCompanies();
    this.loadcomponentType();
    this.loadPriority();
    this.loadMaker();
    this.loadSpares();
    this.loadSpareAssembly();
    this.loadCategory();
    this.loadComponentLists();
    if (parseInt(this.ComponentId) > 0) {
      
      
      this.UpdateComponentData(this.ComponentId);
      this.loadComponentSpare(0);
      this.loadComponentList();
      this.loadComponentLink(0);
      this.loadjobList();
      this.loadComponentJobLink(0);
    }
    else
      this.editComponent();

    this.loadattachment(0);
    this.fillattachmenttype();
  }

  get fm() { return this.componentForm.controls };
  get slfm() { return this.spareLinkForm.controls };
  get jlfm() { return this.JobLinkForm.controls };
  get atfm() { return this.attachmentfrm.controls };
  get clfm() { return this.CompLinkForm.controls };
  get sfm() { return this.searchForm.controls };
  get ssfm() { return this.spareSearchForm.controls };
  get csfm() { return this.componentSearchForm.controls };
  get msfm() { return this.MaintenanceSearchForm.controls };
  get amsfm() { return this.AddMaintenancesearchForm.controls };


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
  loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS,pmsMasterNavEnum.component).subscribe((response) => {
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

  loadSpareAssembly() {
    this.unitService.getspareAssemblys(0)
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

  loadSpares() {
    this.pmsService.GetSpareList(0)
      .subscribe((response) => {
        if (response.status) {
          this.SparesList = response.data;
        } else {
          this.SparesList = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }


  filterSpares(spareAssembly) {
    this.dataSourceAss = this.SparesList.filter(x => x.spareAssemblyId == spareAssembly);
  }

  loadcomponentType() {
    this.unitService.getComponentTypes(0)
      .subscribe((response) => {
        if (response.status) {
          this.componentTypes = response.data;
          (document.getElementById('abc') as HTMLElement).focus();
        } else {
          this.componentTypes = [];
          (document.getElementById('abc') as HTMLElement).focus();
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
        }
        else {
          this.makers = [];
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
  loadPriority() {
    this.typeService.getPriorityList(0)
      .subscribe((response) => {
        if (response.status) {
          this.priorities = response.data.filter(x=>x.priorityType.toLowerCase()=='component');
        } else {
          this.priorities = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  filteredData() {
    this.selectionComp=[];
    this.page = 1; this.pageNumber = 0;
    this.loadComponentList();
  }
  applyFilter() {
  //  this.page = 1; 
    this.pageNumber = 0;
    this.firstSpareLinked = 0;
    this.loadComponentSpare(this.flag);
  }
  clearSearchInput() {
    this.ssfm.keyword.setValue('');
    this.applyFilter();
    
  }
  AMclearSearchInput() {
    this.amsfm.keyword.setValue('');
    this.applyFilterM();
    
  }
  clearSearchInputComp() {
    this.sfm.keyword.setValue('');
    this.filteredData()
    this.totalcomp = 0;
  }
  applyFilterM() {
    this.page = 1; this.pageNumber = 0;
    this.loadjobList();
  }
  clearSearchInputM() {
    this.amsfm.keyword.setValue('');
    this.applyFilterM()
  }
  
  getModuleAccessChecked(item: string) {
    let index = this.selectedAccessModules.findIndex(x => x == item);
    if (index != -1) {
      return true;
    }
    else {
      return false;
    }
  }

  onSubmit() {
    
    if (this.fm.quantity.value <= 0) {
      this.swal.info('Quantity value could not be in negative .Please check..');
      return;
    }
    this.loader.start();
    const formData = new FormData();
    if (this.ComponentId > 0)
      this.componentForm.controls.componentId.setValue(this.ComponentId);
    formData.append('data', JSON.stringify(this.componentForm.value));

    this.componentForm.controls.componentId.setValue(this.ComponentId);
    this.pmsService.AddComponentMaster(formData)
      .subscribe(data => {
        this.componentName = this.fm.componentName.value;
        if (data.message == "data added") {
          this.swal.success('Added successfully.');
          this.loader.stop();
          this.ComponentId = data.componentId;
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

  UpdateComponentData(id) {
    this.pmsService.GetComponentyId(id)
      .subscribe((response) => {
        if (response.status) {
          this.componentForm.patchValue(response.data);
          this.cancelEditComponent();
          this.componentName = this.componentForm.controls.componentName.value;
          
        }
      },
        (error) => {

        });
  }

   //#region Component-spare Linking 
   loadComponentSpare(status) {
    this.selectionSpare=[];
    this.ssfm.pageNumber.setValue(this.pageNumber);
    this.ssfm.pageSize.setValue(this.rows);
    this.ssfm.excel.setValue('False');
    this.pmsService.GetComponentSparessByDTO(this.spareSearchForm.value)
      .subscribe((response) => {
        this.flag = status;
        this.dataSpareSource = response.data;
        this.PageTotal = response.total;

        if (response.total == 0) {
          this.firstSpareLinked = -1;
        }

        (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
      },
        (error) => {
          console.log(error);
        })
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
          this.pmsService.ArchiveComponentSpare(numSelected).subscribe(result => {
            this.selectionSpare=[];
            this.swal.success(message);
            this.loadComponentSpare(this.flag);
          })
        }
      })
    } else {
      this.swal.info('Select at least one row');
    }
  }
  UnArchiveData(){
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
          this.pmsService.UnArchiveComponentSpare(numSelected).subscribe(result => {
            this.selectionSpare=[];
            this.swal.success(message);
            this.loadComponentSpare(this.flag);
          })

        }
      })

    } else {
      this.swal.info('Select at least one row')
    }


  }

  close() {
    this.spareLinkForm.reset();
    this.spareLinkForm.controls.componentSpareId.setValue(0);
    (document.getElementById('collapse1') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
  }

  Updatedata(id) {
    (document.getElementById('collapse1') as HTMLElement).classList.remove("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.add("show");
    this.pmsService.GetComponentSpareById(id)
      .subscribe((response) => {
        if (response.status) {
          this.spares = this.SparesList.filter(x => x.spareAssemblyId == response.data.spareAssemblyId);
          this.spareLinkForm.patchValue(response.data);
          this.pkey = response.data.componentSpareId;
        }
      },
        (error) => {

        });
  }

  onSpareLinkSubmit() {
    
    if (this.spares.length <= 0) {
      this.swal.error('There is no spare under this spare assembly');
      return;
    }
    this.loader.start();
    const formData = new FormData();
    if (this.ComponentId > 0) {
      this.spareLinkForm.controls.componentId.setValue(this.ComponentId);
      formData.append('data', JSON.stringify(this.spareLinkForm.value));
      this.pmsService.AddComponentSpare(formData)
        .subscribe(data => {
          if (data.message == "data added") {
            this.swal.success('Added successfully.');
            this.loader.stop();
            this.clear();
            this.loadComponentSpare(0);

          }
          else if (data.message == "updated") {
            this.swal.success('Data has been updated successfully.');
            this.loader.stop();
            this.clear();
            this.loadComponentSpare(0);
          }
          else if (data.message == "duplicate") {
            this.swal.info('Data already exist. Please enter new data');
            this.loader.stop();
            this.loadComponentSpare(0);
          }
          else if (data.message == "not found") {
            this.swal.info('Data exist not exist');
            this.loader.stop();
            this.loadComponentSpare(0);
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
  clear() {
    this.spares = [];
    this.spareLinkForm.reset();
    this.spareLinkForm.controls.componentSpareId.setValue(0);
    this.spareLinkForm.controls.spareAssemblyId.setValue('');
  }

  // export excel
  generateExcel() {
    this.ssfm.pageNumber.setValue(this.pageNumber);
    this.ssfm.pageSize.setValue(this.rows);
    this.ssfm.excel.setValue('True');
    this.pmsService.GetComponentSparess(this.spareSearchForm.value)
    .subscribe((response) => {
      if (response.data.length == 0)
      this.swal.info('No data to Export');
    else
    this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

    });
  }
  exportAsXLSX(data: any[]): void {
    data = data.map(item => ({
      inventoryName: item.spares?.inventoryName, inventoryCode: item.spares?.inventoryCode, component: item.components?.componentName, drawingNo: item.drawingNo, modelNo: item.modelNo, partNo: item.partNo, drawingPosition: item.drgPosition
    }));
    this.exportExcelService.exportAsExcelFile(data, 'Component-Spare Parts', 'Component-Spare Parts');
  }

    onChangePage(event: PaginatorState) {
    this.firstSpareLinked = event.first ?? 0;
  }  

  loadDataComponentSpareToStatus(value: number) {
    this.pageNumber = 0;
    this.firstSpareLinked = 0;
    this.loadComponentSpare(value);
  }

  //#endregion
 //#region Component Linking 

 loadComponentLists(){
  this.pmsService.GetComponentList()
  .subscribe((response) => {
    if (response.status) {
      this.components = response.data.filter(x => x.componentId != this.ComponentId);
    }
    else{
      this.components = [];
    }
  });
}

  loadComponentList() {
    this.sfm.pageNumber.setValue(this.pageNumber);
      this.sfm.pageSize.setValue(this.rows)
    this.pmsService.GetComponentLists(this.searchForm.getRawValue())
      .subscribe((response) => {
        if (response.status) {
          this.dataSourceComp = response.data.filter(x => x.componentId != this.ComponentId);
          this.totalcomp = response.data.length; 
          
        }
        else {
          
          this.dataSourceComp = [];
        }
      },
        (error) => {

        });
  }

  loadComponentLink(status) {
    this.selection=[];
    this.csfm.pageNumber.setValue(this.pageNumber);
    this.csfm.pageSize.setValue(this.rows);
    this.csfm.excel.setValue('False');
    this.pmsService.GetComponentLinksByDTO(this.componentSearchForm.value)
      .subscribe((response) => {
        this.componentFlag = status;
        this.dataSource = response.data;
        this.PageTotal2 = response.total;

         if (response.total == 0) {
          this.firstComponentLinked = -1;
        }

        (document.getElementById('collapse2') as HTMLElement).classList.remove("show");
      },
        (error) => {
          console.log(error);
        })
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
          this.pmsService.ArchiveComponentLink(numSelected).subscribe(result => {
            this.selection=[];
            this.swal.success(message);
            this.loadComponentLink(this.componentFlag);
          })
        }
      })
    } else {
      this.swal.info('Select at least one row');
    }
  }

  UnArchiveComponentLinkData(){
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
          this.pmsService.UnArchiveComponentLink(numSelected).subscribe(result => {
            this.selection=[];
            this.swal.success(message);
            this.loadComponentLink(this.flag);
          })

        }
      })

    } else {
      this.swal.info('Select at least one row')
    }


  }
  closeComponent() {
    this.CompLinkForm.reset();
    this.CompLinkForm.controls.componentLinkId.setValue(0);
    (document.getElementById('collapse2') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse2') as HTMLElement).classList.remove("show");
  }

  UpdateLinkData(id) {
    (document.getElementById('collapse2') as HTMLElement).classList.remove("collapse");
    (document.getElementById('collapse2') as HTMLElement).classList.add("show");
    this.pmsService.GetComponentLinkById(id)
      .subscribe((response) => {
        if (response.status) {
          this.CompLinkForm.patchValue(response.data);
          this.pkey = response.data.componentLinkId;
        }
      },
        (error) => {

        });
  }

  onComponentLinkSubmit() {
   
    const numSelected = this.dataSourceComp.filter((val) => this.selectionComp?.includes(val));
    if (numSelected.length <= 0) {
      this.swal.error('There is no child component selected');
      return;
    }
     this.loader.stop();
    const formData = new FormData();
    if (this.ComponentId > 0) {
      this.CompLinkForm.controls.componentId.setValue(this.ComponentId);

      if (this.CompLinkForm.controls.childComponentId.value == null || this.CompLinkForm.controls.childComponentId.value == undefined)
        this.CompLinkForm.controls.childComponentId.setValue(0);

      this.CompLinkForm.controls.componentIds.setValue(numSelected.map(x => x.componentId).join(','));
      formData.append('data', JSON.stringify(this.CompLinkForm.value));
      this.pmsService.AddComponentLink(formData)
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
    this.CompLinkForm.reset();
    this.CompLinkForm.controls.componentLinkId.setValue(0);
  }

  // export excel
  generateLinkExcel() {
    this.csfm.pageNumber.setValue(this.pageNumber);
    this.csfm.pageSize.setValue(this.rows);
    this.csfm.excel.setValue('True');
    this.pmsService.GetComponentLinks(this.componentSearchForm.value)
    .subscribe((response) => {
      if (response.data.length == 0)
      this.swal.info('No data to Export');
    else
    this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

    });
  }
  exportAsXLSXLink(data: any[]): void {
    data = data.map(item => ({
      componentName: item.childComponents?.componentName, componentCode: item.childComponents?.componentCode, Type:item.childComponents?.componentType?.componentType, Category: item.childComponents?.category?.categoryName, critical: item.childComponents?.critical==true?'Yes':'No',
    }));
    this.exportExcelService.exportAsExcelFile(data, 'ComponentLinking', 'Linked Component:' + this.componentName);
  }
  applyComponentLinksFilter() {
    this.page = 1; this.pageNumber = 0;
    this.loadComponentLink(this.componentFlag);
  }

  clearComponentSearchInput() {
    this.csfm.keyword.setValue('');
    this.applyComponentLinksFilter()
  }

  //#region Pagination 22.07.2025

    onChangePageComponentLink(event: PaginatorState) {
    this.firstComponentLinked = event.firstComponentLinked ?? 0;
  }
  

  loadDataComponentLinkToStatus(value: number) {
    this.pageNumber = 0;
    this.firstComponentLinked = 0;
    this.loadComponentLink(value); 
  }



  //#endregion
  
  //#region Attachment
  loadattachment(status: number) {
    this.selectionattachment=[];
    this.pmsService.getattachmentLinging(status, 'Component Master', this.ComponentId)
      .subscribe(response => {
        this.flag = status;
        this.attachmentdataSource = response.data;
        this.PageTotalAttach = response.total;
        this.CloseAttachmentFrm();
        (document.getElementById('collapse4') as HTMLElement).classList.remove("show");
      });
      this.loadUser();
  }

  loadUser(){
    this.userManagementService.getLineManagers(0)
    .subscribe(response => {
      this.userData = response.data;
    });
  }
  getUserName(userId){
  var UserName =  this.userData.filter(x=>x.userId==userId);
  return UserName[0]?.firstName+' '+UserName[0]?.lastName;
  }

  CloseAttachmentFrm() {
    this.attachmentfrm.reset();
    this.atfm.attachmentLinkingId.setValue(0);
    this.atfm.attachmentTypeId.setValue('');
    this.atfm.description.setValue('');
    //this.atfm.attachment.setValue('');
    (document.getElementById('collapse4') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse4') as HTMLElement).classList.remove("show");
  }

  submitattachmentfrm(form: any) {
    this.loader.start();
    if (this.ComponentId == 0) {
      this.swal.error('Firstly please add (select) the component ');
      return;
    }
    // if (this.myFiles.length === 0){
    //   this.swal.error('Firstly please add attachment ');
    //   return;
    // }

    this.atfm.itemName.setValue(this.componentName);
    this.atfm.pageURL.setValue('addComponent');
    this.atfm.tableName.setValue('tblComponentMaster');
    this.atfm.tablePkeyId.setValue(this.ComponentId);
    this.atfm.pageName.setValue('Component Master');
    this.atfm.attachmentLinkingId.setValue(0);
    let formValues = form.value;
    formValues.componentId = this.ComponentId;
 this.loader.stop();
    const fmdata = new FormData();
    fmdata.append('data', JSON.stringify(formValues));
    //   if (this.fileToUpload != null) {
    //     this.myFiles.forEach((f) => fmdata.append('attachment', f));
    //  }
    this.pmsService.addattachmentLinking(fmdata)
      .subscribe(res => {
        if (res.message == "data added") {
          this.swal.success('Added successfully.'); 
          this.loader.stop();
          this.clearattachmentfrm(); this.loadattachment(0);
          this.myFiles.length === 0;
        }
        else if (res.message == "updated") {
          this.swal.success('Data has been updated successfully.'); 
          this.loader.stop();
          this.clearattachmentfrm(); this.loadattachment(0);
          this.myFiles.length === 0;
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
        //  this.loader.stop();
        }
        }
      });
       this.loader.stop();
  }
  clearattachmentfrm() {
    this.myFiles = []; this.listOfFiles = [];
    this.attachmentfrm.controls.attachmentTypeId.setValue('');
    this.attachmentfrm.controls.description.setValue('');

  }
  Updatesttachment(id) {
    (document.getElementById('collapse4') as HTMLElement).classList.remove("collapse");
    (document.getElementById('collapse4') as HTMLElement).classList.add("show");
    this.pmsService.GetattachmentLinkingById(id)
      .subscribe((response) => {
        if (response.status) {
          this.attachmentfrm.patchValue(response.data);
          this.fileUrl = response.data.filePath;
          this.pkey = response.data.attachmentLinkingId;
        }
      },
        (error) => {

        });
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
          var attachmentLinkings = numSelected.map(x => x.attachmentLinkingId).join(',');
          this.pmsService.archiveattachmentLinking(attachmentLinkings).subscribe(result => {
            this.selectionattachment=[];
            this.swal.success(message);
            this.loadattachment(this.flag);
          })
        }
      })
    } else {
      this.swal.info('Select at least one row');
    }
  }
  UnArchiveattachmentData(){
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
          var attachmentLinkings = numSelected.map(x => x.attachmentLinkingId).join(',');
          this.pmsService.UnArchiveattachmentLinking(attachmentLinkings).subscribe(result => {
            this.selectionattachment=[];
            this.swal.success(message);
            this.loadattachment(this.flag);
          })

        }
      })

    } else {
      this.swal.info('Select at least one row')
    }


  }
  // FileSelect(event) {
  //   if (event.target.files.length > 0) {
  //     const file = event.target.files[0];
  //     this.fileToUpload = file;
  //     this.FileName = file.name;
  //     for (var i = 0; i <= event.target.files.length - 1; i++) {
  //       this.myFiles.push(event.target.files[i]);
  //       var selectedFile = event.target.files[i];
  //       if (this.listOfFiles.indexOf(selectedFile.name) === -1) {
  //         this.fileList.push(selectedFile);
  //         this.listOfFiles.push(selectedFile);
  //       }
  //     }
  //   } else {
  //     this.FileName = "Choose file";
  //   }
  // }
  // removeSelectedFile(index) {
  //   this.listOfFiles.splice(index, 1);
  //   this.fileList.splice(index, 1);
  // }
  //#endregion
  closeModal() {
    this.spareLinkForm.reset();
    this.slfm.componentSpareId.setValue(0);
    this.slfm.componentId.setValue('');
    this.slfm.spareAssemblyId.setValue('');
    this.slfm.spareId.setValue(0);
    this.selectionAss=[];
    this.clear();
    // this.spareParts=[];   
    $("#addModal").modal('hide');
  }

  CloseLinkSpareParts() {
    this.spareLinkForm.reset();
    this.slfm.componentSpareId.setValue(0);
    this.slfm.componentId.setValue('');
    this.slfm.spareAssemblyId.setValue('');
    this.slfm.modelNo.setValue('');
    this.slfm.drawingNo.setValue('');
    this.slfm.spareId.setValue(0);
    this.selectionAss=[];
    this.dataSourceAss=[];
    this.clear();
    // this.spareParts=[];   
    (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
    $("#addModal").modal('hide');
  }
  onSpareLinkAdd() {
    const numSelected = this.dataSourceAss.filter((val) => this.selectionAss?.includes(val));
    if (numSelected.length <= 0) {
      this.swal.error('There is no spare selected');
      return;
    }
    const formData = new FormData();
    if (this.ComponentId > 0) {
      this.spareLinkForm.controls.componentId.setValue(this.ComponentId);
      this.spareLinkForm.controls.spareIds.setValue(numSelected.map(x => x.spareId).join(','));
      formData.append('data', JSON.stringify(this.spareLinkForm.value));
      // console.log(this.spareLinkForm.value)
      // return;
      this.pmsService.AddComponentSpare(formData)
        .subscribe(data => {
          if (data.message == "data added") {
            this.swal.success('Added successfully.');
            this.clear();
            this.closeModal();
            this.loadComponentSpare(0);
          }
          else if (data.message == "updated") {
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

  closeJobModal() {

    this.JobLinkForm.reset();
    this.jlfm.componentJobLinkId.setValue(0);
    this.jlfm.componentId.setValue('');
    this.jlfm.maintenanceId.setValue(0);
    this.jlfm.componentJobLinkId.setValue(0);
    this.selectionLinkJob=[];
    this.clear();
    ///this.spareParts=[];   
    $("#addJobModal").modal('hide');
  }
  OpenJobModal() {
    (document.getElementById('collapse3') as HTMLElement).classList.remove("show");
  }
    //#region Component-Maintenance Linking 
    loadjobList() {
      this.amsfm.pageNumber.setValue(this.pageNumber);
      this.amsfm.pageSize.setValue(this.rows)
      this.amsfm.status.setValue(0)
      this.pmsService.GetJobLists(this.AddMaintenancesearchForm.value)
        .subscribe((response) => {
          if (response.status) {
            this.jobs = response.data;
            this.dataSourceLinkedJob = response.data;
            this.totallinkmantc = response.data.length; 
          }
          else {
            this.jobs = [];
          }
        },
          (error) => {
  
          });
    }
  
  
    loadComponentJobLink(status: number) {
      this.selectionJob=[];
      this.msfm.pageNumber.setValue(this.pageNumber);
      this.msfm.pageSize.setValue(this.rows);
      this.msfm.excel.setValue('False');
      this.pmsService.GetComponentJobLinksByDTO(this.MaintenanceSearchForm.value)
        .subscribe((response) => {
          this.jobFlag = status;
          this.dataJobSource = response.data;
          this.totallink = response.data.length;
                    
          (document.getElementById('collapse3') as HTMLElement).classList.remove("show");
        },
          (error) => {
            console.log(error);
          })
    }
  
    DeleteJobLink() {
      var message = ""
      var title = "";
  
      // if (this.jobFlag == 1) {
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
            this.pmsService.ArchiveComponentJobLink(numSelected).subscribe(result => {
              this.selectionJob=[];
              this.swal.success(message);
              this.loadComponentJobLink(this.jobFlag);
            })
          }
        })
      } else {
        this.swal.info('Select at least one row');
      }
    }
  
    UnArchiveJobLinkData(){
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
            this.pmsService.UnArchiveComponentJobLink(numSelected).subscribe(result => {
              this.selectionJob=[];
              this.swal.success(message);
              this.loadComponentJobLink(this.flag);
            })
  
          }
        })
  
      } else {
        this.swal.info('Select at least one row')
      }
  
  
    }
    closeJob() {
      this.JobLinkForm.reset();
      this.JobLinkForm.controls.componentJobLinkId.setValue(0);
      (document.getElementById('collapse3') as HTMLElement).classList.add("collapse");
      (document.getElementById('collapse3') as HTMLElement).classList.remove("show");
    }
  
    UpdateJobLink(id) {
      (document.getElementById('collapse3') as HTMLElement).classList.remove("collapse");
      (document.getElementById('collapse3') as HTMLElement).classList.add("show");
      this.pmsService.GetComponentJobLinkById(id)
        .subscribe((response) => {
          if (response.status) {
            this.JobLinkForm.patchValue(response.data);
            this.pkey = response.data.componentJobLinkId;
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
       this.loader.start();
      const formData = new FormData();
      if (this.ComponentId > 0) {
        this.JobLinkForm.controls.componentId.setValue(this.ComponentId);
        this.JobLinkForm.controls.jobIds.setValue(numSelected.map(x => x.maintenanceId).join(','));
        formData.append('data', JSON.stringify(this.JobLinkForm.value));
  
        this.pmsService.AddComponentJobLink(formData)
          .subscribe(data => {
            if (data.message == "data added") {
              this.swal.success('Added successfully.');
              this.loader.stop();
              this.clearJobLink();
              this.closeJobModal();
              this.loadComponentJobLink(0);
  
            }
            else if (data.message == "updated") {
              this.swal.success('Data has been updated successfully.');
               this.loader.stop();
              this.clearJobLink();
              this.closeJobModal();
              this.loadComponentJobLink(0);
            }
            else if (data.message == "duplicate") {
              this.swal.info('Data already exist. Please enter new data');
               this.loader.stop();
              this.loadComponentJobLink(0);
            }
            else if (data.message == "not found") {
              this.swal.info('Data exist not exist');
               this.loader.stop();
              this.loadComponentJobLink(0);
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
      this.JobLinkForm.reset();
      this.JobLinkForm.controls.componentJobLinkId.setValue(0);
    }
  
    // export excel
    generateJobLinkExcel() {
      this.msfm.pageNumber.setValue(this.pageNumber);
      this.msfm.pageSize.setValue(this.rows);
      this.msfm.excel.setValue('True');
      this.pmsService.GetComponentJobLinks(this.MaintenanceSearchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0)
        this.swal.info('No data to Export');
      else
      this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));
  
      });
    }
    exportAsXLSXJobLink(data: any[]): void {
      data = data.map(item => ({
        jobName: item.maintenance?.jobName, frequencyType: item.maintenance?.frequencyType, frequency: item.maintenance?.frequency
      }));
      this.exportExcelService.exportAsExcelFile(data, 'ComponentJobLinking', 'LinkedJobs :' + this.componentName);
    }
    applyJobLinksFilter() {
        this.page = 1; this.pageNumber = 0;
      this.loadComponentJobLink(this.jobFlag);
    }
    clearMaintenanceSearchInput(){
      this.msfm.keyword.setValue('');
      this.applyJobLinksFilter();
    }
  
    //#endregion
    editComponent() {
      this.isMultiSelectDisable=false;
      $("#tab1 :input").attr("disabled", false);
      $("#btnSubmit").attr("disabled", false);
      $("#btnEdit").attr("disabled", false);
  
      $("#btnSubmit").show();
      $("#btnEdit").hide();
    }
    cancelEditComponent() {
      this.isMultiSelectDisable=true;
      $("#tab1 :input").attr("disabled", true);
      $("#btnSubmit").attr("disabled", false);
      $("#btnEdit").attr("disabled", false);
  
      $("#btnEdit").show();
      $("#btnSubmit").hide();
    }
    closeCompModal() {
      this.clear();
      this.selectionComp=[];
      $("#addCompModal").modal('hide');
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
    onPageChange(event: any) {
      if (event == undefined) {
  
      }
      else {
      this.rows =  event.rows;
      this.pageNumber =  event.page;
      this.loadComponentSpare(this.flag);
      }
  }
  onPageChangeComp(event: any) {
    if (event == undefined) {

    }
    else {
    this.rows =  event.rows;
    this.pageNumber =  event.page;
    this.loadComponentLink(this.componentFlag);
    }
}
onPageChangeJob(event: any) {
  if (event == undefined) {

  }
  else {
  this.rows =  event.rows;
  this.pageNumber =  event.page;
  this.loadComponentJobLink(this.jobFlag);
  }
}
onPageChangeAchment(event: any) {
  if (event == undefined) {

  }
  else {
  this.rows =  event.rows;
  this.pageNumber =  event.page;
  this.loadattachment(this.jobFlag);
  }
}
getLink(Id) {
  return `${btoa(Id)}`;
}
}
