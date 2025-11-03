import { DatePipe } from '@angular/common';
import { Component, ViewChild, ElementRef } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { AuthStatusService } from 'src/app/services/guards/auth-status.service';
import { MaterialReceiptService } from 'src/app/services/material-receipt.service';
import { PoMasterService } from 'src/app/services/po-master.service';
import { PurchaseMasterService } from 'src/app/services/purchase-master.service';
import { RequisitionService } from 'src/app/services/requisition.service';
import { RfqMasterService } from 'src/app/services/rfq-master.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { response } from '../../Models/response-model';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { environment } from 'src/environments/environment';
import { PmsgroupService } from 'src/app/services/pmsgroup.service';
import { Keys } from '../../Shared/localKeys';
import { error } from 'console';
import { DocViewerComponent } from '../new-requisition/Common/doc-viewer/doc-viewer.component';
import { DialogService } from 'primeng/dynamicdialog';

declare var $: any; declare let Swal, PerfectScrollbar: any;

export interface Port {
  locationId: number;
  locationName: string;
  countryName: string;
  locationAndCountryName: string;
}
@Component({
  selector: 'app-material-receipt',
  templateUrl: './material-receipt.component.html',
  styleUrls: ['./material-receipt.component.css'],
  providers: [DialogService]
})
export class MaterialReceiptComponent {

  @ViewChild('remarksInput') remarksInput: ElementRef;
  @ViewChild('Materialattachments') fileInput: ElementRef;
  portList: Port[] | undefined; filteredPorts: string | undefined = ''; selectedPort: any | undefined; selected: any;
  MaterialReceipt: any; deliveryInfoDatasource: any[] = []; selectedDeliveryInfo: any[] = [];
  descriptionData: any[] = []; delInfoRows: number = 20; DeliveryInfoDialog: boolean = false;
  vessel: any; deliveryInfoForm: FormGroup; delInfoHeader: string; btn: string;
  MaterialReceiptId: number; isExpanded: boolean = false; defaultOrderType: any; poItemDatasource: any[] = [];
  orderTypeId: any; MaterialReceiptStatus: any; RoleIdMaterialReceipt: any; vendors: any; vendorDatainObjForm: any;
  vendorId: any; MaterialReceiptItems: any[] = []; selectedItems: any[]; DeliveryInfo: any; Quality: any; UpdateROB: any;
  showRobPopUp: boolean = false; PositionMaster: any; MaterialReceiptForm: FormGroup; modifiycolumnList: any;
  displayDialog: boolean = false; userId: string; PlaceholderSL: string = 'Search Storage Location'; delInfoColumns: any;
  delInfoDisplayDialog: boolean = false; showDispatchPo: boolean = false;

  DelInfoHeaderName: {}[] = [
    { name: 'Delivery Port', tooltip: 'Delivery Port', index: 1 },
    { name: 'Delivery At', tooltip: 'Delivery At', index: 2 },
    { name: 'Vessel ETA', tooltip: 'Vessel Eestimate Time of Arrival', index: 3 },
    { name: 'Vessel ETB', tooltip: 'Vessel Eestimate Time of Birth', index: 4 },
    { name: 'Delivery Address', tooltip: 'Delivery Address', index: 5 },
    { name: 'Delivered Date', tooltip: 'Delivered Date', index: 6 },
    { name: 'Delivered by', tooltip: 'Delivered by', index: 7 },
    { name: 'Delivery Note No', tooltip: 'Delivery Note Number', index: 8 },
    { name: 'Received Package', tooltip: 'Number Of Package Received', index: 9 },
    { name: 'Status', tooltip: 'Status', index: 10 },
    { name: 'EXW / FOB', tooltip: 'Ex Works / Free On Board', index: 11 },
    { name: 'Dispatch Info', tooltip: 'Dispatch Information', index: 12 },
    { name: 'Remarks', tooltip: 'Remarks', index: 13 },
  ]

  HeaderName: { name: string, tooltip: string, index: number }[] = [
    { name: 'LN', tooltip: 'Line Number', index: 1 },
    { name: 'Item Name', tooltip: 'Item Name', index: 2 },
    { name: 'Service Name', tooltip: 'Service Name', index: 3 },
    { name: 'Job Description', tooltip: 'Job Description', index: 4 },
    { name: 'Job Status', tooltip: 'Job Status', index: 5 },
    { name: 'SCN / Group Name', tooltip: 'SCN / Group Name', index: 6 },
    { name: 'Item Code', tooltip: 'Item Code', index: 7 },
    { name: 'Part Number', tooltip: 'Part Number', index: 8 },
    { name: 'DWG', tooltip: 'Drawing Number', index: 9 },
    { name: 'Maker', tooltip: 'Maker', index: 10 },
    { name: 'Model', tooltip: 'Model', index: 11 },
    { name: 'Unit', tooltip: 'Unit', index: 12 },
    { name: 'RoB', tooltip: 'Remainig on Board', index: 13 },
    { name: 'Req Qty', tooltip: 'Requested Quantity', index: 14 },
    { name: 'PO Qty', tooltip: 'Purchase Order Quantity', index: 15 },
    { name: 'Remainig Qty', tooltip: 'Remaining Quantity', index: 16 },
    { name: 'Material Quality', tooltip: 'Material Quality', index: 17 },
    { name: 'QR', tooltip: 'Quantity Received', index: 18 },
    { name: 'Unit Received', tooltip: 'Unit Received', index: 19 },
    { name: 'RR', tooltip: 'Receipt Remarks', index: 20 },
    { name: 'Storage Location', tooltip: 'Storage Location', index: 21 },
  ];


  unitmasterlist: any;
  targetLoc: any;
  selectedLocation: any;
  addressType: any;
  headerType: string;
  allVendors: any;
  showAddressModal: boolean;
  selectedAddressOption: string = 'default';
  selectedAddress: any = null;
  selectAddress: boolean;
  vendorAddress: any;
  vendorMobile: any;
  vendorEmail: any;
  allAddress: any;
  selectedAddressVendor: any;
  locationName: any;
  selectDeliveryPort: string;
  CountryName: string;
  myPlaceholder: string = 'Select Port/Country';
  selectedDelPort: any;
  newAddress: string = '';
  newVendorEmail: any;
  newVendorMobile: any;
  deliveryAddForm: FormGroup;
  dropdownList: any[];
  ArrayStoreLoction: any[] = [];
  displayMultiLoc: boolean = false;

  attachmenttypelist: any;
  GetItemId: any;
  attachmentfrm: FormGroup;
  myItemFiles: any[] = [];
  selectionattachment: any[];
  fileItemToUpload: File;
  deletetooltip: string = 'Delete';
  attachmentdataSource: any[];
  userData: any;
  FileName: string = "Choose file";
  listItemOfFiles: any[] = [];
  fileItemUrl
  pkey: number = 0;
  fileItemList: File[] = [];
  flag;

  updateAttachment: boolean = true;
  updateAttachmentName: any;
  updateAttachmentDescription: any;
  updateAttachmentTypeId: any;
  delInfoId: any;
  poId: number = 0;
  isAllFullReceived: boolean = false;
  isAnyVesselData: boolean = false;
  // remainingQty: any[] = [];
  poAddressId: any;
  today: any;
  allComments: any;
  displayComments: boolean;
  dispatchDispatchPO: boolean = false;
  dispatchPOList: any[] = [];

  ngOnDestroy(): void {
    $('#materialList').removeClass('active');
  }

  constructor(private vesselService: VesselManagementService, private route: ActivatedRoute, private fb: FormBuilder,
    private router: Router, private reqService: RequisitionService, private authStatusService: AuthStatusService,
    private ngxUiLoaderService: NgxUiLoaderService, private rfqService: RfqMasterService, private typemasterService: TypemasterService,
    private purchaseService: PurchaseMasterService, private swal: SwalToastService, private poService: PoMasterService,
    private exportExcelService: ExportExcelService, private materialReceiptService: MaterialReceiptService, private userService: UserManagementService,
    private shipmasterService: ShipmasterService, private unitmasterservice: UnitmasterService, private pmsService: PmsgroupService,
    public dialog: DialogService, ) {
    this.today = new Date().toISOString().split('T')[0];
  }


  ngOnInit(): void {
    this.userId = this.authStatusService.userId();
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined || this.userId === 'userId') {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    }

    this.targetLoc = environment.location;
    $('#materialList').addClass('active');

    this.loadMaterialItemModifyColumn();
    this.loadDelInfoModifyColumn();
    const materialId = this.route.snapshot.paramMap.get('id');
    if (materialId !== null) {

      this.LoadQualityMaster();
      this.GetunitList();
      this.fillattachmenttype();

      this.MaterialReceiptId = parseInt(materialId, 10);
      if (this.MaterialReceiptId > 0) {
        this.getPO(this.MaterialReceiptId)
      }
    }

    this.deliveryInfoForm = this.fb.group({
      materialDelInfoId: [0],
      deliveryAt: ['', Validators.required],
      deliveryPort: ['', Validators.required],
      deliveredDate: ['', [Validators.required, this.noFutureDateValidator.bind(this)]],
      deliveredby: ['', Validators.required],
      deliveryNoteNo: ['', Validators.required],
      deliveryAddress: [''],
      packagingReceiving: [''],
      packagingStatus: ['', Validators.required],
      dispatchPoId: [''],
      remarks: [''],
      materialRecId: [],
      poId: [],
      vesselId: [],
    })

    this.deliveryAddForm = this.fb.group({
      poAddressId: [0],
      vendorEmail: ['', Validators.required],
      vendorMobile: ['', Validators.required],
      vendorAddress: ['', Validators.required],
      locationName: ['', Validators.required],
      countryName: ['', Validators.required],
      vendorId: [0],
      materialRecId: [''],
      vesselId: [''],
      poId: [''],
    });

    this.attachmentfrm = this.fb.group({
      purchaseAttachmentId: [0],
      attachmentTypeId: ['', [Validators.required]],
      tableName: [''],
      tablePkeyId: [],
      pageName: [''],
      attachment: [''],
      description: [''],
      vesselId: []
    });

  }

  get atfm() { return this.attachmentfrm.controls };

  noFutureDateValidator(control: FormControl): { [key: string]: boolean } | null {
    const today = new Date().toISOString().split('T')[0];
    if (control.value && control.value > today) {
      return { futureDate: true };
    }
    return null;
  }

  BackButton() {
    this.router.navigate(['/pmsOverview/materiallist']);
  }

  toggleCollapse() {
    this.isExpanded = !this.isExpanded;
  }

  getPO(materialId) {

    this.materialReceiptService.getMaterialReceiptById(materialId).subscribe(res => {
      if (res.status === true) {        
        this.MaterialReceipt = res.data
        this.poId = res.data.poMasterId

        this.LoadPosition();

        this.rfqService.getVesselById(this.MaterialReceipt.reqId).subscribe(ves => {
          if (ves.status === true)
            this.vessel = ves.data
        })

        this.defaultOrderType = this.MaterialReceipt.defaultOrderType
        this.orderTypeId = this.MaterialReceipt.orderTypeId
        this.MaterialReceiptStatus = this.MaterialReceipt.status;
        this.RoleIdMaterialReceipt = this.MaterialReceipt.roleId;

        // this.UserByRole();

        if (this.MaterialReceipt.orderReferenceType === 'Component' || this.MaterialReceipt.orderReferenceType === 'Spare') {
          this.reqService.getDisplayComponent(this.MaterialReceipt.orderReference, this.MaterialReceipt.vesselId).subscribe(des => {
            this.descriptionData = des.data
          })
        }

        this.loadDeliveryInfo(this.MaterialReceiptId);
        this.loadVendors(this.MaterialReceiptId);
        // this.loadDispatchPOInfo(this.MaterialReceiptId);
      }
    })
  }
  showAddButton(): boolean {
    if (this.MaterialReceiptItems.length > 0) {

      if (!this.isAnyVesselData) {
        return true;
      }
      if (this.isAnyVesselData && !this.isAllFullReceived) {
        return true;
      }
      // if (this.isAnyVesselData && this.remainingQty[0].remainingQty > 0) {
      //   return true;
      // }
    }
    return true;
    // return this.deliveryInfoDatasource.some(i => i.deliveryAt !== 'Vessel');
  }
  loadDeliveryInfo(id) {
    this.deliveryInfoDatasource = []
    this.materialReceiptService.getDeliveryInfoByMaterialRecId(id).subscribe(res => {
      
      if (res.status === true) {
        const result = res.data
        result.forEach(element => {
          element.vesselETA = new Date(element.vesselETA)
          element.vesselETB = new Date(element.vesselETB)
          element.deliveredDate = new Date(element.deliveredDate)

        });
        this.deliveryInfoDatasource = result
        // const deliveryGroup = this.MaterialReceiptForm.get('delivery');

        // if (deliveryGroup) {
        //   deliveryGroup.patchValue({
        //     deliveryAt: this.DeliveryInfo[0]?.deliveryAt,
        //     deliveredDate: this.formatDate(this.DeliveryInfo[0]?.deliveredDate),
        //     deliveredby: this.DeliveryInfo[0]?.deliveredby,
        //     deliveryNoteNo: this.DeliveryInfo[0]?.deliveryNoteNo,
        //     deliveryAddress: this.DeliveryInfo[0]?.deliveryAddress,
        //     packagingReceiving: this.DeliveryInfo[0]?.packagingReceiving,
        //     packagingStatus: this.DeliveryInfo[0]?.packagingStatus,
        //   });
        // }
      }
    })
  }

  private formatDate(dateString: string): string {
    if (!dateString) return '';

    const date = new Date(dateString);
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
    return date.toISOString().split('T')[0];
  }

  getFormattedDate(date: string): string {

    if (!date || date === '0001-01-01T00:00:00') {
      return '';
    }

    const parsedDate = new Date(date);
    if (isNaN(parsedDate.getTime())) {
      return '';
    }
    // Format the date as MM/DD/YYYY
    const month = (parsedDate.getMonth() + 1).toString().padStart(2, '0');
    const day = parsedDate.getDate().toString().padStart(2, '0');
    const year = parsedDate.getFullYear();

    return `${day}/${month}/${year}`;
  }


  loadVendors(id) {

    this.materialReceiptService.getVendorInfoByMaterialId(id).subscribe(res => {
      if (res.status === true) {
        
        this.vendors = res.data
        this.vendorDatainObjForm = res.data[0];
        if (this.vendorDatainObjForm.termsOfDelivery === 'Ex Works' && ['Spare', 'Store'].includes(this.defaultOrderType)) {
          this.loadDispatchPOInfo(this.MaterialReceipt.poMasterId)
        }
        if (this.vendorDatainObjForm?.doReadiness != null && this.vendorDatainObjForm?.doReadiness != "1900-01-01T00:00:00") {
          this.vendorDatainObjForm.doReadiness = this.formatDOReadiness(this.vendorDatainObjForm?.doReadiness)
        }
        else {
          this.vendorDatainObjForm.doReadiness = null;
        }
        this.vendorId = this.vendorDatainObjForm.poVendorId
        this.loadItems(this.MaterialReceiptId)
      }
    })
  }

  formatDOReadiness(date) {
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  }

  // loadItemsData(status: number){
  //   if (status == 1) {
  //     this.deletetooltip = 'UnArchive';
  //     if ((document.querySelector('.IteamIcon') as HTMLElement) != null) {
  //       (document.querySelector('.IteamIcon') as HTMLElement).classList.add("fa-trash-restore", "text-primary");
  //       (document.querySelector('.IteamIcon') as HTMLElement).classList.remove("fa-trash", "text-danger");
  //     }
  //     // this.isDeletedvalue = true
  //   }
  //   else {

  //     this.deletetooltip = 'Archive';
  //     if ((document.querySelector('.fa-trash-restore') as HTMLElement) != null) {
  //       (document.querySelector('.fa-trash-restore') as HTMLElement).classList.add("fa-trash", "text-danger");
  //       (document.querySelector('.fa-trash-restore') as HTMLElement).classList.remove("fa-trash-restore", "text-primary");
  //     }
  //     // this.isDeletedvalue = false
  //   }
  // }
  loadMatItems(matRecId, delInfoId) {
    this.materialReceiptService.getMaterialItems(matRecId, delInfoId).subscribe({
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

  loadMatService(matRecId, delInfoId) {
    this.materialReceiptService.getMaterialserviceJob(matRecId, delInfoId).subscribe({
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


  LoadQualityMaster() {
    this.purchaseService.getQualityMaster(0)
      .subscribe(response => {
        this.Quality = response.data;
      })
  }

  LoadPosition() {

    let type = "Store";

    this.shipmasterService.getPositioninMaterial(type, this.MaterialReceipt?.vesselId)
      .subscribe(response => {
        this.PositionMaster = response.data;
      })
  }


  UpdataRob(data) {
    this.showRobPopUp = true;
    this.UpdateROB = [data];
  }

  SubmitRob(data) {
    if (data.roB == "") {
      this.swal.error('Please Enter the ROB');
    }
    this.materialReceiptService.UpdateRobMaterial(data).subscribe(response => {

      if (response.message == "data added") {

        this.swal.success('Rob was successfully updated');

      } else {

        this.swal.error('Something went wrong');
      }
      this.showRobPopUp = false;
    })

  }

  onRobChange(newValue: string, data: any) {

    if (newValue != "") {
      data.roB = newValue;
    }
  }

  autoSave(partName: string): void {

    if (this.MaterialReceiptId != null) {
      let formPart: AbstractControl | null = null;
      if (partName == 'delivery') {
        formPart = this.MaterialReceiptForm.get('delivery');

        formPart?.patchValue({
          materialRecId: this.MaterialReceiptId,
          poId: this.MaterialReceipt.poMasterId,
          vesselId: this.MaterialReceipt.vesselId
        })
      }


      if (partName == 'delivery' && formPart != null && formPart.valid) {

        var data = {
          materialRecId: formPart.value.materialRecId,
          deliveryAt: formPart.value.deliveryAt,
          deliveredDate: formPart.value.deliveredDate,
          deliveredby: formPart.value.deliveredby,
          deliveryNoteNo: formPart.value.deliveryNoteNo,
          deliveryAddress: formPart.value.deliveryAddress,
          packagingReceiving: formPart.value.packagingReceiving,
          packagingStatus: formPart.value.packagingStatus,
          poId: formPart.value.poId,
          vesselId: formPart.value.vesselId,
        }

        const formData = new FormData();
        formData.append('data', JSON.stringify(data))

        this.materialReceiptService.UpdateDeliveryInfo(formData).subscribe(data => {

          if (data.message == "data added") {
            this.swal.success('Data has been updated successfully.');
            this.loadDeliveryInfo(this.MaterialReceiptId);
          }

          else if (data.message == "not found") {
            this.swal.info('Data exist not exist');
          }
        },
          error => {
            console.error('Service error:', error);
          });
      }
      else if (partName == 'materialForm') {
        const remarksValue = this.remarksInput.nativeElement.value;
        var Materialdata = {
          materialRecId: this.MaterialReceiptId,
          poId: this.MaterialReceipt.poMasterId,
          vesselId: this.MaterialReceipt.vesselId,
          remarks: remarksValue
        }

        const MaterialformData = new FormData();
        MaterialformData.append('data', JSON.stringify(Materialdata))

        this.materialReceiptService.UpdateMaterial(MaterialformData).subscribe(data => {

          if (data.message == "data added") {
            this.swal.success('Data has been updated successfully.');
            this.getPO(this.MaterialReceiptId);
          }

          else if (data.message == "not found") {
            this.swal.info('Data exist not exist');
          }
        })

      }
    }
  }

  ViewComments() {
    if (this.MaterialReceiptId) {
      this.loadComments(this.MaterialReceiptId)
      this.displayComments = true
    }
  }

  loadComments(id) {
    this.materialReceiptService.getAllComments(id).subscribe(res => {
      if (res.status === true) {
        this.allComments = res.data
      }
    })
  }

  filterLocationMaster(event: any) {

    if (event.query.length < 3) {
      this.selectedLocation = [];
      return;
    }

    if (event.query.length > 3) {
      this.selectedLocation = this.PositionMaster.filter(x =>
        x.position.toLowerCase().includes(event.query.toLowerCase())
      )
    };

  }

  ItemAutoSave(partName, id) {
    let data = this.MaterialReceiptItems.find(x => x.materialItemId == id && x.materialRecId == this.MaterialReceiptId);

    if (partName === 'Item' && data !== null) {

      if (data.quantityReceived === '') return 0;

      data.quantityReceived = String(data.quantityReceived);

      data.quantityReceived = data.quantityReceived.replace(/[^0-9.]/g, '');

      if (data.quantityReceived.indexOf('.') !== -1) {
        const parts = data.quantityReceived.split('.');

        data.quantityReceived = parts[0].substring(0, 6);

        data.quantityReceived += '.' + (parts[1] ? parts[1].substring(0, 2) : '');
      }

      const integerPart = data.quantityReceived.split('.')[0];
      if (integerPart.length > 6) {
        // this.swal.error("Quantity Received cannot exceed 6 digits before the decimal point.");
        return;
      }

      if (data.position != null) {
        data.positionId = data.position.filter(i => i.positionId).map(i => i.positionId).join(',');

        data.position = null;
      }
      if (this.isAnyVesselData) {
        const fmdata = new FormData();
        fmdata.append('data', JSON.stringify(data));

        this.materialReceiptService.UpdateMaterialItem(fmdata, 'Vessel').subscribe({
          next: (data) => {
            if (data.message == "data added") {
              this.swal.success('Data has been updated successfully.');
              this.loadDeliveryInfo(this.MaterialReceiptId);
              // this.loadItems();
            }
            else if (data.message == "not found") {
              this.swal.info('Data exist not exist');
            }
          },
          error: (error) => {
            console.error('Service error:', error);
          }
        })
      }
    }
  }

  loadDelInfoModifyColumn() {
    let tableName = 'MaterialDelInfo';
    let HeaderName = this.DelInfoHeaderName;
    this.purchaseService.GetMaterialDelInfoModifyColumn(this.userId, tableName, HeaderName)
      .subscribe(response => {
        
        this.delInfoColumns = response.data;
      });
  }

  showDelInfoModifyDialog() {
    this.loadDelInfoModifyColumn()
    this.delInfoDisplayDialog = true
  }
  UpdateDelInfoColumns() {
    this.purchaseService.updateMaterialDelInfoModifyColumn(this.delInfoColumns).subscribe(result => {
      this.swal.success('Data has been updated successfully.');
      this.delInfoDisplayDialog = false
      this.loadDelInfoModifyColumn();

    })
  }


  isDelInfoColumnVisible(columnName: string): boolean {
    const column = this.delInfoColumns?.find(column => column.columnName === columnName && column.visible == true);
    return !!column;
  }


  loadMaterialItemModifyColumn() {
    let tableName = 'MaterialItemlist';
    let HeaderName = this.HeaderName;
    this.purchaseService.MaterialItemModifyColumn(this.userId, tableName, HeaderName)
      .subscribe(response => {
        this.modifiycolumnList = response.data;
      });
  }

  showDialog() {
    let tableName = 'MaterialItemlist';
    let HeaderName = this.HeaderName;
    this.purchaseService.MaterialItemModifyColumn(this.userId, tableName, HeaderName)
      .subscribe(response => {
        this.modifiycolumnList = response.data;
        this.displayDialog = true
      });
  }

  updateSave() {

    this.purchaseService.updateMaterialItemModifyColumn(this.modifiycolumnList).subscribe(result => {
      this.swal.success('Data has been updated successfully.');
      this.displayDialog = false
      this.loadMaterialItemModifyColumn();

    })
  }

  isColumnVisible(columnName: string): boolean {
    const column = this.modifiycolumnList?.find(column => column.columnName === columnName && column.visible == true);
    return !!column;
  }

  GetunitList() {
    this.unitmasterservice.GetunitList(0)
      .subscribe(response => {
        this.unitmasterlist = response.data;
      });
  }

  onAddressChange(address: any): void {
    this.vendorEmail = address.vendorEmail
    this.vendorMobile = address.vendorMobile
    this.vendorAddress = address.vendorAddress
    this.deliveryAddForm.patchValue({
      poAddressId: address.poAddressId ?? 0,
      vendorId: address.vendorId,
      locationName: address.locationName,
      countryName: address.countryName
    })
  }
  addAddress(data) {
    this.poAddressId = data.poAddressId
    this.delInfoId = data.materialDelInfoId
    // const poAddressId = this.deliveryInfoDatasource.length > 0 ? this.deliveryInfoDatasource[0].poAddressId : 0
    if (this.poAddressId == null) {
      this.addressType = 'DeliveryAddType'
      this.headerType = 'Manage Delivery Address';
      this.poService.getAllVendors().subscribe(res => {
        if (res.status === true) {
          this.allVendors = res.data
          this.showAddressModal = true
        }
      })
    }
    else {
      this.headerType = 'Manage Delivery Address';
      this.materialReceiptService.getMaterialAddress(this.poAddressId).subscribe(res => {
        let data = res.data;
        this.poService.getAllVendors().subscribe(response => {
          if (response.status === true) {
            this.allVendors = response.data
          }
        })

        this.showAddressModal = true
        this.selectDeliveryPort = `${data.locationName}, ${data.countryName}`;
        this.selectedAddressVendor = data.vendorInfo || 'Unknown Vendor';
        this.selectedAddress = ''
        const getData = {
          vendorId: data.vendorId,
          location: this.selectDeliveryPort,
        }
        this.poService.MaterialRecieptDelAddress(getData).subscribe({
          next: (addResponse) => {
            if (addResponse.status === true) {
              this.allAddress = addResponse.data
              this.selectedAddressOption = 'default'
              this.selectAddress = false
            } else {
              this.selectedAddressOption = 'new'
              this.deliveryAddForm.patchValue({
                vendorId: data.vendorId,
                locationName: this.locationName,
                countryName: this.CountryName
              })
              this.selectAddress = true
            }
          }
        })
        this.selectedAddress = data;
        this.vendorEmail = data.vendorEmail;
        this.vendorMobile = data.vendorMobile;
        this.vendorAddress = data.vendorAddress;

      })
    }
  }

  onVendorChange(selectedVendor: any): void {

    if (this.selectDeliveryPort) {
      if (selectedVendor) {
        const data = {
          vendorId: selectedVendor.vendorId,
          location: this.selectDeliveryPort,
        }
        this.allAddress = []
        this.selectedAddress = ''
        this.poService.MaterialRecieptDelAddress(data).subscribe(res => {

          if (res.status === true) {
            this.allAddress = res.data
            this.selectedAddressOption = 'default'
            this.selectAddress = false
          } else {
            this.selectedAddressOption = 'new'
            this.deliveryAddForm.patchValue({
              vendorId: selectedVendor.vendorId,
              locationName: this.locationName,
              countryName: this.CountryName
            })
            this.selectAddress = true
          }
        })
      }
    } else {
      this.swal.info("Please select location....");
    }
  }

  onAddressPortSelect(selectedItem: any) {

    this.locationName = selectedItem.value.locationName;
    this.CountryName = selectedItem.value.countryMaster?.countryName;
    this.selectDeliveryPort = this.locationName + ' , ' + this.CountryName;
    this.selectedAddress = '';
    this.allAddress = []
    this.selectedAddressVendor = '';
    this.vendorEmail = "";
    this.vendorMobile = "";
    this.newVendorEmail = "";
    this.newVendorMobile = "";
    this.vendorAddress = "";
    this.newAddress = "";
  }

  searchDelPort($event: any) {

    this.typemasterService.loadautodata($event.query).subscribe(
      (response) => {
        this.selectedDelPort = response;
      });
  }

  resetFields() {

    this.newAddress = '';
    this.newVendorEmail = '';
    this.newVendorMobile = '';
    this.vendorEmail = '';
    this.vendorMobile = '';
    this.vendorAddress = '';
    this.selectedAddress = '';
    this.allAddress = [];
    this.allVendors = [];
    this.selectedAddressVendor = '';
    this.selectDeliveryPort = '';
    this.deliveryAddForm.reset();
  }

  submitAdd() {
    if (this.selectedAddressOption === 'new') {
      this.deliveryAddForm.patchValue({
        poAddressId: 0,
        vendorEmail: this.newVendorEmail,
        vendorMobile: this.newVendorMobile,
        vendorAddress: this.newAddress,
        materialRecId: this.MaterialReceiptId,
        vesselId: this.MaterialReceipt.vesselId,
        poId: this.poId,
        countryName: this.selectDeliveryPort.split(',')[1],
        locationName: this.selectDeliveryPort.split(',')[0],
        vendorId: this.selectedAddressVendor.vendorId,

      })
    } else {
      this.deliveryAddForm.patchValue({
        poAddressId: this.poAddressId != null ? this.poAddressId : 0,
        vendorEmail: this.vendorEmail,
        vendorMobile: this.vendorMobile,
        vendorAddress: this.vendorAddress,
        materialRecId: this.MaterialReceiptId,
        vesselId: this.MaterialReceipt.vesselId,
        poId: this.MaterialReceipt.poMasterId,
        countryName: this.selectDeliveryPort.split(',')[1],
        locationName: this.selectDeliveryPort.split(',')[0],
      })
    }

    if (this.deliveryAddForm.valid && this.deliveryAddForm.value != null) {

      this.ngxUiLoaderService.start();
      const fmdata = new FormData();
      fmdata.append('data', JSON.stringify(this.deliveryAddForm.value));
      fmdata.append('delInfoId', this.delInfoId.toString());

      this.materialReceiptService.AddAddressDeliveryInfo(fmdata).subscribe(res => {

        if (res.message = "data added") {
          this.swal.success("Data Successfully Save");
          this.ngxUiLoaderService.stop();
          this.loadDeliveryInfo(this.MaterialReceiptId);
          this.resetFields()
          this.showAddressModal = false;
        }
        if (res.message = "data Update") {
          this.swal.success("Data Successfully Update");
          this.ngxUiLoaderService.stop();
          this.loadDeliveryInfo(this.MaterialReceiptId);
          this.resetFields()
          this.showAddressModal = false;
        }

        else {
          (error) => {
        //  this.loader.stop();
        }
        }
      });
      this.ngxUiLoaderService.stop();
    }
  }

  Multiloction(length) {
    this.ArrayStoreLoction = Array.from({ length }, () => ({
      quantityReceived: null,
      positionId: null,
    }));
    this.displayMultiLoc = true;
  }



  //#region AttachmentItem 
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

  openAttachmentItem(id, pageName, tableName) {
    this.GetItemId = id;
    if (this.GetItemId !== 0 || this.GetItemId !== undefined) {

      this.atfm.pageName.setValue(pageName)
      this.atfm.tablePkeyId.setValue(id)
      this.atfm.tableName.setValue(tableName)

      this.loadRFQItemAttachment(0, id, pageName, tableName);
      $("#openAttachmentMaterialItem").modal('show');
    }
  }

  CloseAttachmentItem() {
    this.myItemFiles = [];
    this.listItemOfFiles = [];
    this.atfm.attachmentTypeId.setValue('');
    this.atfm.description.setValue('');
    this.atfm.attachment.setValue('');
    this.atfm.pageName.setValue('')
    this.atfm.tablePkeyId.setValue('')
    this.atfm.tableName.setValue('')
    $("#openAttachmentMaterialItem").modal('hide');
  }

  FilterloadAttachment(status: number) {

    const pageName = this.atfm.pageName.value
    const id = this.atfm.tablePkeyId.value
    const tableName = this.atfm.tableName.value
    this.loadRFQItemAttachment(status, id, pageName, tableName)
  }

  loadRFQItemAttachment(status: number, id: number, pageName: string, tableName: string) {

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
    this.atfm.vesselId.setValue(this.MaterialReceipt.vesselId);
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
  getUserName(userId) {
    if (userId != null && userId != undefined) {

      var UserName = this.userData?.filter(x => x.userId == userId);
      return UserName[0]?.firstName + ' ' + UserName[0]?.lastName;
    }
    else
      return '';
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
          this.reqService.archiveAttachments(numSelected).subscribe((res: any) => {

            if (res.status === true) {

              this.swal.success(message);
              this.loadRFQItemAttachment(this.flag, res.tablePkId, res.pageName, res.tableName);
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

    // this.atfm.tableName.setValue('tblMaterialItems');
    // this.atfm.pageName.setValue('Purchase Material Item');
    this.atfm.tablePkeyId.setValue(this.GetItemId);

    let formValues = form.value;

    this.ngxUiLoaderService.start();
    const fmdata = new FormData();
    fmdata.append('data', JSON.stringify(formValues));

    if (this.fileItemToUpload != null) {

      this.myItemFiles.forEach((f) => fmdata.append('attachment', f));
    }

    this.purchaseService.addattachment(fmdata)
      .subscribe(res => {

        if (res.message == "data added") {
          this.swal.success('Added successfully.');
          this.ngxUiLoaderService.stop();
          this.CloseAttachmentForm();
          (document.getElementById('collapse10') as HTMLElement).classList.remove("show");
          this.loadRFQItemAttachment(0, res.id, res.pageName, res.tableName);
          this.myItemFiles.length === 0;
          this.fileInput.nativeElement.value = null;
        }
        else if (res.message == "updated") {

          this.swal.success('Data has been updated successfully.');
          this.ngxUiLoaderService.stop();
          this.CloseAttachmentForm();
          (document.getElementById('collapse10') as HTMLElement).classList.remove("show");
          this.loadRFQItemAttachment(0, res.id, res.pageName, res.tableName);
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
      this.ngxUiLoaderService.stop();
  }

  POFileItemSelect(event) {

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

  clearItemAttachmentfrm() {
    this.myItemFiles = [];
    this.listItemOfFiles = [];
    this.attachmentfrm.controls.attachmentTypeId.setValue('');
    this.attachmentfrm.controls.description.setValue('');
    (document.getElementById('collapse10') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse10') as HTMLElement).classList.remove("show");
  }

  CloseAttachmentForm() {

    this.myItemFiles = [];
    this.listItemOfFiles = [];

    this.atfm.attachmentTypeId.setValue('');
    this.atfm.description.setValue('');
    this.atfm.attachment.setValue('');
    (document.getElementById('collapse10') as HTMLElement).classList.remove("show");
  }

  removeItemSelectedFile(index) {
    // Delete the item from fileNames list
    this.listItemOfFiles.splice(index, 1);
    // delete file from FileList
    this.fileItemList.splice(index, 1);
  }

  UpdateItemAttach(id) {

    this.purchaseService.GetattachmentById(id)
      .subscribe((response) => {
        $("#collapse10").collapse('show')
        // if (response.status) {
        //   this.attachmentfrm.patchValue(response.data);
        //   this.fileItemUrl = response.data.filePath;
        //   this.pkey = response.data.purchaseAttachmentId;
        // }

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

      },
        (error) => {

        });
  }

  // showRFQItemAttachment(filePath) {
  //   let parts: string[] = filePath.split('\\');
  //   let filename: string | undefined = parts.pop();

  //   if (filePath.indexOf(".") !== -1) {

  //     this.reqService.DownloadReqAttach(filename)
  //       .subscribe((response) => {
  //         var bolb = new Blob([response], { type: response.type });
  //         var a = document.createElement("a");
  //         a.href = URL.createObjectURL(bolb);
  //         a.download = filename || 'defaultFilename.txt';;
  //         a.click();

  //       })
  //   }
  //   else {
  //     this.swal.info('No attachment found');
  //   }
  //   $('.tooltip').remove();
  // }

showRFQItemAttachment(filePath: string) {
  const baseUrl = environment.url.endsWith('/') ? environment.url : environment.url + '/';
  this.dialog.open(DocViewerComponent, {
    width: '80%',
    contentStyle: { 'max-height': '90vh', overflow: 'auto', padding: '0' },
    styleClass: 'custom-dialog-container',  // ✅ this replaces panelClass
    data: { filepath: baseUrl+filePath, filename: null },
    closable: true,
    showHeader: false 
  });
}


  //#endregion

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
  showDelInfoDialog(type) {
    this.delInfoId = 0
    if (type === 'Dispatch') {
      this.delInfoHeader = 'Add Dispatch Info'
    } else {
      this.delInfoHeader = this.defaultOrderType.toLowerCase() == 'service' ? 'Add Service Info' : 'Add Delivery Info'
    }
    this.btn = 'Save'
    this.DeliveryInfoDialog = true
  }
  addDeliveryInfo(type: string = '') {
    this.showDelInfoDialog(type)
  }
  getItemData(event: Event): void {
    const selectedValue = (event.target as HTMLSelectElement).value;
    this.poItemDatasource = []
    if (selectedValue === 'Vessel') {
      if (this.defaultOrderType.toLowerCase() != "service") {

        this.materialReceiptService.GetPOItemsData(this.MaterialReceiptId, 0).subscribe({
          next: (res) => {
            if (res.status === true) {
              this.poItemDatasource = res.data
              console.log(res.data)
            }
          }
        })

      } else {

        this.materialReceiptService.GetPOServiceJobData(this.MaterialReceiptId, 0).subscribe({
          next: (res) => {
            if (res.status === true) {
              this.poItemDatasource = res.data
              console.log(res.data)
            }
          }
        })
      }
    }
  }
  saveDelInfo() {
    
    if (this.defaultOrderType.toLowerCase() == 'service') {
      this.deliveryInfoForm.value.packagingReceiving = 0
    }

    if (this.deliveryInfoForm.value != null && this.deliveryInfoForm.valid) {
      this.deliveryInfoForm.value.materialRecId = this.MaterialReceiptId
      this.deliveryInfoForm.value.poId = this.poId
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
      this.materialReceiptService.AddDeliveryInfo(fmdata).subscribe({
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
  clearDelFormData() {
    this.deliveryInfoForm.reset();
    this.deliveryInfoForm.controls.materialDelInfoId.setValue(0);
    this.deliveryInfoForm.controls.deliveryAt.setValue('');
    this.deliveryInfoForm.controls.packagingStatus.setValue('');
    this.deliveryInfoForm.controls.dispatchPoId.setValue('');
    this.poItemDatasource = []
  }
  updateDelInfo(data) {
    this.delInfoId = data.materialDelInfoId;
    if (['Spare', 'Store'].includes(this.defaultOrderType) && this.vendorDatainObjForm?.termsOfDelivery === 'Ex Works' && data.dispatchPoId) {
      this.delInfoHeader = 'Update Dispatch Info'
    } else {
      this.delInfoHeader = 'Update Delivery Info'
    }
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
      dispatchPoId: data.dispatchPoId,
      remarks: data.remarks,
      poId: data.poId,
      vesselId: data.vesselId,
    })
    this.DeliveryInfoDialog = true
    this.poItemDatasource = []
    if (data.deliveryAt === 'Vessel') {
      this.materialReceiptService.GetPOItemsData(this.MaterialReceiptId, data.materialDelInfoId).subscribe({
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
    }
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
          this.materialReceiptService.deleteDelInfo(this.selectedDeliveryInfo).subscribe({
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

  // showLockButton(): boolean {
  //   if (this.MaterialReceiptItems.length > 0) {
  //     if (this.isAllQtyFill && this.remainingQty[0]?.remainingQty == 0) {
  //       return true;
  //     }
  //   }
  //   return false;
  // }
  addSpareReconcilation() {
    if (this.MaterialReceiptId) {
      this.materialReceiptService.AddSpareMeterialItems(this.MaterialReceiptId).subscribe({
        next: (res) => {
          if (res.status === true) {
            this.swal.success('Material receipt closed successfully.')
          } else {
            this.swal.error('An error occurred while processing material receipt closing.')
          }
          this.getPO(this.MaterialReceiptId)
        }
      })
    }
  }

  reverseReconcilation() {
    if (this.MaterialReceiptId) {
      this.materialReceiptService.ReverseReconsilationItems(this.MaterialReceiptId).subscribe({
        next: (res) => {
          if (res.status === true) {
            this.swal.success('Material receipt reverse successfully.')
          } else {
            this.swal.error('An error occurred while processing material receipt reversing.')
          }
          this.getPO(this.MaterialReceiptId)
        }
      })
    }
  }

  openDispatchPO() {
    this.dispatchDispatchPO = true
  }


  loadDispatchPOInfo(id) {
    this.materialReceiptService.getDispatchPoList(id).subscribe({
      next: (res) => {
        if (res.status === true) {
          this.dispatchPOList = res.data
          console.log(this.dispatchPOList)
          // this.showDispatchPo = true
        }
      }
    })
  }

  // showDelInfoDialog(){
  //   let tableName = 'MaterialItemlist';
  //   let HeaderName = this.HeaderName;
  //   this.purchaseService.MaterialItemModifyColumn(this.userId, tableName, HeaderName)
  //     .subscribe(response => {
  //       this.modifiycolumnList = response.data;
  //       this.displayDialog = true
  //     });
  // }
  // loadDelInfoModifyColumn() {
  //   let tableName = 'MaterialDelInfo';
  //   let HeaderName = this.HeaderName;
  //   this.purchaseService.MaterialItemModifyColumn(this.userId, tableName, HeaderName)
  //     .subscribe(response => {
  //       this.modifiycolumnList = response.data;
  //     });

  // }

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

}
