import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { DialogService } from 'primeng/dynamicdialog';
import { PaginatorState } from 'primeng/paginator';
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
export class AddComponentMachineryComponent implements OnInit{
ComponentId: any;componentForm: FormGroup;componentName: any;isMultiSelectDisable: boolean;
  rights: RightsModel;componentLibraries:any[];makers:any[];counterComponents:any[];
componentSearchForm: FormGroup;  rows: number = 200;  pageNumber: number = 0;firstComponentLinked: number = 0;
selection: any[];componentFlag;dataSource: any[]; PageTotal2: any;page: number = 1;
selectionComp: any[];CompLinkForm: FormGroup;flag;searchForm: FormGroup;dataSourceComp: any[];totalcomp: number;

constructor(private fb: FormBuilder, private route: ActivatedRoute,
    private exportExcelService: ExportExcelService, private router: Router, private userManagementService: UserManagementService, private machineryService: MachineryService, private unitService: UnitmasterService, private typeService: TypemasterService,private swal: SwalToastService, private loader:NgxUiLoaderService,private libraryService: LibraryService,) {}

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
      componentCode: ['', [Validators.required]],
      libComponentId: [''],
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
      sourceCounterId: ['']

    });
     this.componentSearchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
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
    })
 this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: ['']
    });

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
 get clfm() { return this.CompLinkForm.controls };
 get sfm() { return this.searchForm.controls };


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
          this.cancelEditComponent();
          this.componentName = this.componentForm.controls.componentName.value;

        }
      },
        (error) => {

        });
  }
cancelEditComponent() {
    this.isMultiSelectDisable = true;
    $("#tab1 :input").attr("disabled", true);
    $("#btnSubmit").attr("disabled", false);
    $("#btnEdit").attr("disabled", false);

    $("#btnEdit").show();
    $("#btnSubmit").hide();
  }
 editComponent() {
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
          this.counterComponents = response.data.filter(x=>x.isSourceCounter==true);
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
    this.csfm.pageNumber.setValue(this.pageNumber);
    this.csfm.pageSize.setValue(this.rows);
    this.csfm.excel.setValue('False');
    this.machineryService.GetComponentMachineryLinksByDTO(this.componentSearchForm.value)
      .subscribe((response) => {
        this.componentFlag = status;
        this.dataSource = response.data;
        this.PageTotal2 = response.total;

        if (response.total == 0) {
          this.firstComponentLinked = -1;
        }
      },
        (error) => {
          console.log(error);
        })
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
      componentName: item.childComponentName, componentCode: item.childComponentCode,Maker:item.makerName
    }));
    this.exportExcelService.exportAsExcelFile(data, 'Component Machinery Linking', 'Linked Component Machinery:' + this.componentName);
  }

filteredData() {
    this.selectionComp = [];
    this.page = 1; this.pageNumber = 0;
    this.loadComponentList();
  }

 loadComponentList() {
if(this.sfm.keyword.value=='' || this.sfm.keyword.value==null){
this.totalcomp = 0;
this.dataSourceComp = [];
return;
}
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.machineryService.GetComponentsMachinery(this.searchForm.getRawValue())
      .subscribe((response) => {
        if (response.status) {
          this.dataSourceComp = response.data.filter(x => x.macComponentId != this.ComponentId);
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

      if (this.CompLinkForm.controls.childComponentId.value == null || this.CompLinkForm.controls.childComponentId.value == undefined){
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

 onPageChangeComp(event: any) {
    if (event == undefined) {

    }
    else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loadComponentLink(this.componentFlag);
    }
  }
  onChangePageComponentLink(event: PaginatorState) {
      this.firstComponentLinked = event.first ?? 0;
    }
  
//#endregion


}
