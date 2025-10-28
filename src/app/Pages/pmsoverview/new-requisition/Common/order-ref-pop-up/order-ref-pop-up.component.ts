import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { DialogService, DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { OrderRefDirectPopUpComponent } from '../order-ref-direct-pop-up/order-ref-direct-pop-up.component';
import { CustomDialogConfig } from 'src/app/Pages/Models/response-model';
import { FooterComponent } from '../footer';
import { Footer } from 'primeng/api';
import { LoaderService } from 'src/app/services/Loader.service';


let dialogRef: DynamicDialogRef;
@Component({
  selector: 'app-order-ref-pop-up',
  templateUrl: './order-ref-pop-up.component.html',
  styleUrls: ['./order-ref-pop-up.component.css'],
  providers: [DialogService]
})
export class OrderRefPopUpComponent implements OnInit {
  orderType: string; componentType: string; orderTypeId: number; selectedCartItems: any; vesselId: any
  dataSourceTree: any; groupTableSourceTree: any; groupTableDataSource: any[]; storeItemDataSource: any[]
  spareItemDataSource: any[]; selectedComponentIds: any; selectedGrpId: any; selectedGroups: any
  selectedComIds: any; selectedAccountCode: any; itemData: any; savedIds: string = ''; templateId: any = '0';
  templateList: any[] = []; template: any;

  constructor(public ref: DynamicDialogRef, public config: DynamicDialogConfig, public dialog: DialogService,
    private loaderService: LoaderService
  ) { }

  ngOnInit(): void {
    debugger
    const data = this.config.data
    this.orderType = data.orderType
    this.orderTypeId = data.orderTypeId
    this.vesselId = data.vesselId
    this.selectedComIds = data.selectedComIds
    this.componentType = data.componentType
    this.spareItemDataSource = data.spareTableData
    this.dataSourceTree = data.dataSourceTree
    this.storeItemDataSource = data.storeTableData
    this.selectedCartItems = data.selectedCartItems
    this.selectedComponentIds = data.selectedComponentIds
    this.selectedGrpId = data.selectedGrpId
    this.selectedGroups = data.selectedGroups
    this.selectedAccountCode = data.selectedAccountCode
    this.itemData = data.selectedItems
    this.savedIds = data.savedIds
    this.templateList = data.templates
  }

  openModal(type: string) {
    if (type === 'Component') {
      dialogRef = this.dialog.open(OrderRefDirectPopUpComponent,
        {
          width: '800px',
          header: "Component Description",
          contentStyle: { "max-height": "800px", "overflow": "auto" },
          baseZIndex: 10000,
          styleClass: 'dynamicDialog',
          data: {
            modalTitle: "Order Reference", componentType: type, orderType: this.orderType, selectedComIds: this.selectedComIds,
            dataSourceTree: this.dataSourceTree, orderTypeId: this.orderTypeId, selectedComponentIds: this.selectedComponentIds,
            selectedItems: this.itemData, savedIds: this.savedIds, vesselId: this.vesselId
          },
        }
      );
    } else if (type === 'Group') {
      dialogRef = this.dialog.open(OrderRefDirectPopUpComponent, {
        width: '100vh',
        modal: true,
        header: "Group Description",
        contentStyle: { "max-height": "800px", "overflow": "auto" },
        styleClass: 'dynamicDialog',
        baseZIndex: 1,
        data: {
          modalTitle: "Order Reference", componentType: type, vesselId: this.vesselId, selectedGroups: this.selectedGroups,
          groupTableData: this.groupTableSourceTree, orderTypeId: this.orderTypeId, selectedGrpId: this.selectedGrpId,
          savedIds: this.savedIds
        }
      });
    } else if (type === 'Spare') {
      dialogRef = this.dialog.open(OrderRefDirectPopUpComponent, {
        width: '800px',
        header: "Cart Items",
        styleClass: 'SpareDialog',
        contentStyle: { "max-height": "800px", "overflow": "auto" },
        baseZIndex: 10000,
        data: {
          componentType: type, orderType: this.orderType, savedIds: this.savedIds,
          spareTableData: this.spareItemDataSource, orderTypeId: this.orderTypeId,
          selectedCartItems: this.selectedCartItems, selectedAccountCode: this.selectedAccountCode
        }
      });
    } else if (type === 'Store') {
      dialogRef = this.dialog.open(OrderRefDirectPopUpComponent, {
        width: '800px',
        header: "Cart Items",
        styleClass: 'StoreDialog',
        contentStyle: { "max-height": "800px", "overflow": "auto" },
        baseZIndex: 10000,
        data: {
          modalTitle: "Order Reference", componentType: type, savedIds: this.savedIds,
          storeTableData: this.storeItemDataSource, orderTypeId: this.orderTypeId,
          selectedCartItems: this.selectedCartItems, selectedAccountCode: this.selectedAccountCode
        }
      });
    }
    else if (type === 'Template') {
      dialogRef = this.dialog.open(OrderRefDirectPopUpComponent, {
        width: '800px',
        header: "Template Items",
        styleClass: 'StoreDialog',
        contentStyle: { "max-height": "800px", "overflow": "auto" },
        baseZIndex: 10000,
        data: {
          modalTitle: "Order Reference", componentType: type, savedIds: this.savedIds, orderType: this.orderType,
          templateId: this.templateId, orderTypeId: this.orderTypeId, template: this.template
        }
      });
    }
    dialogRef.onClose.subscribe(result => {
      if (result) {
        if (result.result === 'success') {
          this.ref.close({
            result: 'success',
            dataToSend: result.dataToSend
          })
        }
      } else {
        this.ref.close();
      }
    })
  }

  onTemplateChange(event: any) {
    this.templateId = event.target.value;
    this.template = this.templateList.find(i => i.templateId === parseInt(this.templateId))
    this.openModal('Template')
  }

  closeModal(): void {
    this.ref.close();
  }
}
