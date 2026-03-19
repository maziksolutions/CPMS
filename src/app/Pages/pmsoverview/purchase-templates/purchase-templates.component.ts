import { Component, OnInit,ViewChild } from '@angular/core';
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
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { RightsModel } from '../../Models/page-rights';
import { UserManagementService } from 'src/app/services/user-management.service';
import { moduleEnum, pmsOverviewEnum } from '../../Shared/rights-enum';
import { Table } from 'primeng/table';
import { ImportDataComponent } from '../../common/import-data/import-data.component';
import { DialogService } from 'primeng/dynamicdialog';
declare let Swal; declare var bootstrap: any;
@Component({
  selector: 'app-purchase-templates',
  templateUrl: './purchase-templates.component.html',
  styleUrls: ['./purchase-templates.component.css'],
  providers: [DialogService]
})
export class PurchaseTemplatesComponent implements OnInit {
   @ViewChild('St') St!: Table;
  addTemplateDialog: boolean = false; TemplateForm: FormGroup; isMultiSelectDisabled: boolean = false; vesselList!: any[];
  targetLoc: any; dialogWidth = '40vw'; templateDatasource: any[] = []; itemsDatasource: any[] = []; selectedItems: any[] = [];
  selectedIndex: any; TemplateSearchForm: FormGroup;

  currentPage: number = 0; pageNumber: number = 0; idPageNumber: number = 0; tdCurrentPage: number = 0;
  pageSize: number = 200; PageSize: number = 20; rows: number = 20; idPageSize: number = 20; idRows: number = 20; Itemsrows: number = 20;
  pageTotal: number = 0; PageTotal: number = 0; idPageTotal: number = 0;
  rowsPerPageOptions: number[] = [20, 50, 100];
  flag; tFlag; tdFlag; page: number = 1; filter: any = { PageNumber: 0, PageSize: 20 };

  selectedTemplateId: number | null = null; TemplateItemSearchForm: FormGroup; allStoreList: any[] = []; storeKeyword: string = '';
  selectedStoreItem: any[] = []; addItemDialog: boolean = false; searchFormViewItem: FormGroup; storeDataSource: any[] = [];
  unitMasterList: any[] = []; userId: any; modifiyItemColumnList: any; displayDialog: boolean = false; columnList: any[] = [];
  tableName: string; selectedTemplate: any[] = []; TemplateDialogSearchForm: FormGroup; templateDialogDatasource: any[] = [];
  idKeyword: string = ''; groupId: number = 0; selectedGroup: any | undefined; selected: any; storeFilterDialog: boolean = false;
  myPlaceholder: string = 'Search By Group'; filterStores: any[] = []; selectedStore: any[] = []; filteredStoreList: any[] = [];
  keyword: string = ''; Categories: any[] = []; selectedCategory: number = 0; isEditDisabled: boolean = false;
  mainItemKeyword: string = ''; vesselName: string; rights: any;
 searchTimeout: any;


  ItemsHeaderName: { name: string, tooltip: string, index: number }[] = [
    { name: 'Item Name', tooltip: 'Item Name', index: 1 },
    { name: 'Group Name', tooltip: 'Group Name', index: 2 },
    { name: 'Group Code', tooltip: 'Group Code', index: 3 },
    { name: 'Part Number', tooltip: 'Part Number', index: 4 },
    { name: 'Req Qty', tooltip: 'Required Quantity', index: 5 },
    { name: 'Unit', tooltip: 'Unit', index: 6 },
    { name: 'Remark', tooltip: 'Remark', index: 7 }
  ];

   constructor(private fb: FormBuilder, private vesselService: VesselManagementService, private reqService: RequisitionService,
    private unitService: UnitmasterService, private swal: SwalToastService, private purchaseService: PurchaseMasterService,
    private authService: AuthStatusService, private route: Router, private loaderService: LoaderService,
    private exportExcelService: ExportExcelService, private userService: UserManagementService,public dialog: DialogService,
  ) { }

  ngOnInit() {
    this.userId = this.authService.userId();

    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.route.navigateByUrl('/login');
    }
    this.targetLoc = environment.location;
    const templateId = localStorage.getItem('templateId');
    const savedItems = localStorage.getItem('tempStoreItems');

    this.TemplateForm = this.fb.group({
      templateId: [0],
      templateName: ['', Validators.required],
      vesselIds: ['', Validators.required],
      categoryId: ['', Validators.required],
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
      categoryId: [0],
      reqId: [],
      excel:['']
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
    this.loadRights()

    if (templateId) {
      this.selectedTemplateId = parseInt(templateId)
      this.loadItems(0)
    }
    if (savedItems) {
      Swal.fire({
        title: 'Unsaved items found',
        text: 'You have unsaved store items from your previous session. Would you like to restore them?',
        icon: 'info',
        showCancelButton: true,
        confirmButtonText: 'Yes, restore',
        cancelButtonText: 'Discard'
      }).then((result) => {
        if (result.isConfirmed) {
          this.allStoreList = this.filteredStoreList = JSON.parse(savedItems);
          this.PageTotal = this.allStoreList.length;
          this.currentPage = 0;
          this.updatePagedData();
        } else {
          localStorage.removeItem('tempStoreItems');
        }
      })
    }
  }

  get Tfm() { return this.TemplateForm.controls };
  get Tsfm() { return this.TemplateSearchForm.controls };
  get Tdsfm() { return this.TemplateDialogSearchForm.controls };
  get Tisfm() { return this.TemplateItemSearchForm.controls };
  get sfm() { return this.searchFormViewItem.controls };

  loadRights() {
    
    if (this.targetLoc == 'Vessel') {
      this.vesselName = environment.vesselname;
      this.rights = new RightsModel();
      this.rights.addRight = this.rights.ammendRight = this.rights.deleteRight = this.rights.importRight = this.rights.viewRight = true;

    }
    else {
      this.userService.checkAccessRight(moduleEnum.PMS, pmsOverviewEnum.PurchaseTemplate).subscribe({
        next: (response) => {
          
          if (response.status) {
            this.rights = response.data;
          } else {
            this.rights = new RightsModel();
            this.rights.addRight = this.rights.ammendRight = this.rights.deleteRight = this.rights.importRight = this.rights.viewRight = false;
          }
          if (!this.rights.viewRight) {
            alert('you have no view right')
            this.route.navigate(['welcome']);
          }
        },
        error: (error) => {
          console.log(error);
        }
      })
    }
  }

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
    
    this.page = 1; this.currentPage = 0;
    this.Tsfm.keyword.setValue(search);
    this.loadTemplates(parseInt(this.tFlag))
  }
  clearTempSearchInput() {
    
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
    
    this.loadCategory()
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
    this.Tfm.categoryId.setValue('');
    this.Tfm.isVesselSideSync.setValue(false);
    if (this.targetLoc !== 'Vessel') {
      this.Tfm.vesselIds.setValue('');
    }
    (document.getElementById('abc') as HTMLElement).focus();
  }
  close() {
    this.Tfm.templateId.setValue(0);
    this.Tfm.templateName.setValue('');
    this.Tfm.categoryId.setValue('');
    this.Tfm.vesselIds.setValue([...[]]);
    this.Tfm.isVesselSideSync.setValue(false);
    if (this.targetLoc !== 'Vessel') {
      this.Tfm.vesselIds.setValue('');
    }
    (document.getElementById('collapse3') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse3') as HTMLElement).classList.remove("show");
  }
  applyTempDialogFilter(search) {
    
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
    
    const formValue = form.value
    const vessels = formValue.vesselIds.map(i => i.vesselId).join(',')
    const temp = {
      templateId: formValue.templateId ?? 0,
      templateName: formValue.templateName,
      categoryId: formValue.categoryId,
      vesselIds: vessels,
      isVesselSideSync: formValue.isVesselSideSync ?? false
    }
    this.reqService.addPurchaseTemplate(temp).subscribe({
      next: (res) => {
        if (res.message === 'data added') {
          this.swal.success('Data added successfully')
        } else if (res.message === 'updated') {
          this.swal.success('Data updated successfully')
        }
        this.close()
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
    
    if (!data.isDeleted) {
      const vesselIds = (data.vesselIds ? data.vesselIds.split(',').map(id => id.trim()) : []);
      const selectedVessels = this.vesselList.filter(v => vesselIds.includes(v.vesselId.toString()));
      this.TemplateForm.patchValue({
        templateId: data.templateId,
        templateName: data.templateName,
        categoryId: data.categoryId,
        isVesselSideSync: data.isVesselSideSync,
        vesselIds: selectedVessels
      })
      this.isEditDisabled = true;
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
  onSelectTemp(data) {
    
    if (this.selectedTemplateId && this.selectedTemplateId !== data.templateId) {
      if (this.filteredStoreList.length > 0) {
        Swal.fire({
          title: 'Unsaved Store Items',
          text: 'You have temporary store items that are not yet saved. What would you like to do?',
          icon: 'warning',
          showCancelButton: true,
          showDenyButton: true,
          confirmButtonText: '💾 Save & Proceed',
          denyButtonText: '❌ Reset & Proceed',
          cancelButtonText: '↩️ Cancel',
          reverseButtons: true,
          customClass: {
            confirmButton: 'btn btn-success mx-2',
            denyButton: 'btn btn-danger mx-2',
            cancelButton: 'btn btn-secondary mx-2'
          },
          buttonsStyling: false
        }).then((result) => {
          if (result.isConfirmed) {
            this.saveStoresAndClose()
            localStorage.removeItem('tempStoreItems');
            this.selectedTemplateId = data.templateId;
            this.selectedCategory = data.categoryid;
            this.loadItems(0)
          } else if (result.isDenied) {
            this.allStoreList = this.filteredStoreList = []
            localStorage.removeItem('tempStoreItems');
            this.selectedStoreItem = []
            this.currentPage = 0;
            this.PageTotal = this.allStoreList.length;
            this.updatePagedData();
            this.selectedTemplateId = data.templateId;
            this.selectedCategory = data.categoryid;
            localStorage.setItem('templateId', JSON.stringify(this.selectedTemplateId));
            localStorage.setItem('categoryId', JSON.stringify(this.selectedCategory));
            this.loadItems(0)
          } else {
            this.loadItems(0)
          }
        })
      } else {
        this.selectedTemplateId = data.templateId;
        this.selectedCategory = data.categoryid;
        localStorage.setItem('templateId', JSON.stringify(this.selectedTemplateId));
        localStorage.setItem('categoryId', JSON.stringify(this.selectedCategory));
        this.loadItems(0)
      }
    } else {
      this.selectedTemplateId = data.templateId;
      this.selectedCategory = data.categoryid;
      localStorage.setItem('templateId', JSON.stringify(this.selectedTemplateId));
      localStorage.setItem('categoryId', JSON.stringify(this.selectedCategory));
      this.loadItems(0)
    }
  }
  saveStoresAndClose() {
    if (this.selectedTemplateId) {
      if (this.filteredStoreList.length > 0) {
        let items: any[] = [];
        this.filteredStoreList.map(item => {
          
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
            remark: item.remark || null,
          };
          items.push(newItem);
        });
        this.selectedStoreItem = []
        this.filteredStoreList = this.allStoreList = []
        this.currentPage = this.PageTotal = 0;
        this.updatePagedData()
        this.loaderService.setLoadingStatus(true)
        this.reqService.AddPurchaseTemplateItem(items).subscribe({
          next: (res) => {
            this.loaderService.setLoadingStatus(false)
            if (res && res.message) {
              this.swal.showMessage(res.message, res.status ? 'success' : 'error')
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
  loadCategory() {
    this.purchaseService.getOrderTypes(0).subscribe({
      next: (res) => {
        if (res.status === true) {
          this.Categories = res.data.filter(i => i.defaultOrderType === 'Store');
        } else {
          this.Categories = []
        }
      }
    })
  }

  //#region  Template Items Start Here
  clearSearchInput() {
    
    this.keyword = '';
    this.PageSize = 20;
    this.filteredStoreList = [...this.allStoreList];
    this.PageTotal = this.filteredStoreList.length;
    this.currentPage = 0;
    this.updatePagedData();
  }
  applyIDFilter(query: string) {
    
    this.idKeyword = query.trim().toLowerCase();
    if (this.idKeyword) {
      this.filteredStoreList = this.allStoreList.filter(item =>
        item.groupName.toLowerCase().includes(this.idKeyword) ||
        item.groupCode.toLowerCase().includes(this.idKeyword) ||
        item.partNo.toLowerCase().includes(this.idKeyword) ||
        item.reqQty?.toString().toLowerCase().includes(this.idKeyword) ||
        item.unit.toLowerCase().includes(this.idKeyword) ||
        item.itemName?.toLowerCase().includes(this.idKeyword) ||
        item.remark?.toString().toLowerCase().includes(this.idKeyword));
    }
    else {
      this.filteredStoreList = [...this.allStoreList];
    }
    this.currentPage = 0;
    this.PageTotal = this.filteredStoreList.length;
    this.updatePagedData()
  }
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
      this.selectedStore = []
      localStorage.setItem('tempStoreItems', JSON.stringify(this.allStoreList));
      this.filteredStoreList = [...this.allStoreList];
      this.PageTotal = this.filteredStoreList.length;
      this.currentPage = 0;
      this.updatePagedData();

      this.sfm.keyword.setValue('');
      this.storeKeyword = ''
      this.addItemDialog = true
      this.storeFilterDialog = false
    } else {
      this.swal.error('Please select at least one store item.')
    }
  }
  updatePagedData() {
    
    const start = this.currentPage * this.PageSize;
    const end = start + this.PageSize;
    const sourceList = this.filteredStoreList ?? this.allStoreList;
    this.storeDataSource = sourceList.slice(start, end);
  }
  removeItem() {
    if (this.selectedStoreItem.length > 0) {
      this.allStoreList = this.allStoreList.filter(
        item => !this.selectedStoreItem.includes(item)
      );
      this.filteredStoreList = this.allStoreList
      localStorage.setItem('tempStoreItems', JSON.stringify(this.allStoreList));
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
            remark: item.remark || null,
          };
          items.push(newItem);
        });
        this.filteredStoreList = this.allStoreList = this.allStoreList.filter(
          item => !this.storeDataSource.includes(item)
        );
        this.PageTotal = this.filteredStoreList.length;
        this.currentPage = 0;
        this.updatePagedData();
        this.selectedStoreItem = []
        if (this.allStoreList.length === 0) {
          localStorage.removeItem('tempStoreItems');
          this.addItemDialog = false
        } else {
          localStorage.setItem('tempStoreItems', JSON.stringify(this.allStoreList));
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
    
    this.mainItemKeyword = this.Tisfm.keyword.value
    this.pageSize = 200; this.pageNumber = 0;
    this.loadItems(parseInt(this.flag))
  }
  clearItemSearchInput() {
    
    this.flag = '0'
    this.mainItemKeyword = ''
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
    
    if (this.selectedTemplateId) {
      this.Tisfm.pageNumber.setValue(this.pageNumber);
      this.Tisfm.pageSize.setValue(this.rows);
      this.Tisfm.status.setValue(status);
      this.Tisfm.categoryId.setValue(this.selectedCategory);
      this.Tisfm.reqId.setValue(this.selectedTemplateId);
      this.Tisfm.excel.setValue('False');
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
    
    if (this.selectedTemplateId) {
      this.addItemDialog = true;
    } else {
      this.swal.error('Please select template first.')
    }
  }
  ArchiveItems(data) {
    var message = "Delete successfully.";
    let items: any[] = [];
    if (this.selectedItems.length > 0) {
      Swal.fire({
        title: 'Are you sure?',
        text: "you want to delete data.",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes',
        cancelButtonText: 'No'
      }).then((result) => {
        if (result.value) {
          this.reqService.ArchiveTemplateItems(this.selectedItems).subscribe(result => {
            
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
    this.storeKeyword = ''
    this.idPageNumber = 0
    this.idPageSize = 20
    this.addItemDialog = true
  }
  //#endregion 


  onGroupSelect(item: any) {
    this.groupId = item.value.pmsGroupId
    this.storeKeyword = '';
    setTimeout(() => {
      this.selectedGroup = null;
      this.selected = [];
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
    if (this.filteredStoreList && this.filteredStoreList.length > 0) {
      Swal.fire({
        title: 'Unsaved Store Items',
        text: 'You have temporary store items that are not yet saved. What would you like to do?',
        icon: 'warning',
        showCancelButton: true,
        showDenyButton: true,
        confirmButtonText: '💾 Save & Close',
        denyButtonText: '❌ Close Without Saving',
        cancelButtonText: '↩️ Keep Open',
        reverseButtons: true,
        customClass: {
          confirmButton: 'btn btn-success mx-2',
          denyButton: 'btn btn-danger mx-2',
          cancelButton: 'btn btn-secondary mx-2'
        },
        buttonsStyling: false
      }).then((result) => {
        if (result.isConfirmed) {
          this.saveAllStores()
          localStorage.removeItem('tempStoreItems');
          this.addItemDialog = false;
        } else if (result.isDenied) {
          this.clearSearchInputVC()
          this.addItemDialog = false;
        } else {
          this.addItemDialog = true;
        }
      })
    } else {
      this.clearSearchInputVC()
      this.addItemDialog = false;
    }
  }
  saveAllStores() {
    if (this.selectedTemplateId) {
      if (this.filteredStoreList.length > 0) {
        let items: any[] = [];
        this.filteredStoreList.map(item => {
          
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
            remark: item.remark || null,
          };
          items.push(newItem);
        });
        this.selectedStoreItem = []
        this.filteredStoreList = this.allStoreList = []
        this.currentPage = this.PageTotal = 0;
        this.updatePagedData()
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
  applyStoreFilter(query: string) {
    
    this.storeKeyword = query;
    if (this.allStoreList.length > 0) {
      const ids = this.allStoreList.map(i => i.storeId).join(',');
      this.sfm.existIds.setValue(ids);
    } else {
      this.sfm.existIds.setValue('');
    }
    this.applyFilterVC()
  }
  pageChange(event: any) {
    
    const isRowsPerPageChanged = this.idPageSize !== event.rows;
    this.idPageNumber = isRowsPerPageChanged ? 0 : event.page;
    this.idPageSize = event.rows;
    this.applyFilterVC()
  }
  clearSearchInputVC() {
    
    this.keyword = '';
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
    
    this.sfm.pageNumber.setValue(this.idPageNumber);
    this.sfm.pageSize.setValue(this.idPageSize);
    this.sfm.groupId.setValue(this.groupId);
    this.sfm.keyword.setValue(this.storeKeyword);
    this.sfm.templateId.setValue(this.selectedTemplateId);
    this.sfm.excel.setValue('False');
    this.reqService.getStoresByKeyword(this.searchFormViewItem.value).subscribe({
      next: (response) => {
        
        if (response.status) {
          this.filterStores = response.data;
          this.idPageTotal = response.total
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

  //#region Generate Excel file
  generateExcel() {
      this.Tisfm.pageNumber.setValue(this.pageNumber);
      this.Tisfm.pageSize.setValue(this.pageSize);
      this.Tisfm.status.setValue(0);
      this.Tisfm.categoryId.setValue(this.selectedCategory);
      this.Tisfm.reqId.setValue(this.selectedTemplateId);
      this.Tisfm.excel.setValue('True');
      this.reqService.GetPurchaseTemplateItemPaginator(this.TemplateItemSearchForm.value).subscribe({
        next: (res) => {
          if (res.status === true) {
            this.exportAsXLSX(JSON.parse(JSON.stringify(res.data)));
          }
          else{
            this.swal.info('No data to Export');
          }
        }
      });
    // if (this.itemsDatasource.length == 0)
    //   this.swal.info('No data to Export');
    // else {
    //   this.exportAsXLSX(JSON.parse(JSON.stringify(this.itemsDatasource)));
    // }
  }
  exportAsXLSX(data: any[]): void {
    
    function formatDate(dateString: string): string {
      const date = new Date(dateString);
      const day = date.getDate().toString().padStart(2, '0');
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const year = date.getFullYear();
      return `${day}/${month}/${year}`;
    }
    if (this.selectedTemplateId) {
      const tempName = this.templateDatasource.find(i => i.templateId === this.selectedTemplateId).templateName
      const visibleColumnNames = this.modifiyItemColumnList.filter(x => x.visible == true).map(x => x.columnName);

      let Showdata = data.map(item => ({
        'Item Name': item.itemName,
        'Group Name': item.groupName,
        'Group Code': item.groupCode,
        'Part Number': item.partNo,
        'Req Qty': item.reqQty,
        'Unit': item.unit
      }))

      const filteredShowdata = Showdata.map(item => {
        
        let newItem = {};
        Object.keys(item).forEach(key => {
          if (visibleColumnNames.includes(key)) {
            newItem[key] = item[key];
          }
        });
        return newItem;
      });
      this.exportExcelService.exportAsExcelFile(filteredShowdata, 'Purchase Template', 'Purchase Template', null, tempName);
    } else {
      this.swal.error('Please select a template before proceeding.')
    }
  }

  // component.ts


onSearch(event: any) {
  const Value = event.target.value;
  this.storeKeyword = Value;
  this.applyFilterVC(); 
}
 openModal() {   
  
    const templateId = localStorage.getItem('templateId');
    if(templateId)
      {

    const dialogRef = this.dialog.open(ImportDataComponent, {
      width: '550px',
      header: 'Import Purchase Templates',data:{modalTitle:"",tablename:"tblPurchaseTemplateItems",columname:"GroupCode",columname1:"Group Name",templateId: templateId},
    });
    dialogRef.onClose.subscribe(result => {
      if (result === 'success') {
        this.loadItems(this.flag);
      }
    });
  } 
  else
    {
      this.swal.error('Please select a template before proceeding.')
    } 
  
}
}