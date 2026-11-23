import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { TreeNode } from 'primeng/api/treenode';
import { DialogService } from 'primeng/dynamicdialog';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { TemplateTree } from 'src/app/Pages/Models/response-model';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { MachineryNavEnum, moduleEnum } from 'src/app/Pages/Shared/rights-enum';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { MachineryService } from 'src/app/services/machinery.service';
import { PMSHierarchyService } from 'src/app/services/pmshierarchy.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { Workbook } from 'exceljs';
import * as fs from 'file-saver';
import { CommonHistoryPopupComponentComponent } from 'src/app/Pages/common/common-history-popup-component/common-history-popup-component.component';
import { CentralAuditLogService } from 'src/app/services/central-audit-log.service';
import { PaginatedListBase } from 'src/app/Pages/common/pagination/paginated-list.base';
import { finalize } from 'rxjs/operators';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { LibraryService } from 'src/app/services/library.service';

declare let Swal: any, $: any;
@Component({
  selector: 'app-component-machinery-hirarchy',
  templateUrl: './component-machinery-hirarchy.component.html',
  styleUrls: ['./component-machinery-hirarchy.component.css'],
      providers: [DialogService]
})
export class ComponentMachineryHirarchyComponent extends PaginatedListBase implements OnInit{

  // ---------- Side Filter ----------
searchFormMain: FormGroup;
isSearch = false;

makers: any[] = [];
componentLibraries: any[] = [];

originOptions = [
  { label: 'Auto', value: 'Auto' },
  { label: 'Manual', value: 'Manual' },
];

private readonly defaultSearch = {
  componentName: '',
  componentCode: '',
  makerId: '',
  modelNo: '',
  libComponentId: '',
  partNo: '',
  origin: '',
  version: '',
  filterType: 8,        // 8 = Match All, 9 = Match Any
};

componentNames: any[] = [];


ComponentId: any; searchForm: FormGroup;selection: any[];componentForm: FormGroup; 
Id: any; rights: RightsModel; dataSource: any[];
vessels:any[]; firstGroupId: number;
singleComponentWithVesselsForm: FormGroup;  targetLoc: string;
ComponentName:string; activeMaker: any;public dataSourceTree: any;activeNode: any; Type: any;
selectedId: any = 'All';
selectedType: any = 'component';
isModalOpen: boolean = false;
currentStep: number = 1;
isDragging: boolean = false;
selectedFile: File | null = null;
reportDownloaded: boolean = false;
showConfirmPopover: boolean = false;
commitCompleted: boolean = false;
isCommitting: boolean = false;
skipped: any[] = [];
skippedCount: number = 0;
autoCreateCount: number = 0;
steps = [
    { num: 1, label: 'Upload' },
    { num: 2, label: 'Validate' },
    { num: 3, label: 'Review' },
    { num: 4, label: 'Commit' }
  ];

 validationChecks = [
  { name: 'Required columns present (All 3 sheets)', result: 'Passed', details: 'Sheet1_Machinery, Sheet2_Jobs, Sheet3_Spares verified' },
  { name: 'Data types & FREQUENCY enum validation', result: 'Passed', details: 'Running Hours / Calendar Days enums valid' },
  { name: 'Cross-sheet FK validation (ML_CODE)', result: 'Passed', details: 'Every ML_CODE in Sheet 2 & 3 exists in Sheet 1' },
  { name: 'Central Library duplicate detection', result: 'Warnings', details: '22 potential CL duplicates found across entities' },
  { name: 'Auto-create Central Library queue check', result: 'Warnings', details: '39 new CL entries will be flagged for Admin Review' }
];
  isResolveModalOpen: boolean = false;
  selectedConflictIndex: number = 0;
  activeFilter: string = 'All';
  totalMachinery: number = 0;
  totalJobs: number = 0;
  totalSpares: number = 0;
  autoLinkSummary: any[] = [];
  duplicateCount: number = 0;
 conflicts: {
    id: number;
    entityType: 'Machinery' | 'Jobs' | 'Spares';
    code: string;  
    name: string;    
    mlCode: string;
    impAttr1: string; 
    extAttr1: string;  
    impAttr2: string;  
    extAttr2: string;  
    action: string | null;
    resolved: boolean;
    isVersionConflict?: boolean;
  }[] = [];
  duplicates: {
    id: number;
    entityType: 'Machinery' | 'Jobs' | 'Spares';
    code: string;  
    name: string;    
    mlCode: string;
    impAttr1: string; 
    extAttr1: string;  
    impAttr2: string;  
    extAttr2: string;  
    action: string | null;
    resolved: boolean;
    isVersionConflict?: boolean;
  }[] = [];
validationErrors: any[] = [];
selectedVessels: any[] = [];
finalMachineryToImport: number = 0;
finalJobsToImport: number = 0;
finalSparesToImport: number = 0;
  constructor(private fb: FormBuilder,private loader: NgxUiLoaderService,
      private exportExcelService: ExportExcelService, private router: Router,
      private machineryService: MachineryService, private route: ActivatedRoute, public dialog: DialogService,
      private swal: SwalToastService,private pmsHierarchyService: PMSHierarchyService, 
      private userManagementService: UserManagementService,private vesselManagementService: VesselManagementService,
      private centralAuditLogService: CentralAuditLogService, private typeService: TypemasterService,private libraryService: LibraryService,) {
        super(); //Normalization Pagination Gurmani
       }
ngOnDestroy() {
    $('#componentMachineryHirarchy').removeClass('active');
  }

  ngAfterViewInit() {
    setTimeout(() => {
      $('#componentMachineryHirarchy').addClass('active');
    }, 500)
  }
ngOnInit(): void {

const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    }
this.ComponentId = atob(this.route.snapshot.paramMap.get('id')!);
    this.Id = atob(this.route.snapshot.paramMap.get('id')!);


this.searchForm = this.fb.group({
       pageNumber: [''],
      // pageSize: [this.pageSize],
      pageSize: [this.rows],
      status: ['0'],
      componentId: ['0'],
      type: [''],
      keyword: [''],
      excel: [''],
      types: ['Hierarchy'],
      makerId: ['0']
    });

 this.searchFormMain = this.fb.group({ ...this.defaultSearch });

   this.loadMakers();
  this.loadComponentLibraries();
  this.loadComponentNames();
    
    this.loadComponentList('All','component',0)
    this.loadTemplateTree('Default');
this.loadRights();


}
  get sfm() { return this.searchForm.controls };
 loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, MachineryNavEnum.ComponentMachineryHirarchy).subscribe((response) => {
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
 CrearHierarchy() {
  
    this.activeNode = null;
    $('.treeDataClear').val('');
     this.loadTemplateTree('Default');
     this.loadComponentList('All','component',0)
  }
  loadTemplateTree(type) {
//  this.ngxUiLoaderService.start();
    if (type == 'NoCode') {
      $('#btnHide').hide();
      $('#btnShow').show();
      this.pmsHierarchyService.getTemplateTreeNew(0)
        .subscribe({
          next: (data: TemplateTree[]) => {
            this.activeMaker = data[0]["groupId"];
            // this.searchForm.controls.type.setValue('group');
            this.searchForm.controls.componentId.setValue(data[0]["groupId"]);
            this.dataSourceTree = this.transformData(data);
            // this.ngxUiLoaderService.stop();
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
        this.machineryService.getTemplateTreeBySPCentral(0)
        .subscribe({
          next: (data: TemplateTree[]) => {
            if (data.length > 0) {
              this.firstGroupId = data[0]["groupId"];
              this.activeMaker = data[0]["groupId"];

              // this.searchForm.controls.type.setValue('group');
              this.searchForm.controls.componentId.setValue(data[0]["groupId"]);

              this.dataSourceTree = this.transformData(data);
              // this.ngxUiLoaderService.stop();
            }
            else {
              // this.ngxUiLoaderService.stop();
            }
          },
          error: err => {
            console.log(err)
            // this.ngxUiLoaderService.stop();
          }
        });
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

  loadComponentList(id, type, status) {
    this.selectedId = id;
    this.selectedType = type;
    this.flag = status;
    this.activeMaker = id;
    this.Type = type;
    this.sfm.componentId.setValue(id);
    this.sfm.type.setValue(type);
    this.sfm.status.setValue(status);
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('False');
    this.loader.start();
    //Side Filter
    const payload = this.isSearch
  ? { ...this.searchForm.value, ...this.searchFormMain.getRawValue() }
  : this.searchForm.value;

const request$ = this.isSearch
  ? this.machineryService.PmsMasterSearch(payload)
  : this.machineryService.GetPmslist(this.searchForm.value);

    this.machineryService.GetPmslist(this.searchForm.value)
       request$
      .pipe(finalize(() => this.loader.stop()))
      .subscribe({
        next: (response) => {
          if (response.status) {
            this.dataSource = response.data;
            this.PageTotal = response.total;
          } else {
            this.dataSource = [];
          }
        },
        error: (err) => {
          this.dataSource = [];
          this.PageTotal = 0;
          this.swal.info('Something went wrong. Please try again.');
        },
      });

    // this.FetchComponentData(null);
  }


 getLink(Id) {
    return `${btoa(Id)}`;
  }


  addVersion(id){
const formData = new FormData();
this.componentForm.controls.macComponentId.setValue(id);
formData.append('data', JSON.stringify(this.componentForm.value));
  this.machineryService.AddComponentMachineryVersion(formData)
      .subscribe(data => {
        if (data.message == "updated") {
          this.swal.success('Version added successfully.');
           this.loadComponentList(this.sfm.componentId.value,this.sfm.type.value,this.flag);
        }     
        else {
          (error) => {
            //  this.loader.stop();
          }
        }
      });
}
// onPageChange(event: any) {
//     if (event == undefined) {

//     }
//     else {
//       this.rows = event.rows;
//       this.pageNumber = event.page;
//        this.loadComponentList(this.sfm.componentId.value,this.sfm.type.value,this.flag);
//     }
//   }

//    onChangePage(event: PaginatorState) {
//         this.first = event.first ?? 0;
//       }
  loadDataComponentMasterToStatus(value: number) {
      this.pageNumber = 0;
      this.first = 0;
      this.flag=value;
       this.loadComponentList('All',this.sfm.type.value,value);
    }
  
      applyFilter() {
    //this.page = 1; 
    this.pageNumber = 0;
    this.first = 0;
     this.loadComponentList(this.sfm.componentId.value,'component',this.flag);
  }
  clearSearchInput() {
    this.sfm.componentId.setValue('All');
    this.sfm.keyword.setValue('');
    this.applyFilter()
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
          this.machineryService.ArchiveComponentMachinery(numSelected).subscribe(result => {
            this.selection = [];
            this.swal.success(message);
            this.loadComponentList(this.sfm.componentId.value,this.sfm.type.value,this.flag);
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
          this.machineryService.UnArchiveComponentMachinery(numSelected).subscribe(result => {
            this.selection = [];
            this.swal.success(message);
             this.loadComponentList(this.sfm.componentId.value,this.sfm.type.value,this.flag);
          })

        }
      })

    } else {
      this.swal.info('Select at least one row')
    }


  }

  generateExcel() {
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('True');
    this.sfm.componentId.setValue("All");
    this.machineryService.GetPmslist(this.searchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0)
          this.swal.info('No data to Export');
        else
          this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

      });
  }
  exportAsXLSX(data: any[]): void {
    data = data.map(item => ({
      Name: item.componentName, Code: item.componentCode, Maker: item.makerName,LibraryComponent: item.libraryComponentName,
      PartNo: item.partNo, Critical: item.isCritical == true ? 'Yes' : 'No',Origin: item.isAutoSaved==true?'Auto':'Manual'
    }));
    this.exportExcelService.exportAsExcelFile(data, 'Component Machinery', 'Component Machinery');
  }
  onComponentVesselsSubmit(){}

  closecomponentLinkWithVesselsModal(){
  $("#componentLinkWithVessels").modal('hide');
  this.selectedVessels = [];
}
 getChecked(vesselId: number): boolean {
  return this.selectedVessels.includes(vesselId);
}


updateCheckbox(event: any) {
  const vesselId = Number(event.target.value);
  const isChecked = event.target.checked;

  if (isChecked) {
    this.selectedVessels.push(vesselId);
  } else {
    const index = this.selectedVessels.findIndex(x => x === vesselId);
    if (index !== -1) {
      this.selectedVessels.splice(index, 1);
    }
  }

  this.selectedVessels = [...new Set(this.selectedVessels)];
}

isAllSelected(): boolean {
  return (this.vessels?.length ?? 0) > 0 &&
         this.selectedVessels.length === this.vessels.length;
}

toggleSelectAll(event: any) {
  const isChecked = event.target.checked;

  if (isChecked) {
    // Saare vessel IDs select karo
    this.selectedVessels = this.vessels.map(v => v.vesselId);
  } else {
    // Sab remove karo
    this.selectedVessels = [];
  }
}

  openModal() {
  this.resetWizard(); 
  this.isModalOpen = true;
}

closeModal() {
  this.isModalOpen = false;
}

get selectedFileInfo(): { name: string, size: string } | null {
    if (!this.selectedFile) return null;
    return {
      name: this.selectedFile.name,
      size: (this.selectedFile.size / (1024 * 1024)).toFixed(2) + ' MB'
    };
  }

  get currentStepMeta() {
    switch (this.currentStep) {
      case 1: return { shortUpper: 'UPLOAD', fullTitle: 'File Upload' };
      case 2: return { shortUpper: 'VALIDATE', fullTitle: 'Validation Results' };
      case 3: return { shortUpper: 'REVIEW', fullTitle: 'Conflict Review' };
      case 4: return { shortUpper: 'COMMIT', fullTitle: 'Final Commit' };
      default: return { shortUpper: '', fullTitle: '' };
    }
  }

  goToStep(step: number) {
    this.currentStep = step;
    this.showConfirmPopover = false; 
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    this.isDragging = false;
  }

  onFileDrop(event: DragEvent) {
    event.preventDefault();
    this.isDragging = false;
    if (event.dataTransfer && event.dataTransfer.files.length > 0) {
      this.selectedFile = event.dataTransfer.files[0];
    }
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
    }
  }

  removeFile() {
    this.selectedFile = null;
  }

  openConfirmModal() {
    this.showConfirmPopover = true;
  }

  closeConfirmModal() {
    this.showConfirmPopover = false;
  }

 resetWizard() {
    this.currentStep = 1;
    this.selectedFile = null;
    this.commitCompleted = false;
    this.reportDownloaded = false;
    
    this.validationErrors = [];
    this.conflicts = [];
    this.autoLinkSummary = [];
    this.totalMachinery = 0;
    this.totalJobs = 0;
    this.totalSpares = 0;
  }

 get resolvedCount() {
  return (this.conflicts || []).filter(c => c.resolved).length;
}

get progressPercent() {
  if (!this.conflicts || this.conflicts.length === 0) return 0;
  return (this.resolvedCount / this.conflicts.length) * 100;
}

 openResolveModal() {
  if (this.conflicts && this.conflicts.length > 0) {
    this.isResolveModalOpen = true;
  } else {
    this.swal.warning('There are no conflicts to resolve. Everything looks good!');
 
  }
}

  closeResolveModal() {
    this.isResolveModalOpen = false;
  }

  selectConflict(index: number) {
    this.selectedConflictIndex = index;
  }

  prevConflict() {
    if (this.selectedConflictIndex > 0) {
      this.selectedConflictIndex--;
    }
  }
hasSelectedActions(): boolean {
  const validActions = ['keep', 'import', 'create_version', 'skip'];
  return this.filteredConflicts.some(c => !c.resolved && validActions.includes(c.action || ''));
}

applyResolution() {
  const validActions = ['keep', 'import', 'create_version', 'skip'];
  let appliedAny = false;

  this.filteredConflicts.forEach(c => {
    if (!c.resolved && validActions.includes(c.action || '')) {
      c.resolved = true;
      appliedAny = true;
    }
  });

  if (appliedAny) {
    const nextUnresolvedIndex = this.filteredConflicts.findIndex(c => !c.resolved);
    
    if (nextUnresolvedIndex !== -1) {
      this.selectedConflictIndex = nextUnresolvedIndex;
    }
  } else {
    this.swal.error('Please select an action before applying.'); 
  }
}

  resolveAndContinue() {
    this.closeResolveModal();
    this.goToStep(3); 
  }


downloadConflictReport(): void {
  if (this.conflicts.length === 0) {
     this.swal.warning('No data to Export');
    return;
  }

  this.reportDownloaded = true;
  this.loader.start();

  try {
    const data = JSON.parse(JSON.stringify(this.conflicts));
    this.exportConflictAsXLSX(data);
  } catch (error) {
    console.error('Error exporting conflict report:', error);
  } finally {
    this.loader.stop();
    setTimeout(() => {
      this.reportDownloaded = false;
    }, 5000);
  }
}

exportConflictAsXLSX(data: any[]): void {
  const excelData = data.map(item => ({
    'Entity Type': item.entityType,
    'Linked MlCode': item.mlCode,
    'Imported Maker ': item.impAttr1,
    'Existing Maker ': item.extAttr1,
    'Imported Model ': item.impAttr2,
    'Existing Model ': item.extAttr2,
    'Conflict Type': 'Duplicate ' + item.entityType.toLowerCase(),
    'Resolution Status': item.resolved ? `Resolved (${item.action})` : 'Unresolved'
  }));

  this.exportExcelService.exportAsExcelFile(
    excelData,
    'CL_Conflict_Report_ML_Bulk_Import',
    'Conflict Report'
  );
}

get conflictWarningMessage(): string {
  const unresolvedEntities = ['Machinery', 'Jobs', 'Spares']
    .map(entityType => {
      const count = (this.conflicts || []).filter(c => c.entityType === entityType && !c.resolved).length;
      return count > 0 ? `${count} ${entityType.toLowerCase()}` : null;
    })
    .filter(item => item !== null);

  if (unresolvedEntities.length === 0) return '';
  if (unresolvedEntities.length === 1) return `${unresolvedEntities[0]} conflicts must be resolved before commit.`;

  const last = unresolvedEntities.pop();
  return `${unresolvedEntities.join(', ')} and ${last} conflicts must be resolved before commit. Review each conflict.`;
}

get dynamicAutoLinkSummary() {
  if (!this.autoLinkSummary || this.autoLinkSummary.length === 0) return [];

  return this.autoLinkSummary.map(row => {
    const entityConflicts = (this.conflicts || []).filter(c => c.entityType === row.entity);
    const total = entityConflicts.length;
    const resolved = entityConflicts.filter(c => c.resolved).length;
    
    return {
      ...row,
      totalConflicts: total,
      isFullyResolved: total > 0 && total === resolved,
      displayState: total === 0 ? '0 conflicts' : `${total} conflicts`
    };
  });
}

attemptFinalCommit() {
  const totalLength = this.conflicts ? this.conflicts.length : 0;
  const unresolvedCount = totalLength - this.resolvedCount;
  
  if (unresolvedCount > 0) {
    this.swal.warning(`You still have ${unresolvedCount} unresolved conflict(s). Please review and resolve all conflicts before proceeding to the final commit.`);
    return; 
  }

  const getBypassedCount = (entityType: string) => {
    const dupes = (this.duplicates || []).filter((d: any) => d.entityType === entityType).length;
    
    const rejectedConflicts = (this.conflicts || []).filter((c: any) => 
       c.entityType === entityType && (c.action === 'keep' || c.action === 'skip')
    ).length;
    
    const skips = (this.skipped || []).filter((s: any) => s.entityType === entityType).length;

    return dupes + rejectedConflicts + skips;
  };

  this.finalMachineryToImport = Math.max(0, (this.totalMachinery || 0) - getBypassedCount('Machinery'));
  this.finalJobsToImport = Math.max(0, (this.totalJobs || 0) - getBypassedCount('Jobs'));
  this.finalSparesToImport = Math.max(0, (this.totalSpares || 0) - getBypassedCount('Spares'));

  if (this.finalMachineryToImport === 0 && this.finalJobsToImport === 0 && this.finalSparesToImport === 0) {
    this.swal.warning("There is no new data to save. All records are either exact duplicates, skipped, or you chose to 'Keep Existing' / 'Skip'.");
    return; 
  }
  
  this.goToStep(4);
}

get machineriesCount() { return (this.conflicts || []).filter(c => c.entityType === 'Machinery').length; }
get jobsCount() { return (this.conflicts || []).filter(c => c.entityType === 'Jobs').length; }
get sparesCount() { return (this.conflicts || []).filter(c => c.entityType === 'Spares').length; }

get filteredConflicts() {
  if (!this.conflicts) return [];
  if (this.activeFilter === 'All') return this.conflicts;
  return this.conflicts.filter(c => c.entityType === this.activeFilter);
}

get currentConflict() {
  return this.filteredConflicts[this.selectedConflictIndex];
}

setFilter(filter: string) {
  this.activeFilter = filter;
  this.selectedConflictIndex = 0;
}

nextConflict() {
  if (this.selectedConflictIndex < this.filteredConflicts.length - 1) {
    this.selectedConflictIndex++;
  }
}

setConflictAction(conflictId: number, actionType: string) {
  const conflict = this.conflicts.find(c => c.id === conflictId);
  if (conflict) {
    conflict.action = actionType;
  }
}

get currentConflictLabels() {
  const type = this.currentConflict?.entityType;
  if (type === 'Machinery') {
    return { code: 'ML Code', name: 'Machinery Name', attr1: 'Maker', attr2: 'Model / Type' };
  } else if (type === 'Jobs') {
    return { code: 'Job Code', name: 'Job Name', attr1: 'Rank', attr2: 'Frequency / Interval' };
  } else {
    return { code: 'Part No.', name: 'Description', attr1: 'Spare Maker', attr2: 'Unit / Min Qty' };
  }
}

validateImport() {
  if (!this.selectedFile) return;
  this.loader.start();
  this.machineryService.validateFile(this.selectedFile).subscribe({
    next: (response: any) => {
      this.loader.stop();

      this.validationErrors = response.isSuccess ? [] : (response.errors || []);
      
      this.mapValidationResults(response.data, this.validationErrors);
      
      this.goToStep(2); 
    },
    error: (error) => {
      console.error('API error:', error);
      this.loader.stop();
    }
  });
}

mapValidationResults(data: any, errors: any[] = []) {
    data = data || {}; 

    this.totalMachinery = data.totalMachinery || 0;
    this.totalJobs = data.totalJobs || 0;
    this.totalSpares = data.totalSpares || 0;

    this.conflicts = (data.conflicts || []).map((conflict: any) => ({
      ...conflict,
      isVersionConflict: conflict.action === 'Version Conflict - Confirm New Version'
    }));
    const versionConflictCount = this.conflicts.filter((c: any) => c.isVersionConflict).length;
    const standardConflictCount = this.conflicts.length - versionConflictCount;
    
    // this.conflicts = data.conflicts || []; 
    // console.log(this.conflicts);
    
    this.duplicates = data.duplicates || []; 
    this.duplicateCount = data.duplicateCount || 0;
    this.skipped = data.skipped || [];
    this.skippedCount = data.skippedCount || 0;
    this.autoCreateCount = data.autoCreateCount || 0;
    
    this.autoLinkSummary = data.summary || []; 

    const hasMissingErrors = errors.some(e => e.errorMessage.includes('Missing'));
    const hasFormatErrors = errors.some(e => e.errorMessage.includes('Invalid format') || e.errorMessage.includes('Invalid FREQUENCY'));

    this.validationChecks = [
      { 
        name: 'Required columns present (All 3 sheets)', 
        result: hasMissingErrors ? 'Failed' : 'Passed', 
        details: hasMissingErrors ? 'Some required columns or sheets are missing.' : 'Sheet1_Machinery, Sheet2_Jobs, Sheet3_Spares verified' 
      },
      { 
        name: 'Data types & FREQUENCY enum validation', 
        result: hasFormatErrors ? 'Failed' : 'Passed', 
        details: hasFormatErrors ? 'Data types or enums validation failed.' : 'Running Hours / Calendar Days enums valid' 
      },
      { 
        name: 'Cross-sheet FK validation (ML_CODE)', 
        result: this.skippedCount > 0 ? 'Warnings' : 'Passed', 
        details: this.skippedCount > 0 ? `${this.skippedCount} record(s) in Jobs/Spares have missing ML_CODE in Machinery` : 'Every ML_CODE in Sheet 2 & 3 exists in Sheet 1' 
      },
      { 
        name: 'Central Library duplicate detection', 
        result: (data.conflictCount > 0 || this.duplicateCount > 0) ? 'Warnings' : 'Passed', 
       details: `${standardConflictCount} mismatches, ${versionConflictCount} version conflicts, and ${this.duplicateCount} duplicates found`
      },
      { 
        name: 'Auto-create Central Library queue check', 
        result: this.autoCreateCount > 0 ? 'Warnings' : 'Passed', 
        details: this.autoCreateCount > 0 ? `${this.autoCreateCount} new CL entries will be flagged for Admin Review` : 'No new CL entries to create' 
      }
    ];
}

confirmFinalCommit() {
  if (!this.selectedFile) {
    this.swal.error('No file selected.');
    return;
  }

  this.isCommitting = true; 
  this.loader.start(); 

  this.machineryService.commitImportData(this.selectedFile, this.conflicts).subscribe({
    next: (response: any) => {
      this.loader.stop();
      this.isCommitting = false;
      
      if (response.isSuccess) {
        this.closeConfirmModal();
        
        this.swal.success(
          `Commit Successful!\nAdded ${this.finalMachineryToImport} Machinery, ${this.finalJobsToImport} Jobs, and ${this.finalSparesToImport} Spares.`
        );
        this.resetWizard();
      } else {
        this.swal.error(`Failed to commit: ${response.message}`);
      }
    },
    error: (error) => {
      this.loader.stop();
      this.isCommitting = false; 
      console.error('Commit error:', error);
      this.swal.error('An error occurred during the final commit.');
    }
  });
}
getIgnoredCount(entityType: string): number {
    const dups = this.duplicates?.filter((x: any) => x.entityType === entityType).length || 0;
    const skips = this.skipped?.filter((x: any) => x.entityType === entityType).length || 0;
    const kept = this.conflicts?.filter((x: any) => x.entityType === entityType && x.action === 'keep').length || 0;
    return dups + skips + kept;
  }

  get cleanNewRecordsCount(): number {
    const totalRaw = (this.totalMachinery || 0) + (this.totalJobs || 0) + (this.totalSpares || 0);
    const totalIssues = (this.duplicates?.length || 0) + (this.skipped?.length || 0) + (this.conflicts?.length || 0);
    return Math.max(0, totalRaw - totalIssues);
  }
exportLoadSheet() {
    let workbook = new Workbook();

    let machSheet = workbook.addWorksheet('Machinery');
    machSheet.columns = [
        { header: 'Ml Code', key: 'Ml Code', width: 10 },
        { header: 'Mach Name', key: 'Mach Name', width: 15 },
        { header: 'Maker', key: 'Maker', width: 10 },
        { header: 'Model', key: 'Model', width: 10 },
        { header: 'Type', key: 'Type', width: 10 },
        { header: 'Source Counter', key: 'Source Counter', width: 15 },
        { header: 'Child Counter', key: 'Child Counter', width: 15 },
        { header: 'Counter Source ML', key: 'Counter Source ML', width: 20 },
    ];

    let jobsSheet = workbook.addWorksheet('Jobs');
    jobsSheet.columns = [
        { header: 'Ml Code', key: 'Ml Code', width: 10 },
        { header: 'Job Code', key: 'Job Code', width: 10 },
        { header: 'Job Name', key: 'Job Name', width: 10 },
        { header: 'Rank', key: 'Rank', width: 10 },
        { header: 'FrequencyType', key: 'FrequencyType', width: 15 },
        { header: 'Frequency', key: 'Frequency', width: 12 },
        { header: 'Description', key: 'Description', width: 15 },
    ];

    let sparesSheet = workbook.addWorksheet('Spares');
    sparesSheet.columns = [
        { header: 'Ml Code', key: 'Ml Code', width: 10 },
        { header: 'Part No', key: 'Part No', width: 10 },
        { header: 'Maker', key: 'Maker', width: 10 },
        { header: 'Unit', key: 'Unit', width: 10 },
        { header: 'Min Level', key: 'Min Level', width: 12 },
        { header: 'Part Position', key: 'Part Position', width: 15 },
        { header: 'Drawing No', key: 'Drawing No', width: 15 },
    ];

    workbook.worksheets.forEach((worksheet) => {
        worksheet.eachRow({ includeEmpty: true }, function (row, rowNumber) {
            row.eachCell(function (cell, colNumber) {
                cell.fill = {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { argb: '253b5b' }
                };
                cell.font = {
                    name: 'Calibri Light',
                    family: 2,
                    bold: false,
                    size: 12,
                    color: { argb: 'FFFFFF' }
                };
                cell.border = { 
                    top: { style: 'thin' }, 
                    left: { style: 'thin' }, 
                    bottom: { style: 'thin' }, 
                    right: { style: 'thin' } 
                };
                cell.alignment = {
                    vertical: 'middle', 
                    horizontal: 'centerContinuous'
                };
            });
        });
    });

    workbook.xlsx.writeBuffer().then((data: any) => {
        let blob = new Blob([data], {
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });
        fs.saveAs(blob, 'Machinery_LoadSheet.xlsx');
    });
}

//Normalization Pagination Gurmani
  loadData(flag?: any) {
  this.loadComponentList(this.selectedId, this.selectedType, flag);
}


openHistoryPopup(row: any) {
    
    const tableName = 'tblSpareLibrary';
    const pk = row.libSpareId.toString();
    console.log('Table Name:', pk);

    this.centralAuditLogService.getRecordHistory(tableName, pk).subscribe((logs: any[]) => {
      console.log('Audit Logs:', logs);
      
      if (!logs || logs.length === 0) {
        this.swal.info("No history found for this record.");
        return;
      }

      let totalRelated = 0;
      logs.forEach(log => {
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

        history: logs
      };
      this.dialog.open(CommonHistoryPopupComponentComponent, {
       
        showHeader: false,
        width: '90%',
        styleClass: 'outside-scroll-dialog',
        contentStyle: { "overflow": "auto", "padding": "0" },
        baseZIndex: 10000,
        dismissableMask: true,
        data: {
          auditGroupData: groupData
        }
      });

    });
  }

  //Side Filter
  SearchSubmit() {
  this.first = 0;
  this.pageNumber = 0;
  this.isSearch = true;
  this.loadData(this.flag);    // keeps the selected tree node
}

ResetSearch() {
  this.isSearch = false;
  this.first = 0;
  this.pageNumber = 0;
  this.searchFormMain.reset({ ...this.defaultSearch });
  this.loadData(this.flag);
}

loadMakers() {
  this.typeService.getMakers(0).subscribe((response) => {
    this.makers = response.status ? response.data : [];
  });
}

loadComponentLibraries() {
  this.libraryService.getComponentLibraries(0).subscribe((response) => {
    this.componentLibraries = response.status ? response.data : [];
  });
}

loadComponentNames() {
  this.machineryService.getComponentMachineryNames(0).subscribe((response) => {
    // the API returns plain text, so wrap each name for the dropdown
    this.componentNames = response.status
      ? response.data.map((n: string) => ({ label: n, value: n }))
      : [];
  });
}

}
