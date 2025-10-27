import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthStatusService } from 'src/app/services/guards/auth-status.service';
import { PurchaseMasterService } from 'src/app/services/purchase-master.service';
import { RequisitionService } from 'src/app/services/requisition.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { environment } from 'src/environments/environment';
import { Keys } from '../../Shared/localKeys';
import { Router } from '@angular/router';
import { LoaderService } from 'src/app/services/Loader.service';

declare let Swal; declare var bootstrap: any;
@Component({
  selector: 'app-purchase-templates',
  templateUrl: './purchase-templates.component.html',
  styleUrls: ['./purchase-templates.component.css']
})
export class PurchaseTemplatesComponent implements OnInit {
  addTemplateDialog: boolean = false; TemplateForm: FormGroup; isMultiSelectDisabled: boolean = false; vesselList!: any[];
  targetLoc: any; dialogWidth = '40vw'; templateDatasource: any[] = []; itemsDatasource: any[] = []; selectedItems: any[] = [];
  selectedIndex: any; TemplateSearchForm: FormGroup;

  currentPage: number = 0; pageNumber: number = 0; idPageNumber: number = 0; tdCurrentPage: number = 0;
  pageSize: number = 200; PageSize: number = 20; rows: number = 20; idPageSize: number = 20; idRows: number = 20; Itemsrows: number = 20;
  pageTotal: number = 0; PageTotal: number = 0; idPageTotal: number = 0;
  rowsPerPageOptions: number[] = [20, 50, 100];
  flag; tFlag; tdFlag; page: number = 1; filter: any = { PageNumber: 0, PageSize: 20 };

  selectedTemplateId: number | null = null; TemplateItemSearchForm: FormGroup; allStoreList: any[] = [];
  selectedStoreItem: any[] = []; addItemDialog: boolean = false; searchFormViewItem: FormGroup; storeDataSource: any[] = [];
  unitMasterList: any[] = []; userId: any; modifiyItemColumnList: any; displayDialog: boolean = false; columnList: any[] = [];
  tableName: string; selectedTemplate: any[] = []; TemplateDialogSearchForm: FormGroup; templateDialogDatasource: any[] = [];
  idKeyword: string = ''; groupId: number = 0; selectedGroup: any | undefined; selected: any; storeFilterDialog: boolean = false;
  myPlaceholder: string = 'Select Group'; filterStores: any[] = []; selectedStore: any[] = [];

  ItemsHeaderName: { name: string, tooltip: string, index: number }[] = [
    { name: 'Item Name', tooltip: 'Item Name', index: 1 },
    { name: 'Group Name', tooltip: 'Group Name', index: 2 },
    { name: 'Group Code', tooltip: 'Group Code', index: 3 },
    { name: 'Part Number', tooltip: 'Part Number', index: 4 },
    { name: 'Req Qty', tooltip: 'Required Quantity', index: 5 },
    { name: 'Unit', tooltip: 'Unit', index: 6 }
  ];

  constructor(private fb: FormBuilder, private vesselService: VesselManagementService, private reqService: RequisitionService,
    private unitService: UnitmasterService, private swal: SwalToastService, private purchaseService: PurchaseMasterService,
    private authService: AuthStatusService, private route: Router, private loaderService: LoaderService
  ) { }

  ngOnInit() {
    this.userId = this.authService.userId();

    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.route.navigateByUrl('/login');
    }

    this.targetLoc = environment.location;
    this.TemplateForm = this.fb.group({
      templateId: [0],
      templateName: ['', Validators.required],
      vesselIds: ['', Validators.required],
      isVesselSideSync: [false]
    })
    this.TemplateSearchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.Itemsrows],
      status: ['0'],
      keyword: ['']
    });
    this.TemplateDialogSearchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.Itemsrows],
      status: ['0'],
      keyword: ['']
    });
    this.TemplateItemSearchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      reqId: []
    });
    this.searchFormViewItem = this.fb.group({
      excel: [''],
      pageNumber: [''],
      pageSize: [''],
      keyword: [''],
      existIds: [''],
      groupId: [''],
      templateId: ['']
    });
    this.loadVessel()
    this.loadTemplates(0)
    this.GetunitList()
    this.loadItemModifyColumn()
  }

  get Tfm() { return this.TemplateForm.controls };
  get Tsfm() { return this.TemplateSearchForm.controls };
  get Tdsfm() { return this.TemplateDialogSearchForm.controls };
  get Tisfm() { return this.TemplateItemSearchForm.controls };
  get sfm() { return this.searchFormViewItem.controls };


  //#region  Modify Columns
  loadItemModifyColumn() {
    let tableName = 'PurchaseTemplateItems';
    let HeaderName = this.ItemsHeaderName;
    this.purchaseService.GetOrCreateModifiedColumns(this.userId, tableName, HeaderName)
      .subscribe(response => {
        this.modifiyItemColumnList = response.data;
      });
  }
  isColumnVisible(columnName: string): boolean {
    const column = this.modifiyItemColumnList?.find(column => column.columnName === columnName && column.visible == true);
    return !!column;
  }
  showItemDialog() {
    this.columnList = []
    this.tableName = 'PurchaseTemplateItems';
    this.columnList = this.modifiyItemColumnList
    this.displayDialog = true
  }
  updateSave() {
    const data = {
      tableName: this.tableName,
      modifyColumns: this.columnList
    }
    this.purchaseService.GetOrUpdateModifyColumn(data).subscribe(result => {
      this.swal.success('Data has been updated successfully.');
      this.displayDialog = false
      if (this.tableName === 'PurchaseTemplateItems') {
        this.loadItemModifyColumn()
      } else {
      }
    })
  }
  //#endregion

  //#region  Purchase Templates
  applyTempFilter(search) {
    debugger
    this.page = 1; this.currentPage = 0;
    this.Tsfm.keyword.setValue(search);
    this.loadTemplates(parseInt(this.tFlag))
  }
  clearTempSearchInput() {
    debugger
    this.tFlag = '0'
    this.Tsfm.keyword.setValue('');
    this.Tsfm.status.setValue('0');
    this.applyTempFilter('')
  }
  loadTemplates(status) {
    this.Tsfm.pageNumber.setValue(this.currentPage);
    this.Tsfm.pageSize.setValue(this.pageSize);
    this.Tsfm.status.setValue(status);
    this.reqService.GetPurchaseTemplatePaginator(this.TemplateSearchForm.value).subscribe({
      next: (res) => {
        if (res.status === true) {
          this.templateDatasource = res.data
          this.tFlag = status
        }
      }
    })
  }
  addTemplate() {
    debugger
    this.loadTemplatesDialog(0)
    this.addTemplateDialog = true;
  }
  //#endregion

  //#region Template Dialog Start Here --->
  ArchiveTemplate(data) {
    var message = "";
    var title = "";
    if (this.flag == 1) {
      message = "Un-archived successfully.";
      title = "you want to un-archive data."
    }
    else {
      message = "Archived successfully.";
      title = "you want to archive data."
    }
    let items: any[] = [];
    if (this.selectedTemplate.length > 0) {
      if (data === 0) {
        items = this.selectedTemplate.filter(i => i.isDeleted === false)
        if (items.length === 0) {
          this.swal.info('Only active items can be archived please select active data here.')
          return
        }
      } else {
        items = this.selectedTemplate.filter(i => i.isDeleted === true)
        if (items.length === 0) {
          this.swal.info('Only archive items can be unarchived please select archived data here.')
          return
        }
      }
      Swal.fire({
        title: 'Are you sure?',
        text: title,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes',
        cancelButtonText: 'No'
      }).then((result) => {
        if (result.value) {
          this.reqService.ArchivePurchaseTemplate(items).subscribe(result => {
            debugger
            if (result.status === true) {
              this.selectedTemplate = []
              this.swal.success(message);
              this.loadTemplatesDialog(0)
              this.loadTemplates(this.tFlag);
            }
          })
        }
      })
    } else {
      this.swal.info('Select at least one row')
    }
  }
  AddTemplate() {
    this.Tfm.templateId.setValue(0);
    this.Tfm.templateName.setValue('');
    this.Tfm.isVesselSideSync.setValue(false);
    if (this.targetLoc !== 'Vessel') {
      this.Tfm.vesselIds.setValue('');
    }
    (document.getElementById('abc') as HTMLElement).focus();
    console.log(this.TemplateForm.value)
  }
  close() {
    this.Tfm.templateId.setValue(0);
    this.Tfm.templateName.setValue('');
    this.Tfm.vesselIds.setValue([...[]]);
    this.Tfm.isVesselSideSync.setValue(false);
    if (this.targetLoc !== 'Vessel') {
      this.Tfm.vesselIds.setValue('');
    }
    (document.getElementById('collapse3') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse3') as HTMLElement).classList.remove("show");
  }
  applyTempDialogFilter(search) {
    debugger
    this.page = 1; this.tdCurrentPage = 0;
    this.Tdsfm.keyword.setValue(search);
    this.loadTemplatesDialog(parseInt(this.tdFlag))
  }
  loadTemplatesDialog(status) {
    this.Tdsfm.pageNumber.setValue(this.tdCurrentPage);
    this.Tdsfm.pageSize.setValue(this.pageSize);
    this.Tdsfm.status.setValue(status);
    this.reqService.GetPurchaseTemplatePaginator(this.TemplateDialogSearchForm.value).subscribe({
      next: (res) => {
        if (res.status === true) {
          this.templateDialogDatasource = res.data
          this.tdFlag = status
        }
      }
    })
  }
  clearTempDialogSearchInput() {
    this.tdFlag = '0'
    this.Tdsfm.keyword.setValue('');
    this.Tdsfm.status.setValue('0');
    this.applyTempDialogFilter('')
  }
  onSubmit(form) {
    debugger
    const formValue = form.value
    const vessels = formValue.vesselIds.map(i => i.vesselId).join(',')
    const temp = {
      templateId: formValue.templateId ?? 0,
      templateName: formValue.templateName,
      vesselIds: vessels,
      isVesselSideSync: formValue.isVesselSideSync ?? false
    }
    this.reqService.addPurchaseTemplate(temp).subscribe({
      next: (res) => {
        if (res.message === 'data added') {
          this.close()
        }
        this.applyTempDialogFilter('')
        this.applyTempFilter('')
      }
    })
  }
  closeTemplate() {
    this.close()
    this.addTemplateDialog = false;
  }
  editTemplate(data) {
    debugger
    if (!data.isDeleted) {
      const vesselIds = (data.vesselIds ? data.vesselIds.split(',').map(id => id.trim()) : []);
      const selectedVessels = this.vesselList.filter(v => vesselIds.includes(v.vesselId.toString()));
      this.TemplateForm.patchValue({
        templateId: data.templateId,
        templateName: data.templateName,
        isVesselSideSync: data.isVesselSideSync,
        vesselIds: selectedVessels
      })
      const collapseElement = document.getElementById('collapse3');
      if (collapseElement) {
        const collapseInstance = bootstrap.Collapse.getInstance(collapseElement);
        if (collapseInstance) {
          collapseInstance.show();
        } else {
          new bootstrap.Collapse(collapseElement, { show: true });
        }
      }
    } else {
      this.swal.error('Editing is allowed only for active data entries.')
    }
  }
  onSelectTemp(id) {
    debugger
    if (this.selectedTemplateId && this.selectedTemplateId !== id) {
      this.allStoreList = []
      this.selectedStoreItem = []
      this.currentPage = 0;
      this.PageTotal = this.allStoreList.length;
      this.updatePagedData();
    }
    this.selectedTemplateId = id;
    this.loadItems(0)
  }
  clearTemplateForm() {
    this.TemplateForm.controls.templateId.setValue(0)
    this.TemplateForm.controls.templateName.setValue('')
    if (this.targetLoc !== 'Vessel')
      this.TemplateForm.controls.vesselIds.setValue([])
    this.TemplateForm.controls.syncToVessel.setValue(false)
  }
  //#endregion

  GetunitList() {
    this.unitService.GetunitList(0).subscribe(response => {
      this.unitMasterList = response.data;
    });
  }
  loadVessel() {
    this.vesselService.vesselShort().subscribe({
      next: response => {
        debugger
        if (this.targetLoc == 'Vessel') {
          const filteredVessels = response.data.filter(x => x.vesselId == environment.vesselId);
          if (filteredVessels.length > 0) {
            this.vesselList = filteredVessels;
            this.TemplateForm.patchValue({ vesselIds: filteredVessels })
            this.isMultiSelectDisabled = true
            this.dialogWidth = '50vw'
            console.log(this.TemplateForm.value)
          }
        } else {
          this.vesselList = response.data;
          this.isMultiSelectDisabled = false
          this.dialogWidth = '60vw'
        }
      },
      error: (err) => {
        console.log(err)
      }
    })
  }

  //#region  Template Items Start Here
  PageChange(event: any) {
    this.currentPage = event.page;
    this.PageSize = event.rows;
    this.filter.PageNumber = event.page;
    this.filter.PageSize = event.rows;
    this.updatePagedData();
  }
  onSubmitStore() {
    if (this.selectedStore.length > 0) {
      this.allStoreList.push(...this.selectedStore);
      this.PageTotal = this.allStoreList.length;
      this.currentPage = 0;
      this.updatePagedData();
      this.selectedStore = []
      this.addItemDialog = true
      this.storeFilterDialog = false
    } else {
      this.swal.error('Please select at least one store item.')
    }
  }
  updatePagedData() {
    const start = this.currentPage * this.PageSize;
    const end = start + this.PageSize;
    this.storeDataSource = this.allStoreList.slice(start, end);
  }
  removeItem() {
    if (this.selectedStoreItem.length > 0) {
      this.allStoreList = this.allStoreList.filter(
        item => !this.selectedStoreItem.includes(item)
      );
      this.PageTotal = this.allStoreList.length;
      this.selectedStoreItem = [];
      this.updatePagedData()

      this.swal.success('Selected item(s) removed successfully.');
    } else {
      this.swal.error('Please select at least one item for removing.')
    }
  }
  search($event: any) {
    this.reqService.getGroupData($event.query).subscribe(
      (response) => {
        this.selected = response;
      }
    );
  }
  addStore() {
    if (this.selectedTemplateId) {
      if (this.storeDataSource.length > 0) {
        let items: any[] = [];
        this.storeDataSource.map(item => {
          debugger
          const newItem = {
            templateItemId: 0,
            storeId: item.storeId,
            groupId: item.groupId,
            itemCode: item.itemCode || '',
            itemName: item.itemName || '',
            partNo: item.partNo || '',
            reqQty: item.reqQty || 0.00,
            unit: item.unit || '',
            groupName: item.groupName || '',
            groupCode: item.groupCode || '',
            templateId: this.selectedTemplateId,
          };
          items.push(newItem);
        });
        this.allStoreList = this.allStoreList.filter(
          item => !this.storeDataSource.includes(item)
        );
        this.PageTotal = this.allStoreList.length;
        this.currentPage = 0;
        this.updatePagedData();
        this.selectedStoreItem = []
        if (this.allStoreList.length === 0) {
          this.addItemDialog = false
        }
        this.loaderService.setLoadingStatus(true)
        this.reqService.AddPurchaseTemplateItem(items).subscribe({
          next: (res) => {
            this.loaderService.setLoadingStatus(false)
            if (res && res.message) {
              this.swal.showMessage(res.message, res.status ? 'success' : 'error')
              this.loadItems(this.flag)
              // this.onSelectTemp(this.selectedTemplateId)
              this.clearSearchInputVC()
            }
          },
          error: (err) => {
            this.loaderService.setLoadingStatus(false)
            console.log(err)
          }
        })
      } else {
        this.swal.error('Please add at least one store item using the search or group filter before proceeding.')
      }
    } else {
      this.swal.error('Please select a template before adding store items.')
    }
  }
  applyItemFilter() {
    debugger
    this.pageSize = 200; this.pageNumber = 0;
    this.loadItems(parseInt(this.flag))
  }
  clearItemSearchInput() {
    debugger
    this.flag = '0'
    this.Tisfm.keyword.setValue('');
    this.Tisfm.status.setValue('0');
    this.applyItemFilter()
  }
  onPageChange(event: any) {
    this.pageNumber = event.page;
    this.rows = event.rows;
    this.loadItems(this.flag);
  }
  loadItems(status: number) {
    debugger
    if (this.selectedTemplateId) {
      this.Tisfm.pageNumber.setValue(this.pageNumber);
      this.Tisfm.pageSize.setValue(this.pageSize);
      this.Tisfm.status.setValue(status);
      this.Tisfm.reqId.setValue(this.selectedTemplateId);
      this.reqService.GetPurchaseTemplateItemPaginator(this.TemplateItemSearchForm.value).subscribe({
        next: (res) => {
          if (res.status === true) {
            this.itemsDatasource = res.data
            this.pageTotal = res.total;
            this.flag = status
          }
        }
      })
    }
  }
  addItems() {
    debugger
    if (this.selectedTemplateId) {
      this.addItemDialog = true;
    } else {
      this.swal.error('Please select template first.')
    }
  }
  ArchiveItems(data) {
    var message = "";
    var title = "";
    if (this.flag == 1) {
      message = "Un-archived successfully.";
      title = "you want to un-archive data."
    }
    else {
      message = "Archived successfully.";
      title = "you want to archive data."
    }
    let items: any[] = [];
    if (this.selectedItems.length > 0) {
      if (data === 0) {
        items = this.selectedItems.filter(i => i.isDeleted === false)
        if (items.length === 0) {
          this.swal.info('Only active items can be archived please select active data here.')
          return
        }
      } else {
        items = this.selectedItems.filter(i => i.isDeleted === true)
        if (items.length === 0) {
          this.swal.info('Only archive items can be unarchived please select archived data here.')
          return
        }
      }
      Swal.fire({
        title: 'Are you sure?',
        text: title,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes',
        cancelButtonText: 'No'
      }).then((result) => {
        if (result.value) {
          this.reqService.ArchiveTemplateItems(items).subscribe(result => {
            debugger
            if (result.status === true) {
              this.selectedItems = []
              this.swal.success(message);
              this.loadItems(this.flag);
            }
          })
        }
      })
    } else {
      this.swal.info('Select at least one row')
    }
  }
  hideStore() {
    this.addItemDialog = true
  }
  //#endregion 


  onGroupSelect(item: any) {
    this.groupId = item.value.pmsGroupId
    this.idKeyword = '';
    setTimeout(() => {
      this.selectedGroup = null; // reset ngModel
      this.selected = [];        // clear suggestions
    }, 0);
    if (this.allStoreList.length > 0) {
      const ids = this.allStoreList.map(i => i.storeId).join(',');
      this.sfm.existIds.setValue(ids);
    } else {
      this.sfm.existIds.setValue('');
    }
    this.applyFilterVC()
  }
  CloseViewItemModal() {
    this.clearSearchInputVC()
    this.addItemDialog = false;
  }
  applyIDFilter(query: string) {
    debugger
    this.idKeyword = query;
    if (this.allStoreList.length > 0) {
      const ids = this.allStoreList.map(i => i.storeId).join(',');
      this.sfm.existIds.setValue(ids);
    } else {
      this.sfm.existIds.setValue('');
    }
    this.applyFilterVC()
  }
  pageChange(event: any) {
    debugger
    const isRowsPerPageChanged = this.idPageSize !== event.rows;
    this.idPageNumber = isRowsPerPageChanged ? 0 : event.page;
    this.idPageSize = event.rows;
    this.applyFilterVC()
  }
  clearSearchInputVC() {
    this.idKeyword = '';
    this.groupId = 0;
    this.idPageNumber = 0;
    this.idPageTotal = 0;
    this.idPageSize = 20;
    this.sfm.pageNumber.setValue(0);
    this.sfm.pageSize.setValue(20);
    this.sfm.keyword.setValue('');
    this.sfm.groupId.setValue('');
  }
  applyFilterVC() {
    debugger
    this.sfm.pageNumber.setValue(this.idPageNumber);
    this.sfm.pageSize.setValue(this.idPageSize);
    this.sfm.keyword.setValue(this.idKeyword);
    this.sfm.groupId.setValue(this.groupId);
    this.sfm.templateId.setValue(this.selectedTemplateId);
    this.sfm.excel.setValue('False');
    this.reqService.getStoresByKeyword(this.searchFormViewItem.value).subscribe({
      next: (response) => {
        debugger
        if (response.status) {
          this.filterStores = response.data;
          this.idPageTotal = response.total
          this.sfm.keyword.setValue('');
          this.addItemDialog = false;
          this.storeFilterDialog = true
        }
        else {          
          this.swal.error('No store items found. Please try a different group or keyword.')
        }
      },
      error: (error) => {
        console.log(error);
      }
    })
  }

  formatQuantity(value: string) {
    if (value === '') return 0;
    value = value.replace(/[^0-9.]/g, '');
    if (value.indexOf('.') !== -1) {
      const parts = value.split('.');
      value = parts[0].substring(0, 6);
      value += '.' + (parts[1] ? parts[1].substring(0, 2) : '');
    }
    const integerPart = value.split('.')[0];
    if (integerPart.length > 6) {
      return;
    }
    return value;
  }


  autoSave(partName: string, updatedData?: any) {
    if (partName == 'items' && updatedData) {
      this.reqService.UpdatePurchaseTemplateItem(updatedData).subscribe({
        next: (res) => {
          if (res.status === true) {
            const index = this.itemsDatasource.findIndex(item => item.templateItemId === updatedData.templateItemId);
            if (index !== -1) {
              Object.assign(this.itemsDatasource[index], res.data);
              this.swal.success('Updated successfully.');
            }
          }
        }
      })
    }
  }
}