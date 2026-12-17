import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { TreeNode } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { PaginatorState } from 'primeng/paginator';
import { finalize } from 'rxjs';
import { CommonHistoryPopupComponentComponent } from 'src/app/Pages/common/common-history-popup-component/common-history-popup-component.component';
import { PaginatedListBase } from 'src/app/Pages/common/pagination/paginated-list.base';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { TemplateTree } from 'src/app/Pages/Models/response-model';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { moduleEnum, VesselLevelNavEnum } from 'src/app/Pages/Shared/rights-enum';
import { CentralAuditLogService } from 'src/app/services/central-audit-log.service';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { PMSHierarchyService } from 'src/app/services/pmshierarchy.service';
import { RouteService } from 'src/app/services/route.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselLevelService } from 'src/app/services/vessel-level.service';
import { environment } from 'src/environments/environment';
declare let Swal: any, $: any;
@Component({
  selector: 'app-ship-component-list',
  templateUrl: './ship-component-list.component.html',
  styleUrls: ['./ship-component-list.component.css'],
  providers: [DialogService]
})
export class ShipComponentListComponent extends PaginatedListBase implements OnInit {
  selectedId: any = '0'; lastTreeVesselId: any = null
  selectedType: any = 'component';


  // ---------- Side Filter ----------
  machineryComponents: any[] = [];
  vessels: any[] = [];
selected: any[] = [];      // suggestions for the Machinery Component autocomplete
searchFormMain: FormGroup;
isSearch = false;
shipComponent: any[] = [];

originOptions = [
  { label: 'Auto', value: 'Auto' },
  { label: 'Manual', value: 'Manual' },
];

private readonly defaultSearch = {
  sfVesselId: '',
  shipComponentName: '',
  shipComponentCode: '',
  serialNo: '',
  sfMacComponentId: '',
  origin: '',
  filterType: 8,
};

private sideFilterValues() {
  const raw: any = { ...this.searchFormMain.getRawValue() };
  const mc = raw.machineryComponent;
  raw.sfMacComponentId = (mc && typeof mc === 'object') ? mc.macComponentId : '';
  delete raw.machineryComponent;
  return raw;
}

  ShipComponentId: any; Id: any; searchForm: FormGroup; selection: any[]; 
  rights: RightsModel; dataSource: any[];
  VesselId: any; targetLoc: string;public dataSourceTree: any;activeNode: any;activeMaker: any;
  firstGroupId: number;


  constructor(private fb: FormBuilder,
    private exportExcelService: ExportExcelService, private router: Router,
    private vesselLevelService: VesselLevelService, private route: ActivatedRoute, public dialog: DialogService, private vesselService: VesselLevelService,
    private swal: SwalToastService, private userManagementService: UserManagementService,private activeRoute: RouteService,
    private centralAuditLogService: CentralAuditLogService,private pmsHierarchyService: PMSHierarchyService,private loader: NgxUiLoaderService) 
    { super() }

  ngOnInit(): void {
    $('#shipComponent').addClass('active');
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp(
        'Your session has expired. please log in again to continue',
      );
      this.router.navigateByUrl('/login');
    }

    this.ShipComponentId = atob(this.route.snapshot.paramMap.get('id')!);
    this.Id = atob(this.route.snapshot.paramMap.get('id')!);
    this.VesselId = atob(this.route.snapshot.paramMap.get('vesselId')!);

    this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      vesselId: ['0'],
      excel: [''],
      componentId:[''],
      type:['']
    });

    if (this.targetLoc == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.searchForm.controls.vesselId.setValue(environment.vesselId);
    }

    this.loadRights();
    this.loadTemplateTree('Default');
    if (this.targetLoc == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.searchForm.controls.vesselId.setValue(environment.vesselId);
      this.searchForm.controls.vesselId.disable();
      this.loadTemplateTree('Default');
      this.loadShipComponents(0,0,'component');
    }
    else 
    //   {
    //   if (localStorage.getItem('searchVessel')) {
    //     this.searchForm.controls.vesselId.patchValue(
    //       JSON.parse(localStorage.getItem('searchVessel') as string),
    //     );
    //     this.VesselId = localStorage.getItem('searchVessel');
        
    //     this.loadShipComponents(0,0,'component');
    //   }
    //   else {
    //     this.VesselId = null;
    //   }
    // }
    this.activeRoute.getVessel().subscribe(vesselId => {
      if (vesselId) {
        this.VesselId = vesselId;
        this.searchForm.controls.vesselId.setValue(vesselId);
        this.pageNumber = 0;
        this.first = 0;
        this.loadShipComponents(0,0,'component');
      }
    });

    // Side Filter
  this.searchFormMain = this.fb.group({ ...this.defaultSearch });
  this.loadVessels();
  this.loadMachineryComponents();
  }

  get sfm() {
    return this.searchForm.controls;
  }

  // ngAfterViewInit() {
  //     if (this.targetLoc == 'Vessel') {
  //       this.VesselId = environment.vesselId;
  //       this.searchForm.controls.vesselId.setValue(environment.vesselId);
  //       this.searchForm.controls.vesselId.disable();
  //       this.loadData(0);
  //     }
  //     else {
  //       if (localStorage.getItem('searchVessel')) {
  //         this.searchForm.controls.vesselId.patchValue(JSON.parse(localStorage.getItem('searchVessel') as string));
  //         this.VesselId = localStorage.getItem('searchVessel');
  //         this.loadData(0);
  //       }
  //       else {
  //         this.VesselId = null;
  //       }
  //     }
  //   }

  loadRights() {
    this.userManagementService
      .checkAccessRight(moduleEnum.PMS, VesselLevelNavEnum.ShipComponent)
      .subscribe(
        (response) => {
          if (response.status) {
            this.rights = response.data;
          } else {
            this.rights = new RightsModel();
            this.rights.addRight =
              this.rights.ammendRight =
              this.rights.deleteRight =
              this.rights.importRight =
              this.rights.viewRight =
                false;
          }
          if (!this.rights.viewRight) {
            alert('you have no view right');
            this.router.navigate(['welcome']);
          }
        },
        (error) => {
          console.log(error);
        },
      );
  }

  loadData(flag?: any) {
  this.loadShipComponents(flag, this.selectedId, this.selectedType);
}

  loadShipComponents(status: number, componentId, type) {
  this.selection = [];
  if (this.VesselId == 0 || this.VesselId == null) {
    this.swal.info('Please select Vessel.');
    return;
  }

  this.sfm.pageNumber.setValue(this.pageNumber);
  this.sfm.pageSize.setValue(this.rows);
  this.sfm.excel.setValue('False');
  this.sfm.componentId.setValue(componentId);
  this.sfm.type.setValue(type);
  localStorage.setItem('searchCompany', JSON.stringify(this.searchForm.value));

  const payload = this.isSearch
    ? { ...this.searchForm.value, ...this.searchFormMain.getRawValue() }
    : this.searchForm.value;

  const request$ = this.isSearch
    ? this.vesselLevelService.ShipComponentSearch(payload)
    : this.vesselLevelService.GetShipComponent(this.searchForm.value);

  // Tree: sirf tab load karo jab vessel badla ho
  if (this.lastTreeVesselId !== this.VesselId) {
    this.lastTreeVesselId = this.VesselId;

    this.pmsHierarchyService.getTemplateTreeBySP(this.VesselId)
      .subscribe({
        next: (data: TemplateTree[]) => {
          if (data && data.length > 0) {
            this.firstGroupId = data[0]["groupId"];
            this.dataSourceTree = this.transformData(data);
          } else {
            this.dataSourceTree = [];
          }
        },
        error: (err) => {
          console.log(err);
          this.dataSourceTree = [];
        },
      });
  }

  // Components load
  this.loader.start();
  request$.pipe(finalize(() => this.loader.stop())).subscribe({
    next: (response) => {
      this.flag = status;
      this.dataSource = response.data;
      this.PageTotal = response.total;

      if (response.total == 0) {
        this.first = 0; // Normalization Pagination Gurmani
      }
    },
    error: () => {
      this.dataSource = [];
      this.PageTotal = 0;
    },
  });
}

  routerLinkAdd() {
    if (this.sfm.vesselId.value == 0) {
      this.swal.error('Please select the Ship then click on add button');
      return;
    }
    this.router.navigateByUrl(
      '/ship/addshipComponent' +
        '/' +
        btoa('0') +
        '/' +
        btoa(this.sfm.vesselId.value),
    );
  }

  routerLinkUpdate(shipComponentId, vesselId) {
    this.router.navigateByUrl(
      '/ship/addshipComponent' +
        '/' +
        btoa(shipComponentId) +
        '/' +
        btoa(vesselId),
    );
  }

  DeleteData() {
    var message = '';
    var title = '';

    // if (this.flag == 1) {
    //   message = "Un-archived successfully.";
    //   title = "you want to un-archive data."
    // }
    // else {
    message = 'Archived successfully.';
    title = 'you want to archive data.';

    // }
    const numSelected = this.dataSource.filter((val) =>
      this.selection?.includes(val),
    );
    if (numSelected.length > 0) {
      Swal.fire({
        title: 'Are you sure?',
        text: title,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes',
        cancelButtonText: 'No',
      }).then((result) => {
        if (result.value) {
          this.vesselLevelService.ArchiveShipComponent(numSelected).subscribe(result => {
            this.selection = [];
            this.swal.success(message);
            this.loadShipComponents(this.flag,this.sfm.componentId.value,this.sfm.type.value);
          })


        }
      });
    } else {
      this.swal.info('Select at least one row');
    }
  }
  UnArchiveData() {
    var message = '';
    var title = '';
    // if (this.flag == 1) {
    message = 'Un-archived successfully.';
    title = 'you want to un-archive data.';
    // }
    // else {
    //   message = "Archived successfully.";
    //   title = "you want to archive data."

    // }
    const numSelected = this.dataSource.filter((val) =>
      this.selection?.includes(val),
    );
    if (numSelected.length > 0) {
      Swal.fire({
        title: 'Are you sure?',
        text: title,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes',
        cancelButtonText: 'No',
      }).then((result) => {
        if (result.value) {
          this.vesselLevelService.UnArchiveShipComponent(numSelected).subscribe(result => {
            this.selection = [];
            this.swal.success(message);
            this.loadShipComponents(this.flag,this.sfm.componentId.value,this.sfm.type.value);
          })

        }
      });
    } else {
      this.swal.info('Select at least one row');
    }
  }

  applyFilter() {
    //this.page = 1;
    this.pageNumber = 0;
    this.first = 0;
    this.loadShipComponents(this.flag,this.sfm.componentId.value,this.sfm.type.value);
  }
  clearSearchInput() {
    this.sfm.keyword.setValue('');
    this.applyFilter();
  }
//  onChangePage(event: PaginatorState) {
//         this.first = event.first ?? 0;
//       }
//       onPageChange(event: any) {
//     if (event == undefined) {

//     }
//     else {
//       this.rows = event.rows;
//       this.pageNumber = event.page;
//        this.loadShipComponents(this.flag,this.sfm.componentId.value,this.sfm.type.value);
//     }
//   }
  generateExcel() {
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('True');
    this.vesselLevelService
      .GetShipComponent(this.searchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0) this.swal.info('No data to Export');
        else this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));
      });
  }
  exportAsXLSX(data: any[]): void {
    data = data.map((item) => ({
      VesselName: item.vesselName,
      Name: item.shipComponentName,
      Code: item.shipComponentCode,
      MachineryComponent: item.componentName,
      SerialNo: item.serialNo,
      Critical: item.isCritical == true ? 'Yes' : 'No',
    }));
    this.exportExcelService.exportAsExcelFile(
      data,
      'Ship Component',
      'Ship Component',
    );
  }

  Updatedata(id) {
    this.router.navigateByUrl('/ship/addShipComponent?id=' + id);
  }

   
  getLink(Id) {
    return `${btoa(Id)}`;
  }

   loadDataComponentMasterToStatus(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.loadShipComponents(value,this.sfm.componentId.value,this.sfm.type.value);
  }

  openHistoryPopup(row: any) {
    const tableName = 'tblShipComponents';
    const pk = row.shipComponentId.toString();

    this.centralAuditLogService
      .getRecordHistory(tableName, pk)
      .subscribe((logs: any[]) => {
        if (!logs || logs.length === 0) {
          this.swal.info('No history found for this record.');
          return;
        }

        let totalRelated = 0;
        logs.forEach((log) => {
          if (log.relatedRecordsCount > 0) {
            totalRelated += log.relatedRecordsCount;
          }
        });

        const groupData = {
          tableName: logs[0].tableName || tableName,
          primaryKey: pk,
          recordName: logs[0].recordName || pk,
          latestOperation: logs[0].operation,
          latestUser: logs[0].userName,
          lastChangeDate: logs[0].changedDate,
          totalChanges: logs.length,

          totalRelatedCount: totalRelated,

          history: logs,
        };

        this.dialog.open(CommonHistoryPopupComponentComponent, {
          showHeader: false,
          width: '90%',
          styleClass: 'outside-scroll-dialog',
          contentStyle: { overflow: 'auto', padding: '0' },
          baseZIndex: 10000,
          dismissableMask: true,
          data: {
            auditGroupData: groupData,
          },
        });
      });
  }

  //#region  Hirarchy

 CrearHierarchy() {

    this.activeNode = null;
    $('.treeDataClear').val('');
    // this.loadTemplateTree('Default');
    this.loadShipComponents(0,0,'component');
  }
  
 loadTemplateTree(type) {
 this.loader.start();
    if (type == 'NoCode') {
      $('#btnHide').hide();
      $('#btnShow').show();
      this.pmsHierarchyService.getTemplateTreeNew(0)
        .subscribe({
          next: (data: TemplateTree[]) => {
            this.activeMaker = data[0]["groupId"];
            this.searchForm.controls.type.setValue('group');
            this.searchForm.controls.componentId.setValue(data[0]["groupId"]);
            this.dataSourceTree = this.transformData(data);
            this.loader.stop();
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
            this.loader.stop();
          },
          error: (err) => {
            console.log(err)
          }
        });
}
else{
      $('#btnHide').show();
      $('#btnShow').hide();
      //this.pmsHierarchyService.getTemplateTreeNew()
        this.pmsHierarchyService.getTemplateTreeBySP(this.VesselId)
        .subscribe({
          next: (data: TemplateTree[]) => {
            if (data.length > 0) {
              this.firstGroupId = data[0]["groupId"];
              this.activeMaker = data[0]["groupId"];

              this.searchForm.controls.type.setValue('group');
              this.searchForm.controls.componentId.setValue(data[0]["groupId"]);

              this.dataSourceTree = this.transformData(data);

              this.loader.stop();
            }
            else {
              this.loader.stop();
            }
          },
          error: err => {
            console.log(err)
            this.loader.stop();
          }
        });
    }
   }
  }

transformData(data: TemplateTree[]): TreeNode[] {
  if (!data || !Array.isArray(data)) {
    return [];
  }

  return data.map(node => {
    // Pehle children ko recursively transform karein (Multi-level N-depth tak apne aap jayega)
    let childNodes: TreeNode[] = [];

    if (node.subGroup) {
      if (typeof node.subGroup === 'object' && !Array.isArray(node.subGroup)) {
        childNodes = this.transformData(Object.values(node.subGroup));
      } else if (Array.isArray(node.subGroup) && node.subGroup.length > 0) {
        childNodes = this.transformData(node.subGroup);
      }
    }

    const treeNode: TreeNode = {
      label: node.groupName,
      data: {
        groupId: node.groupId,
        type: node.type,
        groupType: (node as any).groupType, // Optional: 'Group' | 'SubGroup' | 'Component' | 'SubComponent'
        groupName: node.groupName,
        subGroup: node.subGroup || [],
      },
      children: childNodes // Hamesha array rahega (empty [] ya filled)
    };

    return treeNode;
  });
}
  //#endregion

  //Sidebar Filter
loadShipNames() {
  this.vesselLevelService.getShipComponentNames(0, this.VesselId).subscribe((response) => {
    // the API returns plain text, so wrap each name for the dropdown
    this.shipComponent = response.status
      ? response.data.map((n: string) => ({ label: n, value: n }))
      : [];
  });
}

SearchSubmit() {
  this.first = 0;
  this.pageNumber = 0;
  this.isSearch = true;
  this.loadData(this.flag);    // keeps the selected vessel and tree node
}

ResetSearch() {
  this.isSearch = false;
  this.first = 0;
  this.pageNumber = 0;
  this.searchFormMain.reset({ ...this.defaultSearch });
  this.loadData(this.flag);
}

search($event: any) {
  this.vesselLevelService.loadautoMachineryComponents($event.query).subscribe(
    (response) => {
      this.selected = response;
    }
  );
}

loadVessels() {
  this.userManagementService.getUserVesselHierarchy().subscribe((response) => {      // CHANGE: your real service and method
    this.vessels = response.status ? response.data : [];
  });
}

loadMachineryComponents() {
  this.vesselLevelService.getMachineryComponentOptions(0).subscribe((response) => {
    this.machineryComponents = response.status
      ? response.data.map((c: any) => ({
          label: c.componentCode ? `${c.componentName} (${c.componentCode})` : c.componentName,
          value: c.macComponentId
        }))
      : [];
  });
}


}

