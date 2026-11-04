import { Component, OnInit } from '@angular/core';
import { DialogService } from 'primeng/dynamicdialog';
import { Keys } from '../../../Shared/localKeys';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MachineryService } from 'src/app/services/machinery.service';
import { Router, ActivatedRoute } from '@angular/router';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { MachineryNavEnum, moduleEnum } from '../../../Shared/rights-enum';
import { RightsModel } from '../../../Models/page-rights';
import { PaginatorState } from 'primeng/paginator';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { Workbook } from 'exceljs';
import * as fs from 'file-saver';
import { CommonHistoryPopupComponentComponent } from 'src/app/Pages/common/common-history-popup-component/common-history-popup-component.component';
import { CentralAuditLogService } from 'src/app/services/central-audit-log.service';
import { finalize } from 'rxjs/operators';

declare let Swal: any, $: any;
@Component({
  selector: 'app-component-machinery',
  templateUrl: './component-machinery.component.html',
  styleUrls: ['./component-machinery.component.css'],
    providers: [DialogService]
})
export class ComponentMachineryComponent implements OnInit{
ComponentId: any; searchForm: FormGroup;selection: any[];componentForm: FormGroup; 
  Id: any;  rows: number = 200;rights: RightsModel; dataSource: any[];
pageNumber: number = 0;  flag; PageTotal: number=0;vessels:any[];
first: number = 0;singleComponentWithVesselsForm: FormGroup;
selectedVessels: any[] = [];ComponentName:string;selectedComponents: any[] = [];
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
  }[] = [];
validationErrors: any[] = [];
    constructor(private fb: FormBuilder,private loader: NgxUiLoaderService,
      private exportExcelService: ExportExcelService, private router: Router,
      private machineryService: MachineryService, private route: ActivatedRoute, public dialog: DialogService,
      private swal: SwalToastService, private userManagementService: UserManagementService,
      private vesselManagementService: VesselManagementService,private centralAuditLogService: CentralAuditLogService,
      ) { }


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
    }
this.ComponentId = atob(this.route.snapshot.paramMap.get('id')!);
    this.Id = atob(this.route.snapshot.paramMap.get('id')!);


this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      excel: ['']
    });

    this.singleComponentWithVesselsForm = this.fb.group({
      componentId:[''],
      vesselIds:[''],
      componentIds:[''],
    });
this.componentForm = this.fb.group({
macComponentId: [0],
});

    
  this.loadRights();
  this.loadData(0);
  

}
 get sfm() { return this.searchForm.controls };
 get fm() { return this.componentForm.controls };
 get scvfm() { return this.singleComponentWithVesselsForm.controls };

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

  loadData(status: number) {
    this.selection = [];
    if (this.Id != '0' && localStorage.getItem("searchCompany") != null) {
      this.searchForm.patchValue(JSON.parse(localStorage.getItem('searchCompany') as string));
      this.pageNumber = this.sfm.pageNumber.value;
      this.rows = this.sfm.pageSize.value;
      this.Id = '0'
    }
    else {
      this.sfm.pageNumber.setValue(this.pageNumber);
      this.sfm.pageSize.setValue(this.rows);
    }
    this.sfm.excel.setValue('False');
    localStorage.setItem('searchCompany', JSON.stringify(this.searchForm.value));

    this.machineryService.GetComponentsMachinery(this.searchForm.value)
      .pipe(finalize(() => this.loader.stop()))
      .subscribe({
        next: (response) => {
          this.flag = status;
          this.dataSource = response.data;
          this.PageTotal = response.total;

          if (response.total == 0) {
            this.first = -1;
          }
        },
        error: () => {
          this.dataSource = [];
          this.PageTotal = 0;
          this.swal.info('Something went wrong. Please try again.');
        }
      });
  }

addVersion(id){
const formData = new FormData();
this.componentForm.controls.macComponentId.setValue(id);
formData.append('data', JSON.stringify(this.componentForm.value));
  this.machineryService.AddComponentMachineryVersion(formData)
      .subscribe(data => {
        if (data.message == "updated") {
          this.swal.success('Version added successfully.');
          this.loadData(0);
        }
        else {
          (error) => {
            //  this.loader.stop();
          }
        }
      });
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
            this.loadData(this.flag);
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
            this.loadData(this.flag);
          })

        }
      })

    } else {
      this.swal.info('Select at least one row')
    }


  }

  applyFilter() {
    //this.page = 1; 
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(this.flag);
  }
  clearSearchInput() {
    this.sfm.keyword.setValue('');
    this.applyFilter()
  }
  generateExcel() {
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('True');
    this.machineryService.GetComponentsMachinery(this.searchForm.value)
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

Updatedata(id) {
    this.router.navigateByUrl('/PMSmaster/addComponent?id=' + id)
  }
 onPageChange(event: any) {
    if (event == undefined) {

    }
    else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loadData(this.flag);
    }
  }
  getLink(Id) {
    return `${btoa(Id)}`;
  }


   onChangePage(event: PaginatorState) {
      this.first = event.first ?? 0;
    }
  
  
    loadDataComponentMasterToStatus(value: number) {
      this.pageNumber = 0;
      this.first = 0;
      this.loadData(value);
    }
    

ComponentLinkWithVessels(componentId){
   this.selectedVessels = [];
this.scvfm.componentId.setValue(componentId);
const component = this.dataSource.find(
    x => x.macComponentId === componentId
  );
this.ComponentName = component ? component.componentName : '';
this.loadVessels();
this.fillVessels(componentId);
}

closecomponentLinkWithVesselsModal(){
  $("#componentLinkWithVessels").modal('hide');
  this.selectedVessels = [];
}

loadVessels(){
  this.vesselManagementService.vesselShort()
      .subscribe((response) => {
        if (response.status) {
          this.vessels = response.data;
        } else {
          this.vessels = [];
        }
      },
        (error) => {
          console.log(error);
        })
}
// getChecked(vesselId: number) {
//       let index = this.selectedVessels.findIndex(x => x == vesselId);
//       if (index != -1) {
//         return true;
//       }
//     }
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

onComponentVesselsSubmit(){
  // this.scvfm.vesselIds.setValue(this.selectedVessels.join(','));
  // this.scvfm.componentIds.setValue(this.selectedComponents.join(','));
  // const formData = new FormData();
  // formData.append('data', JSON.stringify(this.singleComponentWithVesselsForm.value));
  //     this.machineryService.AddComponentWithVessels(formData)
  //     .subscribe(data => {
  //         if (data.message == "data saved") {
  //           this.swal.success('Added successfully.');
  //           this.closecomponentLinkWithVesselsModal();
  //           this.loadData(0);
  //           // this.CompanyId=data.companyId;
  //         }
  
  //         else if (data.message == "data updated") {
  //           this.swal.success('Data has been updated successfully.');
  //           this.closecomponentLinkWithVesselsModal();
  //           this.loadData(0);
  //           // this.CompanyId=data.companyId;
  //         }
  //         else if (data.message == "duplicate") {
  //           this.swal.info('Data already exist. Please enter new data');
  //           // this.CompanyId=data.companyId;
  //         }
  //         else if (data.message == "not found") {
  //           this.swal.info('Data exist not exist');
  //           // this.CompanyId=data.companyId;
  //         }
  //         else {
  //         }
  //       });
}

fillVessels(id){
  this.machineryService.GetComponentVesselsById(id)
      .subscribe((response) => {
        if (response.status) {
console.log(response.data)
if(response.data){
this.selectedComponents = [
          ...new Set(
            response.data.map((x: any) => x.shipComponentId)
          )
        ];
}
          this.selectedVessels = [
          ...new Set(
            response.data.map((x: any) => x.vesselId)
          )
        ];

        }
      },
        (error) => {

        });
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

isAllSelected(): boolean {
  return (this.vessels?.length ?? 0) > 0 &&
         this.selectedVessels.length === this.vessels.length;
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

  applyResolution() {
    if (this.conflicts[this.selectedConflictIndex].action) {
      this.conflicts[this.selectedConflictIndex].resolved = true;
      this.nextConflict(); 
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

  const hasConflictsToImport = this.conflicts && this.conflicts.some((c: any) => c.action === 'import');
  const hasCleanRecords = this.cleanNewRecordsCount > 0;

  if (!hasConflictsToImport && !hasCleanRecords) {
    this.swal.warning("There is no new data to save. All records are either exact duplicates, skipped, or you chose to 'Keep Existing'.");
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
    
    this.conflicts = data.conflicts || []; 
    console.log(this.conflicts);
    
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
        details: `${data.conflictCount || 0} conflicts and ${this.duplicateCount} exact duplicates found` 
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
  get finalMachineryToImport(): number {
    return Math.max(0, (this.totalMachinery || 0) - this.getIgnoredCount('Machinery'));
  }

  get finalJobsToImport(): number {
    return Math.max(0, (this.totalJobs || 0) - this.getIgnoredCount('Jobs'));
  }

  get finalSparesToImport(): number {
    return Math.max(0, (this.totalSpares || 0) - this.getIgnoredCount('Spares'));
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

openHistoryPopup(row: any) {
    const tableName = 'tblComponentMachinery';
    const pk = row.macComponentId.toString();

    this.centralAuditLogService.getRecordHistory(tableName, pk).subscribe((logs: any[]) => {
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
}
