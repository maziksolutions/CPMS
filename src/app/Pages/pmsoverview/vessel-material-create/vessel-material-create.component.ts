import { Component, ElementRef, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { environment } from 'src/environments/environment';
import { Keys } from '../../Shared/localKeys';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { AuthStatusService } from 'src/app/services/guards/auth-status.service';
import { PurchaseMasterService } from 'src/app/services/purchase-master.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { MaterialReceiptService } from 'src/app/services/material-receipt.service';
import { RequisitionService } from 'src/app/services/requisition.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { DialogService } from 'primeng/dynamicdialog';
import { DocViewerComponent } from '../new-requisition/Common/doc-viewer/doc-viewer.component';
import { UserManagementService } from 'src/app/services/user-management.service';
import { RightsModel } from '../../Models/page-rights';
import { moduleEnum, pmsOverviewEnum } from '../../Shared/rights-enum';

declare var $: any; declare let Swal, PerfectScrollbar: any;
@Component({
  selector: 'app-vessel-material-create',
  templateUrl: './vessel-material-create.component.html',
  styleUrls: ['./vessel-material-create.component.css'],
  providers: [DialogService]
})
export class VesselMaterialCreateComponent {
  @ViewChild('fileInputs') fileInput: ElementRef;

  MaterialReceipt: any; vendorData: any; descriptionData: any[] = []; targetLoc: any; vesselName: string; userId: any;
  VesselId: any; MaterialReceiptItems: any[] = []; selectedItems: any[]; modifiycolumnList: any; defaultOrderType: any;
  displayDialog: boolean = false; MaterialReceiptId: number; Quality: any; unitMasterList: any; delInfoId: any; delInfoHeader: string;
  btn: string; DeliveryInfoDialog: boolean = false; isAllFullReceived: boolean = false; deletetooltip: string = 'Delete';
  delInfoDisplayDialog: boolean = false; deliveryInfoDatasource: any[] = []; selectedDeliveryInfo: any[] = [];
  delInfoRows: number = 20; delInfoColumns: any; deliveryInfoForm: FormGroup; poItemDatasource: any[] = [];
  selectedPort: any | undefined; selected: any; myPlaceholder: string = 'Select Port/Country'; selectedDelPort: any;
  today: any; PositionMaster: any; dropdownList: any[];

  DelInfoHeaderName: {}[] = [
    { name: 'Delivery Port', tooltip: 'Delivery Port', index: 1 },
    { name: 'Delivered Date', tooltip: 'Delivered Date', index: 2 },
    { name: 'Delivered by', tooltip: 'Delivered by', index: 3 },
    { name: 'Delivery Note No', tooltip: 'Delivery Note Number', index: 4 },
    { name: 'Received Package', tooltip: 'Number Of Package Received', index: 5 },
    { name: 'Status', tooltip: 'Status', index: 6 },
    { name: 'Remarks', tooltip: 'Remarks', index: 7 }
  ]

  HeaderName: { name: string, tooltip: string, index: number }[] = [
    { name: 'LN', tooltip: 'Line Number', index: 1 },
    { name: 'Item Name', tooltip: 'Item Name', index: 2 },
    { name: 'Service Name', tooltip: 'Service Name', index: 3 },
    { name: 'Job Description', tooltip: 'Job Description', index: 4 },
    { name: 'Job Status', tooltip: 'Job Status', index: 5 },
    { name: 'Unit', tooltip: 'Unit', index: 6 },
    { name: 'RoB', tooltip: 'Remainig on Board', index: 7 },
    { name: 'Req Qty', tooltip: 'Requested Quantity', index: 8 },
    { name: 'PO Qty', tooltip: 'Purchase Order Quantity', index: 9 },
    { name: 'Remainig Qty', tooltip: 'Remaining Quantity', index: 10 },
    { name: 'Material Quality', tooltip: 'Material Quality', index: 11 },
    { name: 'QR', tooltip: 'Quantity Received', index: 12 },
    { name: 'Unit Received', tooltip: 'Unit Received', index: 13 },
    { name: 'RR', tooltip: 'Receipt Remarks', index: 14 },
    { name: 'Storage Location', tooltip: 'Storage Location', index: 15 }
  ];

  myItemFiles: any[] = []; listItemOfFiles: any[] = []; attachmentfrm: FormGroup; GetItemId: any; attchmentTableName: string = ''; flag;
  attachment: boolean = false; attachmentModalVisible: boolean = false; fileItemList: File[] = []; selectionAttachment: any[] = [];
  attachmentDataSource: any[] = []; updateAttachment: boolean = true; FileName: string = "Choose file"; fileItemToUpload: File;
  updateAttachmentName: any; updateAttachmentDescription: any; updateAttachmentTypeId: any; userData: any; rights: any;
  attachmentTypelist: any[] = [];

  constructor(private router: Router, private swal: SwalToastService, private authStatusService: AuthStatusService,
    private purchaseService: PurchaseMasterService, private route: ActivatedRoute, private unitMasterService: UnitmasterService,
    private materialReceiptService: MaterialReceiptService, private reqService: RequisitionService, private fb: FormBuilder,
    private typemasterService: TypemasterService, private shipmasterService: ShipmasterService, public dialog: DialogService,
    private userService: UserManagementService,
  ) { this.today = new Date().toISOString().split('T')[0]; }

  ngOnInit(): void {
    debugger
    this.userId = this.authStatusService.userId();
    const userSession = localStorage.getItem(Keys.token);
    if (userSession === null || userSession === '' || userSession === undefined || this.userId === 'userId') {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    }

    this.targetLoc = environment.location;
    $('#vesselMaterialList').addClass('active');

    if (this.targetLoc == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.vesselName = environment.vesselname;
    }

    const materialId = this.route.snapshot.paramMap.get('id');
    if (materialId !== null) {
      this.MaterialReceiptId = parseInt(materialId, 10);
      this.loadData();
    }

    this.deliveryInfoForm = this.fb.group({
      materialDelInfoId: [0],
      deliveryAt: ['Vessel', Validators.required],
      deliveryPort: ['', Validators.required],
      deliveredDate: ['', Validators.required],
      deliveredby: ['', Validators.required],
      deliveryNoteNo: ['', Validators.required],
      deliveryAddress: [''],
      packagingReceiving: [''],
      packagingStatus: ['', Validators.required],
      remarks: [''],
      materialRecId: [],
      poId: [],
      vesselId: [],
    })

    this.attachmentfrm = this.fb.group({
      purchaseAttachmentId: [0],
      attachmentTypeId: ['', [Validators.required]],
      tableName: [''],
      tablePkeyId: [],
      pageName: [''],
      attachment: [''],
      description: [''],
      vesselId: [],
      requisitionId: [],
      workflowStatus: [],
    });
  }

  get atfm() { return this.attachmentfrm.controls };

  ngOnDestroy(): void {
    $('#vesselMaterialList').removeClass('active');
  }

  loadData() {
    debugger
    this.loadRights();
    this.LoadQualityMaster();
    this.GetUnitList();
    this.loadMaterialItemModifyColumn();
    this.loadDelInfoModifyColumn();
    this.fillAttachmentType();
    if (this.MaterialReceiptId > 0) {
      this.getMaterialMaster(this.MaterialReceiptId)
      this.checkAttachment(this.MaterialReceiptId);
    }
  }
  checkAttachment(id) {
    this.purchaseService.getmattachment(0, 'Material Master', id, 'tblVesselMaterialMaster').subscribe(res => {
      const hasData = res.status === true && res.data.length > 0
      this.attachment = hasData;
    })
  }
  fillAttachmentType() {
    this.typemasterService.getAttachmentTypes(0).subscribe({
      next: (res) => {
        if (res.status) {
          this.attachmentTypelist = res.data.filter(x => x.module == 'Purchase');
        } else {
          this.attachmentTypelist = [];
        }
      },
      error: (error) => {
        console.log(error);
      }
    })
  }
  LoadQualityMaster() {
    this.purchaseService.getQualityMaster(0)
      .subscribe(response => {
        this.Quality = response.data;
      })
  }
  GetUnitList() {
    this.unitMasterService.GetunitList(0)
      .subscribe(response => {
        this.unitMasterList = response.data;
      });
  }
  loadRights() {
    debugger
    if (this.targetLoc == 'Vessel') {
      this.vesselName = environment.vesselname;
      this.rights = new RightsModel();
      this.rights.addRight = this.rights.ammendRight = this.rights.deleteRight = this.rights.importRight = this.rights.viewRight = true;
    }
    else {
      this.userService.checkAccessRight(moduleEnum.PURCHASE, pmsOverviewEnum.CreateVesselMaterial).subscribe({
        next: (response) => {
          debugger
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
          console.log(this.rights)
        },
        error: (error) => {
          console.log(error);
        }
      })
    }
  }


  getMaterialMaster(materialId) {
    this.materialReceiptService.getVesselMaterialReceiptById(materialId).subscribe({
      next: (res) => {
        if (res.status === true) {

          this.MaterialReceipt = res.data
          // this.poId = res.data.poMasterId
          this.defaultOrderType = this.MaterialReceipt.defaultOrderType


          if (this.MaterialReceipt.orderReferenceType === 'Component' || this.MaterialReceipt.orderReferenceType === 'Spare') {
            this.reqService.getDisplayComponent(this.MaterialReceipt.orderReference, this.MaterialReceipt.vesselId).subscribe(des => {
              this.descriptionData = des.data
            })
          }

          this.loadDeliveryInfo(this.MaterialReceiptId);
          this.loadItems(this.MaterialReceiptId)
        }
      }
    })
  }

  loadDeliveryInfo(id) {
    this.deliveryInfoDatasource = []
    this.materialReceiptService.getVesselDeliveryInfoByMaterialRecId(id).subscribe(res => {
      if (res.status === true) {

        const result = res.data
        result.forEach(element => {
          // element.vesselETA = new Date(element.vesselETA)
          // element.vesselETB = new Date(element.vesselETB)
          element.deliveredDate = new Date(element.deliveredDate)
        });
        this.deliveryInfoDatasource = res.data
      }
    })
  }

  BackButton() {
    this.router.navigate(['/pmsOverview/vesselMaterialList']);
  }
  updateSave() {

    this.purchaseService.updateVesselMaterialItemModifyColumn(this.modifiycolumnList).subscribe(result => {
      this.swal.success('Data has been updated successfully.');
      this.displayDialog = false
      this.loadMaterialItemModifyColumn();

    })
  }

  loadMaterialItemModifyColumn() {
    let tableName = 'VesselMaterialItemlist';
    let HeaderName = this.HeaderName;
    this.purchaseService.MaterialVesselItemModifyColumn(this.userId, tableName, HeaderName)
      .subscribe(response => {
        this.modifiycolumnList = response.data;
      });
  }

  showDialog() {
    let tableName = 'VesselMaterialItemlist';
    let HeaderName = this.HeaderName;
    this.purchaseService.MaterialVesselItemModifyColumn(this.userId, tableName, HeaderName)
      .subscribe(response => {
        this.modifiycolumnList = response.data;
        this.displayDialog = true
      });
  }

  isColumnVisible(columnName: string): boolean {
    const column = this.modifiycolumnList?.find(column => column.columnName === columnName && column.visible == true);
    return !!column;
  }

  //#region  Delivery Info Section
  getItems() {
    if (this.defaultOrderType.toLowerCase() != "service") {
      this.materialReceiptService.GetVesselItemsData(this.MaterialReceiptId, 0).subscribe({
        next: (res) => {
          if (res.status === true) {
            this.poItemDatasource = res.data
          }
        }
      })
    } else {
      this.materialReceiptService.GetVesselPOServiceJobData(this.MaterialReceiptId, 0).subscribe({
        next: (res) => {
          if (res.status === true) {
            this.poItemDatasource = res.data
          }
        }
      })
    }
  }
  addDeliveryInfo() {
    this.showDelInfoDialog()
  }
  showDelInfoDialog() {
    this.delInfoId = 0
    this.delInfoHeader = this.defaultOrderType.toLowerCase() == 'service' ? 'Add Service Info' : 'Add Delivery Info'
    this.btn = 'Save'
    this.DeliveryInfoDialog = true
    this.getItems()
  }


  showDelInfoModifyDialog() {
    this.loadDelInfoModifyColumn()
    this.delInfoDisplayDialog = true
  }

  UpdateDelInfoColumns() {
    this.purchaseService.updateVesselMaterialDelInfoModifyColumn(this.delInfoColumns).subscribe(result => {
      this.swal.success('Data has been updated successfully.');
      this.delInfoDisplayDialog = false
      this.loadDelInfoModifyColumn();

    })
  }

  loadDelInfoModifyColumn() {

    let tableName = 'VesselMaterialDelInfo';
    let HeaderName = this.DelInfoHeaderName;
    this.purchaseService.GetVesselMaterialDelInfoModifyColumn(this.userId, tableName, HeaderName)
      .subscribe(response => {
        this.delInfoColumns = response.data;
      });
  }
  isDelInfoColumnVisible(columnName: string): boolean {
    const column = this.delInfoColumns?.find(column => column.columnName === columnName && column.visible == true);
    return !!column;
  }

  deleteDelInfo() {
    if (this.selectedDeliveryInfo.length > 0) {
      Swal.fire({
        title: 'Are you sure?',
        text: 'You want to permanently delete this data.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes',
        cancelButtonText: 'No'
      }).then((result) => {
        if (result.value) {
          this.materialReceiptService.deleteVesselDelInfo(this.selectedDeliveryInfo).subscribe({
            next: (res) => {
              if (res.status === true) {
                this.selectedDeliveryInfo = [];
                this.swal.success(res.message);
              } else {
                this.swal.success(res.message);
              }
              // this.MaterialReceiptItems = []
              this.loadDeliveryInfo(this.MaterialReceiptId);
              this.loadItems(this.MaterialReceiptId)
            }
          })
        }
      })
    }
  }
  private formatDate(dateString: string): string {
    if (!dateString) return '';

    const date = new Date(dateString);
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
    return date.toISOString().split('T')[0];
  }
  updateDelInfo(data) {

    this.delInfoId = data.materialDelInfoId;
    this.delInfoHeader = 'Update Delivery Info'
    this.btn = 'Update'
    this.deliveryInfoForm.patchValue({
      materialDelInfoId: data.materialDelInfoId,
      deliveryAt: data.deliveryAt,
      deliveryPort: data.deliveryPort,
      deliveredDate: this.formatDate(data.deliveredDate),
      deliveredby: data.deliveredby,
      deliveryNoteNo: data.deliveryNoteNo,
      deliveryAddress: data.deliveryAddress,
      packagingReceiving: data.packagingReceiving,
      packagingStatus: data.packagingStatus,
      materialRecId: data.materialRecId,
      remarks: data.remarks,
      vesselId: data.vesselId,
    })
    this.DeliveryInfoDialog = true
    this.poItemDatasource = []
    if (data.deliveryAt === 'Vessel') {
      if (this.defaultOrderType.toLowerCase() != "service") {
        this.materialReceiptService.GetVesselItemsData(this.MaterialReceiptId, data.materialDelInfoId).subscribe({
          next: (res) => {
            if (res.status === true) {
              this.poItemDatasource = res.data
              for (const item of res.data) {
                if (item.positionId != '' && item.positionId != null) {
                  const objProcR = item.positionId.split(',');
                  this.dropdownList = objProcR
                    .map(item => {
                      return this.PositionMaster.find(x => x.positionId == item)
                    });
                  const merge4 = this.dropdownList.flat(1);
                  this.dropdownList = merge4;
                  item.position = this.dropdownList;
                  item.lengthloction = this.dropdownList.length
                }
              }
            }
          }
        })
      } else {
        this.materialReceiptService.GetVesselPOServiceJobData(this.MaterialReceiptId, data.materialDelInfoId).subscribe({
          next: (res) => {
            if (res.status === true) {
              this.poItemDatasource = res.data
            }
          },
          error: (err) => {
            console.log(err.message);
          },
          complete: () => {

          }
        })
      }
    }
  }

  loadItems(matRecId) {
    this.MaterialReceiptItems = []
    if (this.selectedDeliveryInfo.length === 1) {
      const data = this.selectedDeliveryInfo[0]
      this.loadMatItems(matRecId, data.materialDelInfoId)
    }

    else if (this.defaultOrderType.toLowerCase() != "service") {
      this.loadMatItems(matRecId, 0)
    }
    else {
      this.loadMatService(matRecId, 0);
    }
  }
  loadMatItems(matRecId, delInfoId) {
    this.materialReceiptService.getVesselMaterialItems(matRecId, delInfoId).subscribe({
      next: (res) => {
        this.MaterialReceiptItems = res.data;
        this.isAllFullReceived = this.MaterialReceiptItems.every(i => i.remainingQty === 0)
        console.log(this.MaterialReceiptItems)
      },
      error: (err) => {
        console.log(err.message);
      },
      complete: () => {

      }
    })
  }
  loadMatService(matRecId, delInfoId) {
    this.materialReceiptService.getVesselMaterialServices(matRecId, delInfoId).subscribe({
      next: (res) => {
        this.MaterialReceiptItems = res.data;
        this.isAllFullReceived = this.MaterialReceiptItems.every(i => i.remainingQty === 0)
      },
      error: (err) => {
        console.log(err.message);
      },
      complete: () => {

      }
    })
  }
  addAddress(data) {

  }
  clearDelFormData() {
    this.deliveryInfoForm.reset();
    this.deliveryInfoForm.controls.materialDelInfoId.setValue(0);
    this.deliveryInfoForm.controls.deliveryAt.setValue('Vessel');
    this.deliveryInfoForm.controls.packagingStatus.setValue('');
    this.poItemDatasource = []
  }
  searchDelPort($event: any) {
    this.typemasterService.loadautodata($event.query).subscribe(
      (response) => {
        this.selectedDelPort = response;
      });
  }

  search($event: any) {

    this.typemasterService.loadautodata($event.query).subscribe(
      (response) => {
        this.selected = response;
      }
    );
  }
  onPortSelect(selectedItem: any) {
    let locationName = selectedItem.value.locationName;
    let CountryName = selectedItem.value.countryMaster?.countryName;
    this.selectedPort = locationName + ' , ' + CountryName;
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
      // this.swal.error("Quantity Received cannot exceed 6 digits before the decimal point.");
      return;
    }

    return value;
  }
  LoadPosition() {

    let type = "Store";

    this.shipmasterService.getPositioninMaterial(type, this.MaterialReceipt?.vesselId)
      .subscribe(response => {

        this.PositionMaster = response.data;
      })
  }
  saveDelInfo() {
    if (this.defaultOrderType.toLowerCase() == 'service') {
      this.deliveryInfoForm.value.packagingReceiving = 0
    }
    if (this.deliveryInfoForm.value != null && this.deliveryInfoForm.valid) {
      this.deliveryInfoForm.value.materialRecId = this.MaterialReceiptId
      this.deliveryInfoForm.value.vesselId = this.MaterialReceipt.vesselId
      const fmdata = new FormData();
      fmdata.append('data', JSON.stringify(this.deliveryInfoForm.value));
      if (this.poItemDatasource.length > 0 && this.defaultOrderType.toLowerCase() !== 'service') {
        fmdata.append('items', JSON.stringify(this.poItemDatasource));
        fmdata.append('type', 'item');
      }
      else if (this.poItemDatasource.length > 0 && this.defaultOrderType.toLowerCase() === 'service') {
        fmdata.append('service', JSON.stringify(this.poItemDatasource));
        fmdata.append('type', this.defaultOrderType.toLowerCase());
      }
      this.materialReceiptService.AddVesselDeliveryInfo(fmdata).subscribe({
        next: (res) => {
          if (res.message === 'data added') {
            this.swal.success('Data added successfully.')
          } else if (res.message === 'updated') {
            this.swal.success('Data updated successfully.')
          }
          else if (res.message === 'duplicate') {
            this.swal.info('Data already exist. Please enter new data');
          }
          else if (res.message === 'not found') {
            this.swal.info('Data exist not exist');
          }
          else {
            this.swal.info(res.message);
          }
          this.loadDeliveryInfo(this.MaterialReceiptId);
          this.loadItems(this.MaterialReceiptId)
          this.clearDelFormData()
          this.DeliveryInfoDialog = false
        }
      })
    }
  }

  onQuantityChange(value: any, data: any) {
    let qty = parseFloat(value);
    if (isNaN(qty)) {
      data.quantityReceived = 0;
      return;
    }
    // Prevent more than remainingQty
    if (qty > data.remainingQty) {
      data.quantityReceived = data.remainingQty;
      return;
    } else {
      data.quantityReceived = this.formatQuantity(value);
      return;
    }
  }

  // #region Attachment Modal
  loadUser() {
    this.userService.getLineManagers(0)
      .subscribe(response => {
        this.userData = response.data;
      });
  }
  clearItemAttachmentfrm() {
    this.myItemFiles = [];
    this.listItemOfFiles = [];
    this.attachmentfrm.controls.attachmentTypeId.setValue('');
    this.attachmentfrm.controls.description.setValue('');
    const collapseEl = document.getElementById('collapse10');
    if (collapseEl) {
      collapseEl.classList.add("collapse");
      collapseEl.classList.remove("show");
    }
  }
  openAttachmentItem(id, pageName, tableName) {
    this.GetItemId = id;
    this.attchmentTableName = tableName;
    if (this.GetItemId !== 0 || this.GetItemId !== undefined) {
      this.loadItemAttachment(0, id, pageName, tableName);
      this.attachmentModalVisible = true;
      this.clearItemAttachmentfrm();
    }
  }
  removeItemSelectedFile(index) {
    this.listItemOfFiles.splice(index, 1);
    this.fileItemList.splice(index, 1);
    this.myItemFiles.splice(index, 1);
  }
  CloseAttachmentItem() {
    this.myItemFiles = [];
    this.listItemOfFiles = [];
    this.atfm.attachmentTypeId.setValue('');
    this.atfm.description.setValue('');
    this.atfm.attachment.setValue('');
    this.loadData()
  }
  loadAttachment(status: number) {
    const pageName = this.atfm.pageName.value
    const id = this.atfm.tablePkeyId.value
    const tableName = this.atfm.tableName.value
    this.loadItemAttachment(status, id, pageName, tableName)
  }
  loadItemAttachment(status: number, id: number, pageName: string, tableName: string) {
    this.selectionAttachment = []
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
    this.atfm.vesselId.setValue(this.MaterialReceipt.vesselId);
    this.purchaseService.getmattachment(status, pageName, id, tableName)
      .subscribe(response => {
        this.flag = status;
        this.attachmentDataSource = response.data;
        console.log(this.attachmentDataSource);
        $("#collapse10").collapse('hide')
        this.loadUser();
      });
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
  showItemAttachmentData(filePath, folderName) {
    debugger
    let parts: string[] = filePath.split(/[/\\]/);
    let filename: string | undefined = parts.pop();
    if (filePath.indexOf(".") !== -1) {
      this.materialReceiptService.DownloadInquiryAttachment(filename, folderName).subscribe({
        next: (response) => {
          var bolb = new Blob([response], { type: response.type });
          var a = document.createElement("a");
          a.href = URL.createObjectURL(bolb);
          a.download = filename || 'defaultFilename.txt';;
          a.click();
        },
        error: error => {
          console.log(error)
        }
      })
    }
    else {
      this.swal.info('No attachment found');
    }
    $('.tooltip').remove();
  }
  showItemAttachment(filePath: string) {
    const baseUrl = environment.url.endsWith('/') ? environment.url : environment.url + '/';
    this.dialog.open(DocViewerComponent, {
      width: '80%',
      contentStyle: { 'max-height': '90vh', overflow: 'auto', padding: '0' },
      styleClass: 'custom-dialog-container',  // ✅ this replaces panelClass
      data: { filepath: baseUrl + filePath, filename: null },
      closable: true,
      showHeader: false
    });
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

    this.atfm.tablePkeyId.setValue(this.GetItemId);
    this.atfm.requisitionId.setValue(this.MaterialReceipt.reqId);
    this.atfm.workflowStatus.setValue('Material Receipt');
    let formValues = form.value;
    const fmdata = new FormData();
    fmdata.append('data', JSON.stringify(formValues));

    if (this.fileItemToUpload != null) {
      this.myItemFiles.forEach((f) => fmdata.append('attachment', f));
    }

    this.purchaseService.addattachment(fmdata).subscribe({
      next: (res) => {
        if (res.message == "data added") {
          this.swal.success('Added successfully.');
          this.clearItemAttachmentfrm();
          (document.getElementById('collapse10') as HTMLElement).classList.remove("show");
          this.loadItemAttachment(0, res.id, res.pageName, res.tableName);
          this.myItemFiles.length === 0;
          this.fileInput.nativeElement.value = '';
        }
        else if (res.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.clearItemAttachmentfrm();
          (document.getElementById('collapse10') as HTMLElement).classList.remove("show");
          this.loadItemAttachment(0, res.id, res.pageName, res.tableName);
          this.myItemFiles.length === 0;
          this.fileInput.nativeElement.value = '';
        }
        else if (res.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
        }
        else if (res.message == "not found") {
          this.swal.info('Data exist not exist');
        }
        else {
        }
      },
      error: (err) => {
        console.log(err)
      }
    });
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
    const numSelected = this.attachmentDataSource.filter((val) => this.selectionAttachment?.includes(val));;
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
          this.reqService.archiveAttachments(numSelected).subscribe((res: any) => {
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
  // #endregion  

}
