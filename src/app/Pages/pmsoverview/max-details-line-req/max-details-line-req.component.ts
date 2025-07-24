import { ChangeDetectorRef, Component, Input, ElementRef, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { DialogService } from 'primeng/dynamicdialog';
import { AuthStatusService } from 'src/app/services/guards/auth-status.service';
import { LoaderService } from 'src/app/services/Loader.service';
import { PurchaseMasterService } from 'src/app/services/purchase-master.service';
import { RequisitionService } from 'src/app/services/requisition.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { environment } from 'src/environments/environment';
import { NgxUiLoaderService } from 'ngx-ui-loader';

declare var $: any;
declare let Swal;
@Component({
  selector: 'app-max-details-line-req',
  templateUrl: './max-details-line-req.component.html',
  styleUrls: ['./max-details-line-req.component.css']
})
export class MaxDetailsLineReqComponent {

  @Input() reqId: number;
  @Input() orderReferenceType: any;
  @Input() selectedVesselId: any;
  @Input() isAssigneeUser: any;
  @Input() lockAll: any;
  @Input() requisitionFullData: any;

  @ViewChild('attachments') fileInput: ElementRef;
  selectedItems: any[];
  deletetooltip: string;
  isDeletedvalue: boolean;
  itemPageNumber: number = 0;
  itemRow: number = 200;
  ItemPaginationForm: FormGroup;
  itemDataSource: any[];
  totalRecords: number = 0;
  targetLoc: string;
  Itemflag: number = 0;
  tempItems: number = 0;
  TempItemIcon: boolean = false;
  itemdata: any;
  workflow: number;
  ShowUserName: boolean = false;
  ItemspageNumber: number = 0;
  Itemspage: number = 1;
  Itemsrows: number = 20;
  rowsPerPageOptions: number[] = [200, 400, 600, 1000];
  attachmentModalVisible: boolean = false;
  myItemFiles: any[] = [];
  listItemOfFiles: any[] = [];
  selectionattachment: any[];
  attachmentdataSource: any[];
  flag; pkey: number = 0;
  attachmentfrm: FormGroup;
  updateAttachment: boolean = false;
  updateAttachmentName: any;
  updateAttachmentDescription: any;
  updateAttachmentTypeId: any;
  fileItemToUpload: File; fileItemUrl;
  FileName: string = "Choose file";
  fileItemList: File[] = [];

  HeaderName: { name: string, tooltip: string, index: number }[] = [
    { name: 'Attachments', tooltip: 'Attachments', index: 1 },
    { name: 'LN', tooltip: 'Line Number', index: 2 },
    { name: 'Item Name', tooltip: 'Item Name', index: 3 },
    { name: 'SCN/Group Name', tooltip: 'Ship Component Name / Group Name', index: 4 },
    { name: 'Item Code', tooltip: 'Item Code', index: 5 },
    { name: 'Part Number / IMPA Code', tooltip: 'Part Number / IMPA Code', index: 6 },
    { name: 'Position Number', tooltip: 'Position Number', index: 7 },
    { name: 'DWG', tooltip: 'Drawing Number', index: 8 },
    { name: 'Make', tooltip: 'Maker', index: 9 },
    { name: 'Maker Reference', tooltip: 'Maker Reference', index: 10 },
    { name: 'Model', tooltip: 'Model Number', index: 11 },
    { name: 'LDD', tooltip: 'Last Delivery Date', index: 12 },
    { name: 'LDQ', tooltip: 'Last Delivered Quantity', index: 13 },
    { name: 'QOO', tooltip: 'Quantity On Order', index: 14 },
    { name: 'ROB', tooltip: 'Remainig On Board', index: 15 },
    { name: 'Req Qty', tooltip: 'Required Quantity', index: 16 },
    { name: 'Unit', tooltip: 'Unit', index: 17 },
    { name: 'OtherSpecs', tooltip: 'Other Specifications', index: 18 },
    { name: 'Remarks', tooltip: 'Remarks', index: 19 },
  ];

  userId: string;
  modifiycolumnList: any;
  showRobPopUp: boolean;
  type: string;
  dataStockReconciliation: any[];
  unitmasterlist: any;
  GetItemId: any;
  userData: any;
  attachmenttypelist: any;


  constructor(private fb: FormBuilder, public dialog: DialogService, private purchaseService: PurchaseMasterService,
    private requisitionService: RequisitionService, private cdr: ChangeDetectorRef, private authStatusService: AuthStatusService,
    private swal: SwalToastService, private unitmasterservice: UnitmasterService, private loaderService: LoaderService,
    private userService: UserManagementService, private typemasterService: TypemasterService,private loader: NgxUiLoaderService,) { }


  ngOnInit(): void {
    this.userId = this.authStatusService.userId();
    this.targetLoc = environment.location;
    this.workflow = environment.workflow;

    this.ItemPaginationForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.Itemsrows],
      status: ['0'],
      keyword: [''],
      reqId: [''],
      excel: ['']
    });

    this.attachmentfrm = this.fb.group({
      purchaseAttachmentId: [0],
      attachmentTypeId: ['', [Validators.required]],
      tableName: [''],
      tablePkeyId: [],
      pageName: [''],
      attachment: [''],
      description: [''],
      vesselId: [],
    });

     this.loadReqItemModifyColumn();
    this.GetunitList();
    this.loadItemsData(0);
    this.fillattachmenttype();

    this.requisitionService.MaxRequested$.subscribe((status: any) => {
       this.loadReqItemModifyColumn();
      this.loadItemsData(status);
    });

     this.requisitionService.QueryRequested$.subscribe((query: any) => {
      debugger
     this.Ipfm.keyword.setValue(query);
      this.loadItemsData(0);
    });

    this.requisitionService.DeleteRequested$.subscribe((val: any) => {
      debugger
      if (val == 'maxdelete') {
        this.deleteItems();
      }

    });

  }

  get Ipfm() { return this.ItemPaginationForm.controls };
  get atfm() { return this.attachmentfrm.controls };

  loadItemsData(status: number) {
    debugger
    this.loaderService.setLoadingStatus(true)
    this.selectedItems = []
    if (status == 1) {
      this.deletetooltip = 'UnArchive';
      this.isDeletedvalue = true
    }
    else {
      this.deletetooltip = 'Archive';
      this.isDeletedvalue = false
    }

    this.Ipfm.pageSize.setValue(this.itemRow);
    this.Ipfm.pageNumber.setValue(this.itemPageNumber);
    this.Ipfm.status.setValue(status);
    this.Ipfm.reqId.setValue(this.reqId);
    if (this.reqId)
      this.requisitionService.getItemsInfoByPaginator(this.ItemPaginationForm.value)
        .subscribe({
          next: response => {
            
            this.itemDataSource = [];
            this.cdr.detectChanges();
            this.Itemflag = status;

            this.itemDataSource = response.data.items.map(item => ({
              editMode: false,
              ...item
            }));
            this.totalRecords = response.data.totalRecords
            let HideValue = this.itemDataSource.filter(x => (x.tempStatus === "NULL" || x.tempStatus === null) && x.tempData == true);
            if (HideValue.length > 0 && this.targetLoc === 'Office') {
              this.tempItems = HideValue.length
            } else {
              this.TempItemIcon = true;
            }
            this.itemdata = response.data.items;
            if (this.itemdata.length != 0) {
              if (this.workflow == 1) {
                this.ShowUserName = true;
              }
            }
            this.loaderService.setLoadingStatus(false)
          },
          error: err => {
            console.log(err)
            this.loaderService.setLoadingStatus(false)
          }

        });
  }

  onPageChange(event: any) {
    this.itemPageNumber = event.page;
    this.itemRow = event.rows;
    this.loadItemsData(this.Itemflag);
  }

  loadReqItemModifyColumn() {
    let tableName = 'ReqItem';
    let HeaderName = this.HeaderName;
    this.purchaseService.ReqItemModifyColumn(this.userId, tableName, HeaderName)
      .subscribe(response => {
        this.modifiycolumnList = response.data;
      });

  }

  isColumnVisible(columnName: string): boolean {
    const column = this.modifiycolumnList?.find(column => column.columnName === columnName && column.visible == true);
    return !!column;
  }

  RoleBackTempValue(itemsId, tempStatus) {

    this.requisitionService.RoleBackTempdata(itemsId, this.reqId, tempStatus).subscribe(
      (response) => {
        if (response.status == true) {

          this.swal.success('Data Roleback successfully completed.');
          // this.loadData(0);
          // this.UserByRole();
        } else {
          this.swal.error('Data rollback failed. Please try again or contact support.');
        }
      });
  }




  ChangeItemFiled(data, Field) {
    this.requisitionService.UpdateItemField(data, Field).subscribe(result => {
      if (result.status = true) {
        this.swal.success('Data has been updated successfully.');
      }
      else {
        this.swal.error('Data has Some Error');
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


  autoSave(partName: string, updatedData?: any): void {
    
    if (partName == 'items' && updatedData) {
      if (this.reqId) {

        const itemToSend = {
          ...updatedData,
          vesselId: this.selectedVesselId
        };

        this.requisitionService.addItemsDataList([itemToSend], this.orderReferenceType).subscribe(res => {
          if (res.message == "All items added")
            this.swal.success('Added successfully.');
          else if (res.message == "All items updated")
            this.swal.success('Updated successfully.');
        });
      }
    }
  }


  openEditRob(data) {
    this.showRobPopUp = true
    this.type = data.spareId != null ? 'Spare' : data.storeId != null ? 'Store' : '';
    this.dataStockReconciliation = [data]
  }

  GetunitList() {
    this.unitmasterservice.GetunitList(0)
      .subscribe(response => {
        this.unitmasterlist = response.data;
      });
  }

  openAttachmentItem(id, pageName, tableName) {
    this.GetItemId = id;
    if (this.GetItemId !== 0 || this.GetItemId !== undefined) {
      this.loadItemAttachment(0, id, pageName, tableName);
      $("#openAttachmentItem").modal('show');
      this.attachmentModalVisible = true;
      this.clearItemAttachmentfrm();
    }
  }

  clearItemAttachmentfrm() {
    this.myItemFiles = [];
    this.listItemOfFiles = [];
    this.attachmentfrm.controls.attachmentTypeId.setValue('');
    this.attachmentfrm.controls.description.setValue('');

    (document.getElementById('collapse10') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse10') as HTMLElement).classList.remove("show");
  }


  loadItemAttachment(status: number, id: number, pageName: string, tableName: string) {

    this.selectionattachment = []
    if (status == 1) {
      this.deletetooltip = 'UnArchive';
      if ((document.querySelector('.attach') as HTMLElement) != null) {
        (document.querySelector('.attach') as HTMLElement).classList.add("fa-trash-restore", "text-primary");
        (document.querySelector('.attach') as HTMLElement).classList.remove("fa-trash", "text-danger");
      }
    }
    else {

      this.deletetooltip = 'Archive';
      if ((document.querySelector('.fa-trash-restore') as HTMLElement) != null) {
        (document.querySelector('.fa-trash-restore') as HTMLElement).classList.add("fa-trash", "text-danger");
        (document.querySelector('.fa-trash-restore') as HTMLElement).classList.remove("fa-trash-restore", "text-primary");
      }
    }
    this.atfm.tablePkeyId.setValue(id);
    this.atfm.tableName.setValue(tableName);
    this.atfm.pageName.setValue(pageName);
    this.atfm.vesselId.setValue(this.selectedVesselId);
    this.purchaseService.getmattachment(status, pageName, id, tableName)
      .subscribe(response => {
        this.flag = status;
        this.attachmentdataSource = response.data;
        $("#collapse10").collapse('hide')
        this.loadUser();
      });
  }

  loadUser() {
    this.userService.getLineManagers(0)
      .subscribe(response => {
        this.userData = response.data;
      });
  }

  UpdateItemAttach(id) {

    this.purchaseService.GetattachmentById(id)
      .subscribe((response) => {
        this.listItemOfFiles = [];
        this.myItemFiles = [];
        this.updateAttachment = true;
        $("#collapse10").collapse('show')
        if (response.status) {

          this.attachmentfrm = this.fb.group({
            purchaseAttachmentId: [0],
            attachmentTypeId: ['', [Validators.required]],
            tableName: [''],
            tablePkeyId: [],
            pageName: [''],
            attachment: [''],
            description: [''],
            vesselId: [],

          });

          this.updateAttachmentName = response.data.filename;
          this.updateAttachmentDescription = response.data.description;
          this.updateAttachmentTypeId = response.data.attachmentTypeId;

          this.attachmentfrm.patchValue(response.data);
          this.fileItemUrl = response.data.filePath;
          this.pkey = response.data.purchaseAttachmentId;
          const obj =
          {
            name: response.data.filename,
            size: parseInt(response.data.fileSize) * 1024
          }
          this.listItemOfFiles.push(obj);

          this.myItemFiles.push(obj);
        }
      });
  }


  CloseAttachmentItem() {
    this.myItemFiles = [];
    this.listItemOfFiles = [];
    this.atfm.attachmentTypeId.setValue('');
    this.atfm.description.setValue('');
    this.atfm.attachment.setValue('');
    $("#openAttachmentItem").modal('hide');

  }

  loadAttachment(status: number) {
    const pageName = this.atfm.pageName.value
    const id = this.atfm.tablePkeyId.value
    const tableName = this.atfm.tableName.value
    this.loadItemAttachment(status, id, pageName, tableName)
  }


  collapseForAddAttachment() {
    const selectForToggle = document.getElementById('collapse10');
    if (selectForToggle) {
      if (selectForToggle.classList.contains('show')) {
        $("#collapse10").collapse('hide');
      } else {
        $("#collapse10").collapse('show')

      }
    }
    this.updateAttachment = false;
    this.myItemFiles = [];
    this.listItemOfFiles = [];
    this.attachmentfrm.controls.purchaseAttachmentId.setValue(0);
    this.attachmentfrm.controls.attachmentTypeId.setValue('');
    this.attachmentfrm.controls.description.setValue('');
  }


  DeleteItemAttachment() {

    var message = ""
    var title = "";

    if (this.flag == 1) {
      message = "Un-archived successfully.";
      title = "you want to un-archive data."
    }
    else {
      message = "Archived successfully.";
      title = "you want to archive data."

    }
    const numSelected = this.attachmentdataSource.filter((val) => this.selectionattachment?.includes(val));;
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
          this.requisitionService.archiveAttachments(numSelected).subscribe((res: any) => {

            if (res.status === true) {
              this.swal.success(message);
              this.loadItemAttachment(this.flag, res.tablePkId, res.pageName, res.tableName);
            }
          })
        }
      })
    } else {
      this.swal.info('Select at least one row');
    }
  }


  submitItemAttachmentfrm(form: any) {
    this.GetItemId
    if (this.GetItemId == 0) {
      this.swal.error('Firstly please add (select) the maintenance ');
      return;
    }
    if (this.myItemFiles.length === 0) {
      this.swal.error('Firstly please add attachment ');
      return;
    }

    if (this.updateAttachment == true) {
      if (this.listItemOfFiles.length !== 1) {
        this.swal.error("Please select only one attachment while updating..");
        return;
      }

      if (!(this.listItemOfFiles[0] instanceof File)) {

        if (this.updateAttachmentName === this.listItemOfFiles[0].name &&
          this.updateAttachmentDescription === this.attachmentfrm.value.description &&
          this.updateAttachmentTypeId === this.attachmentfrm.value.attachmentTypeId) {
          this.swal.error("Please select the new attachment");
          return;
        }
      }
    }

    // this.getDataReqwithId(this.reqId);

    this.atfm.tablePkeyId.setValue(this.GetItemId);

    let formValues = form.value;

    this.loader.start();
    const fmdata = new FormData();
    fmdata.append('data', JSON.stringify(formValues));

    if (this.fileItemToUpload != null) {

      this.myItemFiles.forEach((f) => fmdata.append('attachment', f));
    }

    this.purchaseService.addattachment(fmdata)
      .subscribe(res => {

        if (res.message == "data added") {
          this.swal.success('Added successfully.');
          this.loader.stop();
          this.clearItemAttachmentfrm();
          (document.getElementById('collapse10') as HTMLElement).classList.remove("show");
          this.loadItemAttachment(0, res.id, res.pageName, res.tableName);
          this.myItemFiles.length === 0;
          this.fileInput.nativeElement.value = null;
        }
        else if (res.message == "updated") {

          this.swal.success('Data has been updated successfully.');
           this.loader.stop();
          this.clearItemAttachmentfrm();
          (document.getElementById('collapse10') as HTMLElement).classList.remove("show");
          this.loadItemAttachment(0, res.id, res.pageName, res.tableName);
          this.myItemFiles.length === 0;
          this.fileInput.nativeElement.value = null;

        }
        else if (res.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
        }
        else if (res.message == "not found") {
          this.swal.info('Data exist not exist');
        }
        else {

        }
      });
       this.loader.stop();
  }


  fillattachmenttype() {
    this.typemasterService.getAttachmentTypes(0)
      .subscribe(response => {
        if (response.status) {
          this.attachmenttypelist = response.data.filter(x => x.module == 'Purchase');
        } else {
          this.attachmenttypelist = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  FileItemSelect(event) {

    if (event.target.files.length > 0) {

      const file = event.target.files[0];
      this.fileItemToUpload = file;
      this.FileName = file.name;

      for (var i = 0; i <= event.target.files.length - 1; i++) {

        this.myItemFiles.push(event.target.files[i]);
        var selectedFile = event.target.files[i];
        if (this.listItemOfFiles.indexOf(selectedFile.name) === -1) {
          this.fileItemList.push(selectedFile);
          this.listItemOfFiles.push(selectedFile);
        }
      }
    } else {
      this.FileName = "Choose file";
    }
  }

  removeItemSelectedFile(index) {
    this.listItemOfFiles.splice(index, 1);
    this.fileItemList.splice(index, 1);
    this.myItemFiles.splice(index, 1);
  }

  showItemAttachment(filePath) {
    if (filePath.indexOf(".") !== -1) {
      window.open(environment.url + filePath);
    }
    else {
      this.swal.info('No attachment found');
    }
    $('.tooltip').remove();
  }


    SubmitStockReconciliation() {
    if (this.dataStockReconciliation[0].tempData == true) {
      this.autoSave('items', this.dataStockReconciliation[0])
    }

    this.dataStockReconciliation.forEach(data => {
      let idToSend = '';
      if (data.spareId != null) {
        idToSend = data.spareId;
      } else if (data.storeId != null) {
        idToSend = data.storeId;
      }

      const dataToSend = {
        spareId: idToSend,
        newRob: data.rob,
        type: this.type
      }
      this.requisitionService.editRobData(dataToSend).subscribe(res => {
        if (res.status == true) {
          this.showRobPopUp = false;
          this.autoSave('items', data)
        }
      })
    });
  }


    deleteItems() {
    var message = ""
    var title = "";

    if (this.Itemflag == 1) {
      message = "Un-archived successfully.";
      title = "you want to un-archive data."
    }
    else {
      message = "Archived successfully.";
      title = "you want to archive data."
    }
    const numSelected = this.selectedItems;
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
          this.requisitionService.deleteItemsInfo(numSelected).subscribe(result => {
            this.selectedItems = [];

            this.swal.success(message);
            this.loadItemsData(this.Itemflag);
          })
        }
      })
    } else {
      this.swal.info('Select at least one row')
    }
  }

}
