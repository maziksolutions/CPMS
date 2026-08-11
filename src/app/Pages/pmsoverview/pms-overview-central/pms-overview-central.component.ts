import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ComponentTemplateTree, ExampleGroupFlatNode, TemplateTree } from '../../Models/response-model';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { AuthStatusService } from 'src/app/services/guards/auth-status.service';
import { PmsgroupService } from 'src/app/services/pmsgroup.service';
import { PMSHierarchyService } from 'src/app/services/pmshierarchy.service';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { environment } from 'src/environments/environment';
import { TreeNode } from 'primeng/api';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { ActivatedRoute } from '@angular/router';
import * as moment from 'moment';
import { DialogService } from 'primeng/dynamicdialog';
import { saveAs } from 'file-saver';
import { MaintenanceDetailsComponent } from '../maintenance-details/maintenance-details.component';
declare let  Swal, $: any;
@Component({
  selector: 'app-pms-overview',
  templateUrl: './pms-overview.component.html',
  styleUrls: ['./pms-overview.component.css'],
  providers: [DialogService]
})
export class PmsOverviewComponent implements OnInit {
  searchForm: FormGroup; CounterNameData: any;
  ShipCompId: any = 0; workingPositions: any;
  pageSize = 200; pageSizeS = 200; makerpageSize = 200; completedPageSize = 200; currentPageMaker = 0; currentPage = 0; currentPageS = 0; page: number = 1; pageTotal: number = 0; pageTotalMaker: number = 0; spageTotal: number;
  dataSource: any[];
  vessels: any; searchString: any = "";
  FilterToggle: string = '8'; activeMaker: any;
  selectGroup: string[] = [];
  isSearch: boolean = false;
  dropdownGroupSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
  OverviewSearchForm: FormGroup;
  FilterComponentToggle: string = '1';
  ComponentNameToggle: boolean = false;
  ComponentTypeToggle: boolean = false;
  ComponentCritical: boolean = false;
  selectComponent: string[] = [];
  selectComponentType: string[] = [];
  selectComponentCategory: string[] = [];maintenanceHistoryData:any[];
  dropdownComponentCodeSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
  dropdownComponentTypeSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
  dropdownComponentCategorySetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
  dropdownComponentSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
  dropdownVesselSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
  VesselId: any;
  shipComponentForm: FormGroup;
  componentName: any; startupAvg: any;
  componentType: any;
  selectVessel: string[] = [];
  dataCompletedSource: any[];

  //#region  Linked Maintenance table

  dataJobSource: any[];
  flag;

  attachmentdataSource: any[];

  dataSpareSource: any[];
  //#endregion
  Type: any;
  //#region Maintenance History
  attachmentJobdataSource: any[];
  workOrderDetails: any;
  workSparesdataSource: any[];

  //#endregion
  sepData: any[];

  public dataSourceTree: any; ShipId: any; ComponentId: any; componentForm: FormGroup; linkedJob: any;
  linkedSpare: any; footPrint: any; activeNode: any;
  hasChild = (_: number, node: ExampleGroupFlatNode) => node.expandable;
  priorityName: any;
  workLoaction: any;
  storageLocation: any;
  makerName: any;
  ShiPmsId: any;
  categoryName: any;
  shipComponentData: any;
  components: any; categories: any;
  priorities: any;
  componentTypes: any;
  targetLoc: string;
  jobGroups: any;
  makers: any[]; Text: any;

  firstGroupId: number;
  MaintenanceForecast: any;
  JobCritical: any;
  CriticalToggle: any;
  SafetyProcedureData: any;
  ProcedureData: any;
  OperationalProcedureData: any;
  ProcedureReferenceData: any;
  ReferenceData: any;
  DocumentReferenceData: any;
  myFleet: any;
  fullVesselList: any;
  CompletedId: number;
  defaultFleetId: any;
  vesselName: string; isMultiSelectDisable: boolean; selectedVessel: any[] = [];
  SearchPagination: string;
  inventoryTypes: any;
  FleetId: string | null;selectedVesselName: string = '';displayWorkOrderModal: boolean = false;
  checkFlag: boolean = false; sepTotal: number = 0;copyCounterComponentForm: FormGroup;toVessels:any;fromVessels:any;
  selectedOption: string | null = null; vesselsName: any;vesselss: any;selected: any[];cms:boolean =false;showSidebar: boolean = false;
  constructor(private swal: SwalToastService, private pmsService: PmsgroupService, private fb: FormBuilder,
    private unitmasterService: UnitmasterService,
    private pmsHierarchyService: PMSHierarchyService,public dialog: DialogService,
    private typemasterService: TypemasterService, private shipmasterService: ShipmasterService, private vesselManagementService: VesselManagementService, private exportExcelService: ExportExcelService, private userManagementService: UserManagementService, private authStatusService: AuthStatusService, private ngxUiLoaderService: NgxUiLoaderService
  ) { }

  ngOnInit(): void {
    $('#maintenanceForecast').removeClass('active');
    this.targetLoc = environment.location;
   
    if (environment.location == 'Vessel')
    {
      this.VesselId = environment.vesselId;
      this.vesselName = environment.vesselname;
    }
    this.ComponentNameToggle = true;
    this.componentForm = this.fb.group({
      shipComponentId: [0],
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
      installationDate: [],
      shipComponentName: [''],
      vesselId: [''],
      spareAssemblyId: ['']
    });

    this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.pageSize],
      status: ['0'],
      componentId: ['0'],
      type: [''],
      vesselId: [''],
      keyword: [''],
      fleetId: [''],
      excel: [''],
      types: ['Hierarchy'],
      makerId: ['0']
    });

    this.OverviewSearchForm = this.fb.group({
      vessel: [''],
      vesselId: [''],
      component: [''],
      group: [''],
      priorityId: [''],
      componentTypes: [''],
      critical: [''],
      filterType: [''],
      componentFilterType: [''],
      pageNumber: [''],
      pageSize: [this.pageSize],
      type: [''],
      componentCategoryIds: [''],
      makerId: [''],
      textSearch: [''],
      fleetId: [''],
      vesselsss: [''],
      componentsss: [''],
      componentCodesss: [''],
      componentTypesss: [''],
      categoriesss: [''],
      cmsId:[''],
      cms:[false],
    });
     this.OverviewSearchForm.get('cms')?.valueChanges.subscribe((isChecked: boolean) => {
      const cmsIdControl = this.OverviewSearchForm.get('cmsId');

      if (isChecked) {
        cmsIdControl?.disable();
        cmsIdControl?.setValue('');
      } else {
        cmsIdControl?.enable();
      }
    });
      this.copyCounterComponentForm = this.fb.group({
      fromVessel: [''],
      toVessel: [''],
      copyOption: ['All'],
      serial: [false],
      drawing: [false]
    });
    this.dropdownVesselSetting = {
      singleSelection: false,
      idField: 'vesselId',
      textField: 'vesselName',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
      allowSearchFilter: true
    };
    this.dropdownComponentSetting = {
      singleSelection: false,
      idField: 'componentId',
      textField: 'componentName',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
      allowSearchFilter: true
    };
    this.dropdownComponentCodeSetting = {
      singleSelection: false,
      idField: 'componentId',
      textField: 'componentCode',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
      allowSearchFilter: true
    };
    this.dropdownComponentTypeSetting = {
      singleSelection: false,
      idField: 'componentTypeId',
      textField: 'componentType',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
      allowSearchFilter: true
    };
    this.dropdownComponentCategorySetting = {
      singleSelection: false,
      idField: 'categoryId',
      textField: 'categoryName',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
      allowSearchFilter: true
    };
    this.dropdownGroupSetting = {
      singleSelection: false,
      idField: 'jobGroupId',
      textField: 'jobGroup',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
      allowSearchFilter: true
    };
    this.isMultiSelectDisable = false;
    //this.loadPositions();
    this.loadVessels();


    //this.loadProcedure();
    this.loadReference();
    // this.loadMakers();
    // this.loadInventoryType();

if (environment.location == 'Vessel') {
        this.VesselId = environment.vesselId;
        this.vesselName = environment.vesselname;
      }
      else {    
       this.searchForm.controls.fleetId.setValue(localStorage.getItem('searchFleet'));   
      }

    // this.searchForm.controls.fleetId.setValue(localStorage.getItem('searchFleet'));
    this.loadTemplateTree('Default');
     this.loadShipComponentList(1, 'component');
    //this.ViewByChange('Hierarchy');
    //this.searchForm.controls.fleetId.setValue('');
    //this.searchForm.controls.vesselId.setValue(0);
  }
  // ngAfterViewInit()
  // {      
  //   if(this.targetLoc=='Vessel')
  //   {
  //   this.VesselId=environment.vesselId; 
  //   this.searchForm.controls.vesselId.setValue(this.VesselId);
  //   this.searchForm.controls.vesselId.disable();
  //   }
  //   else
  //   { 
  //   this.VesselId=null;
  //   }    
  // }

  get fm() { return this.shipComponentForm.controls };
  get sfm() { return this.searchForm.controls };
  get ssfm() { return this.OverviewSearchForm.controls };


  loadCompletedJobs(id: number) {
    this.CompletedId = id;
    this.shipmasterService.GetCompletedjobs(id)
      .subscribe((response) => {
        this.dataCompletedSource = response.data;
      });
  }
  loadTemplateTreeNew(type) {
    var Newdata: any = localStorage.getItem('TemplateTree');
    var data = JSON.parse(Newdata);
    if (data.length > 0) {
      this.firstGroupId = data[0]["groupId"];
      this.activeMaker = data[0]["groupId"];

      this.searchForm.controls.type.setValue('group');
      this.searchForm.controls.componentId.setValue(data[0]["groupId"]);
      this.dataSourceTree = this.transformData(data);
      if (this.targetLoc == 'Vessel') {
        this.VesselId = environment.vesselId;
        this.searchForm.controls.vesselId.setValue(environment.vesselId);

        if (this.vessels.length > 0) {
          this.selectedVessel.push(this.vessels.filter(x => x.vesselId == this.VesselId));
          const merge1 = this.selectedVessel.flat(1);
          this.selectedVessel = merge1;
        }
        this.isMultiSelectDisable = true;
      }
      else {
        this.filteredVessels(localStorage.getItem('searchFleet'));
      }

      this.ngxUiLoaderService.stop();
    }
  }

  loadTemplateTree(type) {
 this.ngxUiLoaderService.start();
    if (type == 'NoCode') {
      $('#btnHide').hide();
      $('#btnShow').show();
     
      this.pmsHierarchyService.getTreeNoCode()
        .subscribe({
          next: (data: TemplateTree[]) => {
            this.activeMaker = data[0]["groupId"];
            this.searchForm.controls.type.setValue('group');
            this.searchForm.controls.componentId.setValue(data[0]["groupId"]);
            this.dataSourceTree = this.transformData(data);
            if (this.targetLoc == 'Vessel') {
              this.VesselId = environment.vesselId;
              this.searchForm.controls.vesselId.setValue(environment.vesselId);
              // this.searchForm.controls.vesselId.disable();        


              if (this.vessels.length > 0) {
                this.selectedVessel.push(this.vessels.filter(x => x.vesselId == this.VesselId));
                const merge1 = this.selectedVessel.flat(1);
                this.selectedVessel = merge1;
              }

              this.isMultiSelectDisable = true;
              //this.loadShipComponentList(data[0]["groupId"], 'group')
            }
            else {

              this.filteredVessels(localStorage.getItem('searchFleet'));
            }
            this.ngxUiLoaderService.stop();
          },
          error: (err) => {
            console.log(err)
          }
        });
        
    }
else {
     if(this.targetLoc=='Vessel' && (this.VesselId==192 || this.VesselId==159 || this.VesselId==167))
      {       
          this.pmsHierarchyService.getTreeData()
        .subscribe({
          next: (data: TemplateTree[]) => {
            this.activeMaker = data[0]["groupId"];
            this.searchForm.controls.type.setValue('group');
            this.searchForm.controls.componentId.setValue(data[0]["groupId"]);
            this.dataSourceTree = this.transformData(data);
            if (this.targetLoc == 'Vessel') {
              this.VesselId = environment.vesselId;
              this.searchForm.controls.vesselId.setValue(environment.vesselId);
              // this.searchForm.controls.vesselId.disable();        


              if (this.vessels.length > 0) {
                this.selectedVessel.push(this.vessels.filter(x => x.vesselId == this.VesselId));
                const merge1 = this.selectedVessel.flat(1);
                this.selectedVessel = merge1;
              }

              this.isMultiSelectDisable = true;
              //this.loadShipComponentList(data[0]["groupId"], 'group')
            }
            else {

              this.filteredVessels(localStorage.getItem('searchFleet'));
            }
            this.ngxUiLoaderService.stop();
          },
          error: (err) => {
            console.log(err)
          }
        });
}
else{
      $('#btnHide').show();
      $('#btnShow').hide();
      this.pmsHierarchyService.getTemplateTreeBySP(0)
        .subscribe({
          next: (data: TemplateTree[]) => {
            if (data.length > 0) {
              this.firstGroupId = data[0]["groupId"];
              this.activeMaker = data[0]["groupId"];

              this.searchForm.controls.type.setValue('group');
              this.searchForm.controls.componentId.setValue(data[0]["groupId"]);

              //this.loadShipComponentList(data[0]["groupId"], 'group');
              this.dataSourceTree = this.transformData(data);
              if (this.targetLoc == 'Vessel') {
                this.VesselId = environment.vesselId;
                this.searchForm.controls.vesselId.setValue(environment.vesselId);
                // this.searchForm.controls.vesselId.disable(); 

                if (this.vessels.length > 0) {
                  this.selectedVessel.push(this.vessels.filter(x => x.vesselId == this.VesselId));
                  const merge1 = this.selectedVessel.flat(1);
                  this.selectedVessel = merge1;
                }




                this.isMultiSelectDisable = true;
                //this.loadShipComponentList(data[0]["groupId"], 'group')
              }
              else {
                // if (localStorage.getItem('searchVessel')) {
                //   this.searchForm.controls.vesselId.patchValue(JSON.parse(localStorage.getItem('searchVessel') as string));
                //   this.VesselId = localStorage.getItem('searchVessel');
                //   this.isMultiSelectDisable = true;

                //   if(this.vessels.length>0)
                //     {
                //     this.selectedVessel.push(this.vessels.filter(x => x.vesselId == this.VesselId));
                //     const merge1 = this.selectedVessel.flat(1);
                //     this.selectedVessel = merge1;      
                //     }       

                //     if (localStorage.getItem('searchFleet')){

                //       this.sfm.fleetId.setValue(localStorage.getItem('searchFleet'));
                //           this.VesselId = null;
                //           var Ids = localStorage.getItem('searchFleet');
                //           var vesselList = this.myFleet.filter(x => x.userFleetId == Ids)[0]["vessels"];
                //           if (vesselList != null || vesselList != undefined) {
                //             this.vessels = this.fullVesselList.filter(x => vesselList.split(",").includes(x.vesselId.toString()));
                //           }
                //     }
                //   this.loadShipComponentList(data[0]["groupId"],'group')
                // }
                // else {
                // this.VesselId = null;
                //this.isMultiSelectDisable = false;
                this.filteredVessels(localStorage.getItem('searchFleet'));
                //}    
              }

              this.ngxUiLoaderService.stop();
            }
            else {
              this.ngxUiLoaderService.stop();
            }
          },
          error: err => {
            console.log(err)
            this.ngxUiLoaderService.stop();
          }
        });
    }
   }
  }
  transformData(data: TemplateTree[]): TreeNode[] {
    // Your transformation logic here
    return data.map(node => {
      const treeNode: TreeNode = {
        label: node.groupName,
        data: {
          groupId: node.groupId,
          type: node.type,
          groupName: node.groupName,
          subGroup: node.subGroup,
        },
      };
      if (node.subGroup) { // Handle both object and array cases for subGroup
        if (typeof node.subGroup === 'object' && !Array.isArray(node.subGroup)) {
          treeNode.children = this.transformData(Object.values(node.subGroup));
        } else {
          treeNode.children = this.transformData(node.subGroup);
        }
      }
      return treeNode;
    });
  }

  // transformData(data: TemplateTree[]): TreeNode[] {
  //   // Your transformation logic here
  //   return data.map(node => {
  //     const treeNode: TreeNode = {
  //       icon: 'fa fa-folder',
  //       label: node.groupName,
  //       data: {
  //         groupId: node.groupId,
  //         type: node.type,
  //         groupName: node.groupName,
  //         subGroup: node.subGroup,
  //       },
  //     };
  //     if (node.subGroup) {
  //       // Handle both object and array cases for subGroup
  //       if (typeof node.subGroup === 'object' && !Array.isArray(node.subGroup)) {
  //         treeNode.children = this.transformData(Object.values(node.subGroup));
  //         if (treeNode.children.length > 1) {
  //           treeNode.icon = 'fa fa-bars'; // Change the icon for parent node with multiple children
  //         }
  //       } else {
  //         treeNode.children = this.transformData(node.subGroup);
  //         if (treeNode.children.length > 1) {
  //           treeNode.icon = 'fa fa-bars'; // Change the icon for parent node with multiple children
  //         }
  //       }
  //       // Change the icon for child nodes
  //       treeNode.children.forEach(childNode => {
  //         childNode.icon = 'far fa-file'; // Change this to whatever icon you want for child nodes
  //       });
  //     }
  //     return treeNode;
  //   });
  // }

  loadMakers() {
    this.typemasterService.getMakers(0)
      .subscribe((response) => {
        if (response.status) {
          this.makers = response.data;
        }
      },
        (error) => {
          console.log(error);
        })
  }
  clearSearchMaker() {
    this.sfm.keyword.setValue('');
    this.searchMaker();
  }

  searchMaker() {
    this.Text = this.sfm.keyword.value;
    if (this.Text == '' || this.Text == null) {
      this.typemasterService.getMakers(0)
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
    else {
      this.typemasterService.getMakersBySearch(0, this.Text)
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
  }
  ViewByChange(type) {
     this.SearchReset();
    if (type == 'Maker') {

      // this.componentName = '';
      // this.componentType = '';
      // this.priorityName = '';
      // this.workLoaction = '';
      // this.storageLocation = '';
      // this.makerName = '';
      // this.categoryName = '';
      // this.dataCompletedSource = [];
      // this.CounterNameData = [];
      // this.dataJobSource = [];
      // this.dataSpareSource = [];
      // this.attachmentdataSource = [];

      this.loadMakers();
      this.ShiPmsId = 0;
      this.dataSource = [];
      this.pageTotal = 0;
      this.FetchComponentData(null);
    }
    if (type == 'Hierarchy') {

      // this.componentName = '';
      // this.componentType = '';
      // this.priorityName = '';
      // this.workLoaction = '';
      // this.storageLocation = '';
      // this.makerName = '';
      // this.categoryName = '';
      // this.dataCompletedSource = [];
      // this.CounterNameData = [];
      // this.dataJobSource = [];
      // this.dataSpareSource = [];
      // this.attachmentdataSource = [];

      this.ShiPmsId = 0;
      this.pageTotalMaker = 0;
      this.loadShipComponentList(1, 'component');
      this.FetchComponentData(null);
    }

  }
  loadDataByMaker(id) {
    this.componentName = '';
    this.componentType = '';
    this.priorityName = '';
    this.workLoaction = '';
    this.storageLocation = '';
    this.makerName = '';
    this.categoryName = '';
    this.dataCompletedSource = [];
    this.CounterNameData = [];
    this.dataJobSource = [];
    this.dataSpareSource = [];
    this.attachmentdataSource = [];
    this.pageTotalMaker = 0;
    this.shipComponentData = [];
    this.sfm.makerId.setValue(id);
    this.dataSource = [];
    this.activeMaker = id;
    this.sfm.pageNumber.setValue(this.currentPageMaker);
    this.sfm.pageSize.setValue(this.makerpageSize);
    if (this.targetLoc == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.sfm.vesselId.setValue(environment.vesselId);
    }
    else if (this.VesselId == undefined || this.VesselId == null) {
      this.sfm.vesselId.setValue(0);
    }
    else {
      this.sfm.vesselId.setValue(this.VesselId);
    }
    this.sfm.type.setValue('component');
    if (this.sfm.fleetId.value == undefined || this.sfm.fleetId.value == null || this.sfm.fleetId.value == '') {
      this.sfm.fleetId.setValue(0);
    }
    this.sfm.excel.setValue('False');
    this.sfm.keyword.setValue(this.sfm.keyword.value);
    this.pmsHierarchyService.GetShipPmslistByMaker(this.searchForm.value)
      .subscribe(response => {
        if (response.status) {
          // this.dataSource = new MatTableDataSource(response.data);
          this.SearchPagination = 'No';
          this.dataSource = response.data;
          this.pageTotalMaker = response.total;
        }
        else {
          this.dataSource = [];
        }
      });
  }
  //#region  Ship Components
  onPageChange(event: any) {
    if (event == undefined) {

    }
    else {

      if (this.sfm.types.value == 'Maker') {
        this.makerpageSize = event.rows;
        this.currentPageMaker = event.page;
        this.loadDataByMaker(this.activeMaker);
      }
      if (this.sfm.types.value == 'Hierarchy') {
        this.pageSize = event.rows;
        this.currentPage = event.page;
        this.loadShipComponentList(this.activeMaker, this.Type);
      }
    }
  }
  onPageChangeSearch(event: any) {
    if (event == undefined) {

    }
    else {
      this.pageSizeS = event.rows;
      this.currentPageS = event.page;
      this.SearchSubmit();
    }
  }

  
loadShipComponentList(id, type) {
  this.ngxUiLoaderService.start();

  this.pageTotal = 0;
  this.activeMaker = id;
  this.Type = type;
  this.sfm.componentId.setValue(id);
  this.sfm.type.setValue(type);
  this.sfm.pageNumber.setValue(this.currentPage);
  this.sfm.pageSize.setValue(this.pageSize);

  if (localStorage.getItem('searchVessel')) {
    this.sfm.vesselId.setValue(localStorage.getItem('searchVessel') as string);
    this.VesselId = localStorage.getItem('searchVessel');
  }

  if (localStorage.getItem('searchFleet')) {
    this.sfm.fleetId.setValue(localStorage.getItem('searchFleet'));
    this.FleetId = localStorage.getItem('searchFleet');
  }

  if (this.targetLoc == 'Vessel') {
    this.VesselId = environment.vesselId;
    this.sfm.vesselId.setValue(environment.vesselId);
  } else {
    this.sfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
  }

  this.sfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
  this.sfm.excel.setValue('False');

  this.pmsHierarchyService.GetShipPmslist(this.searchForm.value)
    .subscribe({
      next: (response) => {
        if (response.status) {
          this.SearchPagination = 'No';
          this.dataSource = response.data;
          this.pageTotal = response.total;
        } else {
          this.dataSource = [];
        }
        this.ngxUiLoaderService.stop();
      },
      error: (err) => {
        console.error(err);
        this.dataSource = [];
        this.ngxUiLoaderService.stop(); // ✅ ensures loader stops on error
      }
    });

  this.FetchComponentData(null);
}

  // loadVessels() {
  //   this.vesselManagementService.getVessels(0)
  //     .subscribe((response) => {
  //       if (response.status) {
  //         if (this.VesselId > 0) {
  //           this.vessels = response.data.filter(x => x.vesselId == this.VesselId);
  //           this.fullVesselList = response.data;
  //         }
  //         else {
  //           this.vessels = response.data;

  //         }
  //         // else {
  //         //   this.vessels = [];
  //         //   this.fullVesselList=[];
  //       }
  //     },
  //       (error) => {
  //         console.log(error);
  //       })
  // }
   loadVessels() {
    this.vesselManagementService.getVessels(0)
      .subscribe((response) => {
        if (response.status) {
          this.vesselss = response.data;
          this.vesselsName = response.data.vesselName;
        } else {
          this.vesselss = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  filteredData() {

    this.VesselId = this.sfm.vesselId.value;

    //this.page = 1; this.currentPage = 0;   
    this.loadShipComponentList(this.sfm.componentId.value, this.searchForm.controls.type.value);
  }
  FetchComponentData(id) {
    if (id == null) {
      this.shipComponentData = [];
      this.componentName = '';
      this.componentType = '';
      this.priorityName = '';
      this.workLoaction = '';
      this.storageLocation = '';
      this.makerName = '';
      this.categoryName = '';
      this.dataCompletedSource = [];
      this.CounterNameData = [];
      this.dataJobSource = [];
      this.dataSpareSource = [];
      this.attachmentdataSource = [];
    }
    else {
      this.ShipCompId = id;
      this.ShiPmsId = id;
      this.ngxUiLoaderService.start();
      this.pmsHierarchyService.GetShipPmsComponentyId(id)
        .subscribe((response) => {
          if (response.status) {
            this.shipComponentData = response.data;
            this.componentName = response.data.shipComponentName.value;
            this.componentType = response.data.componentType?.componentType;
            this.priorityName = response.data.priority?.priorityName;
            this.workLoaction = response.data.workLocation?.position;
            this.storageLocation = response.data.storeLocation?.position;
            this.makerName = response.data.maker?.makerName;
            this.categoryName = response.data.category?.categoryName;
            this.loadCompletedJobs(id);
            this.loadCounterName(0);
            this.loadComponentJobLink(0);
            this.loadComponentSpare(0);
            this.loadattachment(0);
            this.loadSepData(id);
            setTimeout(() => {
              const defaultTab = document.getElementById('default-tab-link');
              if (defaultTab) {
                defaultTab.click();
              }
            }, 100);
            this.ngxUiLoaderService.stop();
          } else {
            this.ngxUiLoaderService.stop();
          }
        },
          (error) => {
            this.ngxUiLoaderService.stop();
          });
    }
  }
  loadSepData(id) {
    this.shipmasterService.getSEPListByComp(id)
      .subscribe((response) => {
        if (response.status) {
          this.sepData = response.data;
          this.sepTotal = response.total;
        }
        else {
          this.sepData = [];
          this.sepTotal = 0;
        }
      },
        (error) => {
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
  // loadPositions() {
  //   this.shipmasterService.getworkingPositions(0)
  //     .subscribe((response) => {
  //       if (response.status) {
  //         this.workingPositions = response.data;
  //       } else {
  //         this.workingPositions = [];
  //       }
  //     },
  //       (error) => {
  //         console.log(error);
  //       })
  // }
  //#endregion
  //#region  Linked Maintenance table
  //   onPageChangeJob(event: any) {
  //     if (event == undefined) {

  //     }
  //     else {
  //   this.makerpageSize =  event.rows;
  //     this.currentPageMaker =  event.page;
  // this.loadComponentJobLink(this.flag);
  //     }
  //   }
  loadComponentJobLink(status) {
    this.shipmasterService.GetComponentJobLink(status, this.ShipCompId)
      .subscribe((response) => {
        this.flag = status;
        this.dataJobSource = response.data;
      },
        (error) => {
          console.log(error);
        })
  }

  loadComponentSpare(status) {
    this.shipmasterService.GetComponentSpares(status, this.ShipCompId)
      .subscribe((response) => {
        this.flag = status;
        this.dataSpareSource = response.data;
      },
        (error) => {
          console.log(error);
        })
  }

  loadattachment(status: number) {
    this.shipmasterService.getmattachment(status, 'Ship PMS Master', this.ShipCompId)
      .subscribe(response => {
        this.flag = status;
        this.attachmentdataSource = response.data;
      });
  }

  //#endregion
  sizePlus() {
    $('#Div2').removeClass("col-lg-9");
    $('#Div1').removeClass("col-lg-3");
    $('#Div2').addClass("col-lg-8");
    $('#Div1').addClass("col-lg-4");
  }
  sizeMinus() {
    $('#Div2').addClass("col-lg-9");
    $('#Div1').addClass("col-lg-3");
    $('#Div2').removeClass("col-lg-8");
    $('#Div1').removeClass("col-lg-4");
  }

  //#region Vessel  Multi Select Dropdown

  onvesselSelect(event: any) {
    let isSelect = event.vesselId;
    if (isSelect) {
      this.selectVessel.push(event.vesselId);
    }
  }
  onVesseSelectAll(event: any) {
    if (event)
      this.selectVessel = event.map((x: { vesselId: any; }) => x.vesselId);
  }

  onVesselDeSelect(event: any) {
    let rindex = this.selectVessel.findIndex(vesselId => vesselId == event.vesselId);
    if (rindex != -1) {
      this.selectVessel.splice(rindex, 1)
    }
  }
  onVesselDeSelectAll(event: any) {
    this.selectVessel.length = 0;
    // this.selectedCountries.splice(0, this.selectedCountries.length);
  }
  //#endregion

  //#region  Component Category Multiselect Dropdown

  onComponentCategorySelect(event: any) {
    let isSelect = event.categoryId;
    if (isSelect) {

      this.selectComponentCategory.push(event.categoryId);

    }
  }
  onComponentCategorySelectAll(event: any) {
    if (event)
      this.selectComponentCategory = event.map((x: { categoryId: any; }) => x.categoryId);
  }

  onComponentCategoryDeSelect(event: any) {
    let rindex = this.selectComponentCategory.findIndex(categoryId => categoryId == event.categoryId);
    if (rindex != -1) {
      this.selectComponentCategory.splice(rindex, 1)
    }
  }
  onComponentCategoryDeSelectAll(event: any) {
    this.selectComponentCategory.length = 0;
    // this.selectedCountries.splice(0, this.selectedCountries.length);
  }


  //#endregion

  //#region  Component Type Multiselect Dropdown

  onComponentTypeSelect(event: any) {
    let isSelect = event.componentTypeId;
    if (isSelect) {

      this.selectComponentType.push(event.componentTypeId);

    }
  }

  onComponentTypeSelectAll(event: any) {
    if (event)
      this.selectComponentType = event.map((x: { componentTypeId: any; }) => x.componentTypeId);
  }

  onComponentTypeDeSelect(event: any) {
    let rindex = this.selectComponentType.findIndex(componentTypeId => componentTypeId == event.componentTypeId);
    if (rindex != -1) {
      this.selectComponentType.splice(rindex, 1)
    }
  }
  onComponentTypeDeSelectAll(event: any) {
    this.selectComponentType.length = 0;
    // this.selectedCountries.splice(0, this.selectedCountries.length);
  }
  //#endregion

  //#region  Component Multiselect Dropdown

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
  //#endregion
  SideNavLoad() {
    if (this.checkFlag == false) {
      this.checkFlag = true;

      this.sfm.keyword.setValue('');
      this.loadComponents();
      this.loadComponentType();
      this.loadPriority();
      this.ComponentName();
      this.loadCateogry();
      this.loadMakers();
    }
  }
  loadCateogry() {
    this.typemasterService.GetcategoryList(0)
      .subscribe((response) => {
        if (response.status) {
          this.categories = response.data.filter(x => x.categoryType == 'Component');
        } else {
          this.categories = [];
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
  // loadInventoryType(){
  //   this.unitmasterService.getinventorydata(0)
  //   .subscribe((response) => {
  //     if (response.status) {
  //       this.inventoryTypes = response.data;
  //     } else {
  //       this.inventoryTypes = [];
  //     }
  //   },
  //     (error) => {
  //       console.log(error);
  //     })
  // }
  ComponentName() {
    this.loadComponents();
    this.ComponentTypeToggle = false;
    this.ComponentNameToggle = true;
    // this.selectComponent = [];

  }
  ComponentType() {
    this.loadComponents();
    this.ComponentNameToggle = false;
    this.ComponentTypeToggle = true;
    // this.selectComponent = [];
  }

  SearchSubmit() {
    //this.FetchComponentData(null);
    this.isSearch = true;
    this.activeNode = null;
    this.activeMaker = null;
    // this.sfm.vesselId.setValue(0);
    // this.sfm.fleetId.setValue('');
    if (this.isSearch = true) {
      this.ssfm.pageNumber.setValue(this.currentPageS);
      this.ssfm.pageSize.setValue(this.pageSizeS);
      this.ssfm.vessel.setValue(this.selectVessel.join(','));
      this.ssfm.component.setValue(this.selectComponent.join(','));
      this.ssfm.componentTypes.setValue(this.selectComponentType.join(','));
      this.ssfm.componentCategoryIds.setValue(this.selectComponentCategory.join(','));
      // this.ssfm.componentCode.setValue(this.selectComponent.join(','));

      if (localStorage.getItem('searchVessel')) {
        this.ssfm.vessel.setValue(localStorage.getItem('searchVessel') as string);
        this.VesselId = localStorage.getItem('searchVessel');
      }
      // if (localStorage.getItem('searchVessel')) {
      //   this.ssfm.vessel.setValue(localStorage.getItem('searchVessel') as string);
      //    this.VesselId = localStorage.getItem('searchVessel');
      // }
      // else{
      //   this.ssfm.vessel.setValue(this.selectVessel.join(','));
      // }
      // if (localStorage.getItem('searchVessel')) {
      //   this.ssfm.vesselId.setValue(localStorage.getItem('searchVessel') as string);
      //    this.VesselId = localStorage.getItem('searchVessel');
      // }

      if (environment.location == 'Vessel') {
        this.VesselId = environment.vesselId;
        this.ssfm.vesselId.setValue(environment.vesselId)
      }

      if (localStorage.getItem('searchFleet')) {
        this.ssfm.fleetId.setValue(localStorage.getItem('searchFleet'));
        this.FleetId = localStorage.getItem('searchFleet');
      }
      this.ssfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
      this.ssfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);

      if (this.ssfm.makerId.value > 0) {
        this.activeMaker = this.ssfm.makerId.value;
      }


      this.shipmasterService.ComponentSearch(this.OverviewSearchForm.getRawValue())
        .subscribe((response) => {
          this.SearchPagination = 'Yes';
          this.dataSource = response.data;
          this.pageTotal = response.total;


        })
    }
  }
  CrearHierarchy() {

    this.activeNode = null;
    $('.treeDataClear').val('');
    // this.loadTemplateTree('Default');
    this.loadShipComponentList(1, 'component');
  }

  SearchReset() {
    //this.loadTemplateTree(this.sfm.types.value);
    // this.OverviewSearchForm.reset();  
    this.ssfm.textSearch.setValue('');
    this.sfm.keyword.setValue('');
    //  $("#vesselMulti option:selected").removeAttr("selected");
    this.ssfm.makerId.setValue('');
    if (!localStorage.getItem('searchVessel')) {
      this.ssfm.vesselsss.setValue('');
    }
    this.ssfm.componentsss.setValue('');
    this.ssfm.componentCodesss.setValue('');
    this.ssfm.componentTypesss.setValue('');
    this.ssfm.categoriesss.setValue('');
    this.ComponentNameToggle = true;
    this.ComponentTypeToggle = false;
    this.ssfm.componentFilterType.setValue(1);
    this.ssfm.priorityId.setValue('');
    this.ssfm.componentCategoryIds.setValue('');
    this.ssfm.cmsId.setValue('');
    this.ComponentCritical = false;
    this.selectComponentCategory = [];
    this.shipComponentData = [];
    this.activeMaker = null;
    this.activeNode = null;
    //this.loadShipComponentList(1, 'component');
    // this.FetchComponentData(null);
    //this.ShiPmsId=0;
    // this.loadShipComponentList(0, this.searchForm.controls.type.value);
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

  loadComponentType() {
    this.unitmasterService.getComponentTypes(0)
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


  //#region  Multi Select group dropdown


  onGroupSelect(event: any) {
    let isSelect = event.jobGroupId;
    if (isSelect) {
      this.selectGroup.push(event.jobGroupId);
    }
  }

  onGroupSelectAll(event: any) {
    if (event)
      this.selectGroup = event.map((x: { jobGroupId: any; }) => x.jobGroupId);
  }

  onGroupDeSelect(event: any) {
    let rindex = this.selectGroup.findIndex(jobGroupId => jobGroupId == event.jobGroupId);
    if (rindex != -1) {
      this.selectGroup.splice(rindex, 1)
    }
  }
  onGroupDeSelectAll(event: any) {
    this.selectGroup.length = 0;
    // this.selectedCountries.splice(0, this.selectedCountries.length);
  }

  //#endregion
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

  loadJobAttachment(id) {
    this.shipmasterService.getmattachment(0, 'Work Order', id)
      .subscribe(response => {
        this.flag = status;
        this.attachmentdataSource = response.data;
      });
  }
  openModal(id) {
    // $("#openModal").modal('show');
    this.getWorkOrder(id);
    this.displayWorkOrderModal = true;
  }
  closeOpenModal() {
    // $("#openModal").modal('hide');
    this.displayWorkOrderModal = false;
  }
  getWorkOrder(id) {
    this.shipmasterService.getWorkOrder(id)
      .subscribe((response) => {
        if (response.status) {
          this.workOrderDetails = response.data;
        }
        else {
          this.workOrderDetails = [];
        }
      });
    this.LoadWorkOrderSpares(id);
    this.loadattachment(id);
  }

  LoadWorkOrderSpares(id) {
    this.shipmasterService.GetWorkOrderSpares(0, id)
      .subscribe(response => {
        this.workSparesdataSource = response.data;
      })
  }

//   openMaintenance(id) {
//  const element = document.getElementById('dispatch4');
//     if (element && element.classList.contains('show')) {
//       element.classList.remove('show');
//     }

//     $("#openMaintenance").modal('show');
//     this.loadComponentJobLinkById(id);
//   }
  
openMaintenance(id: any) {
    const dialogRef = this.dialog.open(MaintenanceDetailsComponent, {
      header: ' ', 
      showHeader: true, 
      closable: false,
      width: '95%', 
      styleClass: 'outside-scroll-dialog', 
      contentStyle: { "overflow": "visible", "padding": "1rem" },
      dismissableMask: true,
      baseZIndex: 10000,
      data: { ShipComponentJobLinkId: id }
    });

    dialogRef.onClose.subscribe((result) => {
      if (result === 'success') {}
    });
  }

  closeMaintenance() {
    $("#openMaintenance").modal('hide');
  }
  loadComponentJobLinkById(ShipComponentJobLinkId) {
    this.shipmasterService.GetmaintenanceForecastById(ShipComponentJobLinkId)
      .subscribe((response) => {
        if (response.status) {
          this.MaintenanceForecast = response.data;
          this.JobCritical = response.data?.isCritical;
          this.CriticalToggle = response.data.isCritical;

          // if (response.data.safetyProcedure != null && response.data.safetyProcedure != '') {
          //   var SafetyProcedure = response.data.safetyProcedure.split(',');

          //   this.SafetyProcedureData = this.ProcedureData.filter(x => SafetyProcedure.includes(x.procedureId.toString())).map(x => x.description).join(',').replace(/\//g, ' ').split('*');
          // }
          this.SafetyProcedureData = response.data?.safetyProcedure?.replace(/\//g, ' ').split('*');
          // if (response.data.operationalProcedure != null && response.data.operationalProcedure != '') {
          //   var OpProcedure = response.data.operationalProcedure.split(',');

          //   this.OperationalProcedureData = this.ProcedureData.filter(x => OpProcedure.includes(x.procedureId.toString())).map(x => x.description).join(',').replace(/\//g, ' ').split('*');

          // }
          this.OperationalProcedureData = response.data?.operationalProcedure?.replace(/\//g, ' ').split('*');

          // if (response.data.documentReference != null && response.data.documentReference != '') {
          //   var DocReference = response.data.documentReference.split(',');
          //   this.ProcedureReferenceData = this.ReferenceData.filter(x => DocReference.includes(x.referenceId.toString())).map(x => x.description).join(',').replace(/\//g, ' ').split('*');

          // }
          this.ProcedureReferenceData = response.data?.procedureReference?.replace(/\//g, ' ').split('*');

          // if (response.data.procedureReference != null && response.data.procedureReference != '') {
          //   var ProReference = response.data.procedureReference.split(',');
          //   this.DocumentReferenceData = this.ReferenceData.filter(x => ProReference.includes(x.referenceId.toString())).map(x => x.description).join(',').replace(/\//g, ' ').split('*');

          // }
          this.DocumentReferenceData = response.data?.scheduleReference?.replace(/\//g, ' ').split('*');

          // console.log( this.SafetyProcedureData )
          // 



        }
        else {
          this.MaintenanceForecast = null;
        }
      })
  }

  loadReference() {
    this.unitmasterService.getMaintenanceReferences(0)
      .subscribe(response => {
        if (response.status) {
          this.ReferenceData = response.data;
        } else {
          this.ReferenceData = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  loadProcedure() {
    this.shipmasterService.getMaintenanceProcedures(0)
      .subscribe(response => {
        if (response.status) {
          this.ProcedureData = response.data;
        } else {
          this.ProcedureData = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }


  // filterParentNode(node: ExampleGroupFlatNode): boolean {
  //   if (
  //     !this.searchString ||
  //     node.groupName.toLowerCase().indexOf(this.searchString?.toLowerCase()) !==
  //       -1
  //   ) {
  //     return false
  //   }
  //   const descendants = this.treeControl.getDescendants(node)

  //   if (
  //     descendants.some(
  //       (descendantNode) =>
  //         descendantNode.groupName
  //           .toLowerCase()
  //           .indexOf(this.searchString?.toLowerCase()) !== -1
  //     )
  //   ) {
  //     return false
  //   }

  //   return true
  // }

  // search filter logic start
  filterLeafNode(node: ExampleGroupFlatNode): boolean {
    if (!this.searchString) {
      return false
    }
    return node.groupName.toLowerCase()
      .indexOf(this.searchString?.toLowerCase()) === -1

  }

  //Load My Fleet
  // loadUserFleetData() {
  //   this.userManagementService.loadUserFleet(0, this.authStatusService.userId())
  //     .subscribe(response => {
  //       this.myFleet = response.data;
  //       if (response.data.filter(x => x.fleetName == 'Default Vessels').length > 0) {
  //         this.defaultFleetId = response.data.filter(x => x.fleetName == 'Default Vessels')[0]['userFleetId'];
  //         this.filteredVessels(response.data.filter(x => x.fleetName == 'Default Vessels')[0]['userFleetId']);
  //       }
  //     });
  // }

  filteredVessels(id) {

    //this.sfm.fleetId.setValue(id);
    this.VesselId = localStorage.getItem('searchVessel');
    var vesselList = localStorage.getItem('vesselList');

    if (vesselList != null && vesselList != undefined && this.fullVesselList != undefined) {
      this.vessels = this.fullVesselList.filter(x => vesselList?.split(",").includes(x.vesselId.toString()));
    }

    if (localStorage.getItem('searchVessel')) {
      this.selectedVessel.push(this.vessels.filter(x => x.vesselId == this.VesselId));
      const merge1 = this.selectedVessel.flat(1);
      this.selectedVessel = merge1;

      this.searchForm.controls.vesselId.patchValue(JSON.parse(localStorage.getItem('searchVessel') as string));
      this.isMultiSelectDisable = true;

    }
    else {
      this.VesselId = null;
      this.isMultiSelectDisable = false;
    }

    this.page = 1; this.currentPage = 0;

  }

  //#region  Excel

  generateExcel() {
    // this.sfm.componentId.setValue(id);
    // this.sfm.type.setValue(type);  
    this.sfm.pageNumber.setValue(this.currentPage);
    this.sfm.pageSize.setValue(this.pageSize);
    if (this.VesselId == undefined || this.VesselId == null) {
      this.sfm.vesselId.setValue(0);
    }
    else {
      this.sfm.vesselId.setValue(this.VesselId);
    }
    this.sfm.excel.setValue('True');
    this.pmsHierarchyService.GetShipPmslist(this.searchForm.value)
      .subscribe(response => {
        if (response.data.length == 0)
          this.swal.info('No data to Export');
        else
          this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));
      });
  }
  exportAsXLSX(data: any[]): void {
    data = data.map(item => ({

      VesselName: item.vesselName, Component: item.shipComponentName, Code: item.shipComponentCode, Priority: item.priorityName,
      Type: item.componentType, Maker: item.makerName, ModelNo: item.modelNo, StorageLocation: item.storeLocationPosition,
      WorkingLocation: item.workLocationPosition,

    }))



    data.forEach((item) => {
      delete item.shipComponentId, delete item.vesselId, delete item.componentId, delete item.componentTypeId, delete item.componentName, delete item.priorityId,
        delete item.makerId, delete item.categoryId, delete item.counterId, delete item.workLoactionId, delete item.storeLocationId,
        delete item.departmentId, delete item.shipRecordId, delete item.capacity, delete item.referenceCode1, delete item.referenceCode2, delete item.referenceCode3,
        delete item.electronicCode, delete item.quantity, delete item.unitBased, delete item.rotate, delete item.calibrationEquipment,
        delete item.ffa, delete item.lsa, delete item.ppe, delete item.spare, delete item.tools, delete item.instrument, delete item.inactive,
        delete item.critical, delete item.environmentlyCritical, delete item.power, delete item.poles, delete item.rpm, delete item.volts, delete item.amPs, delete item.hz,
        delete item.firingOrder, delete item.frameType, delete item.specifications, delete item.dateofManufacture, delete item.categoryName,
        delete item.drawingNo, delete item.serialNo, delete item.partNo, delete item.imoNo, delete item.warranty, delete item.runningAverage,
        delete item.lifeTimeHrs, delete item.installationDate, delete item.workLocationId, delete item.storeLocation,
        delete item.status, delete item.departmentName, delete item.accountCode,
        delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
    })
    this.exportExcelService.exportAsExcelFile(data, 'PMS Overview', 'PMS Overview');
  }

  //#endregion

  GenerateExceldata(exceltype: any) {
    if (exceltype == 'OverDue') {
      this.shipmasterService.rptOverDue()
        .subscribe(response => {

          if (response.data.length == 0)
            this.swal.info('No data to Export');
          else
            this.exportOverDue(JSON.parse(JSON.stringify(response.data)));
        });
    }
    else {
      if (this.VesselId == null || this.VesselId == 0) {
        this.swal.error("Select Vessel")
      }
      else {
        if (exceltype == 'critical') {
          this.ngxUiLoaderService.start();
          this.shipmasterService.GetCrticalSpare(this.VesselId, exceltype)
            .subscribe(response => {

              let filename = "MaintenanceAndTechnicalManual_" + this.vesselName + '_' + moment(new Date()).format("DDMMYYYYhhmmss").toString();

              saveAs(environment.url + response.data[0].filePath.toString(), filename.toString());

              this.ngxUiLoaderService.stop();
            });
        }
       else if (exceltype == 'owner') {
          this.ngxUiLoaderService.start();
          this.shipmasterService.GetCrticalSpare(this.VesselId,exceltype)
            .subscribe(response => {

              let filename = "OwnerEssentialSpares" + this.vesselName + '_' + moment(new Date()).format("DDMMYYYYhhmmss").toString();

              saveAs(environment.url + response.data[0].filePath.toString(), filename.toString());

              this.ngxUiLoaderService.stop();
            });
        }
        else {
          this.shipmasterService.Getexceldata(this.VesselId, exceltype)
            .subscribe(response => {

              if (response.data.length == 0)
                this.swal.info('No data to Export');
              else
                this.exportAsXLSXData(JSON.parse(JSON.stringify(response.data)), exceltype, this.VesselId);
            });
        }
      }
    }
  }


  exportAsXLSXData(data: any[], exceltype, seletedvesselidexcel): void {
    var vesselSelected = this.vessels.filter(x => x.vesselId == seletedvesselidexcel)[0].vesselName;
    data = data.map(item => ({
      Equipment: item.shipComponentName, Spare: item.inventoryName, Unit: "pcs", Priority: item.priorityName, MinReorderlevel: item.minimumLevel, ROB: item.rob, remarks: item.remarks
    }));

    this.exportExcelService.exportAsExcelFile(data,
      exceltype == "CriticalSpare"
        ? 'Critical Spare Report '
        : 'OwnerEssential Report',

      exceltype == "CriticalSpare"
        ? 'ASM - Critical Spare list'
        : 'Owner Essential Report '
        + vesselSelected);
  }

  exportOverDue(data: any[]): void {
    data.forEach((item) => {
      if (item.counterUpdateDate != null && item.counterUpdateDate != undefined)
        item.counterUpdateDate = moment(new Date(item.counterUpdateDate)).format("DD-MMM-YYYY")
      if (item.syncFromVessel != null && item.syncFromVessel != undefined)
        item.syncFromVessel = moment(new Date(item.syncFromVessel)).format("DD-MMM-YYYY")

      delete item.vesselId, delete item.id
    })
    this.exportExcelService.exportAsExcelFile(data, "OverDueReport", 'Overdue Report');
  }
// formatRemarks(remarks: string): string {
//   if (!remarks) return '';
//   return remarks.replace(/-\s*/g, '<br>- ');
// }.

// formatRemarks(remarks: string): string {
//   if (!remarks) return '';

//   // Break input by dash and trim each part
//   const parts = remarks.split('-').map(part => part.trim()).filter(part => part);

//   // Rebuild with each item on new line prefixed by dash
//   return parts.map(part => `- ${part}`).join('<br>');
// }
formatRemarks(remarks: string): string {
  if (!remarks) return '';
  return remarks.replace(/\/\*-\s*/g, '/*-<br>');
}
getMaintenanceHistory(id){

  this.maintenanceHistoryData = [];
this.shipmasterService.GetjobsHistoryByJFId(id)
      .subscribe((response) => {
        if(response.status){
        this.maintenanceHistoryData = response.data;
}
else{
  this.maintenanceHistoryData = [];
}
      });
}

  onChange(value: string) {
    if (this.selectedOption === value) {
      this.selectedOption = null;
    } else {
      this.selectedOption = value;
    }
  }

  copyComponents() {
    if (!this.selectedVessel || this.selectedVessel.length === 0) {
      this.swal.error('Please select vessel');
      return;
    }

    if (!this.selectedOption) {
      this.swal.error('Please select Type');
      return;
    }

    const vesselIds = this.selectedVessel.toString();
    this.ngxUiLoaderService.start();

    this.shipmasterService.copyShipComponents(vesselIds, this.selectedOption)
      .subscribe((data: Blob) => {

        const blob = new Blob([data], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        });

        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = "ShipData.xlsx";
        a.click();

        window.URL.revokeObjectURL(url);

        const modal = document.getElementById('copyDataModal');
        this.resetSelection();
        const modalInstance = (window as any).bootstrap.Modal.getInstance(modal);
        modalInstance.hide();

        this.ngxUiLoaderService.stop();
      },
        (error) => {
          this.ngxUiLoaderService.stop();
          this.swal.error('Something went wrong');
        }
      );
  }

  resetSelection() {
    this.selectedVessel = [];
    this.selectedOption = null;
  }

  openCopyModal() {
    const modal = new (window as any).bootstrap.Modal(
      document.getElementById('copyDataModal'));
    modal.show();
  }

  copyDataPopup() {
    $("#copyCounterDataModal").modal('show');
    this.loadActiveVessels();
  }

    loadActiveVessels() {
    this.shipmasterService.getActiveVesselsWithComponentsandWithoutComponents(0)
      .subscribe((response) => {
        if (response.status) {
         const vessels = response.data.filter(v => v.vesselId !== this.VesselId);
         this.fromVessels = vessels.filter(v => v.hasComponents);
         this.toVessels   = vessels.filter(v => v.hasComponents);
      } else {
        this.fromVessels = [];
        this.toVessels = [];
      }
      },
        (error) => {
          console.log(error);
        })
  }

copyCounterComponents(){
 this.ngxUiLoaderService.start();

  const fromVessel = this.copyCounterComponentForm.controls.fromVessel.value;
  const toVessel = this.copyCounterComponentForm.controls.toVessel.value;
  const copyOption = this.copyCounterComponentForm.controls.copyOption.value;
  const serial = this.copyCounterComponentForm.controls.serial.value;
  const drawing = this.copyCounterComponentForm.controls.drawing.value;
  if (!fromVessel || fromVessel <= 0) {
    this.ngxUiLoaderService.stop();
    this.swal.error("Please select From Vessel.");
    return;
  }

  if (!toVessel || toVessel <= 0) {
    this.ngxUiLoaderService.stop();
    this.swal.error("Please select target Vessel.");
    return;
  }

  if (toVessel== fromVessel) {
    this.ngxUiLoaderService.stop();
    this.swal.error("Please select different target Vessel.");
    return;
  }
     this.shipmasterService.copyCounterComponents(fromVessel, toVessel, copyOption, serial, drawing)
      .subscribe({
        next: (result) => {
          this.ngxUiLoaderService.stop(); 
          if (result.status) {
            this.swal.success("Data copied successfully");
            this.copyCounterComponentForm.reset();
            this.fromVessels = [];
            this.toVessels = [];
            $("#copyCounterDataModal").modal('hide');
            // this.loaddata(0);
          } else {
            this.swal.error(result.message || "Copy failed");
          }
        },
        error: (err) => {
          this.ngxUiLoaderService.stop(); 
          console.error("CopyComponents error:", err);
          this.swal.error("An error occurred while copying components.");
        }
      });
}


  closeCopyDataModal() {
    this.copyCounterComponentForm.reset();
    $("#copyCounterDataModal").modal('hide');
    this.fromVessels = [];
    this.toVessels = [];
  }

  search($event: any) {
   const vesselId = this.searchForm.controls.vesselId.value;
   if (vesselId=='0') {
    this.swal.error('Please select vessel');
    return;
  }
  this.shipmasterService.loadCMSIddata(vesselId, $event.query).subscribe(
    (response) => {
      this.selected = response; 
    }
  );
}

}
