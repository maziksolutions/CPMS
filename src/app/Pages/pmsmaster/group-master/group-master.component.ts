import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RightsModel } from '../../Models/page-rights';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { Router } from '@angular/router';
import { PmsgroupService } from 'src/app/services/pmsgroup.service';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { Keys } from '../../Shared/localKeys';
import { moduleEnum, pmsMasterNavEnum } from '../../Shared/rights-enum';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { DialogService } from 'primeng/dynamicdialog';
import { ImportDataComponent } from '../../common/import-data/import-data.component';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { PaginatorState } from 'primeng/paginator';
import { CentralAuditLogService } from 'src/app/services/central-audit-log.service';
import { CommonHistoryPopupComponentComponent } from '../../common/common-history-popup-component/common-history-popup-component.component';
declare let $,Swal: any;
@Component({
  selector: 'app-group-master',
  templateUrl: './group-master.component.html',
  styleUrls: ['./group-master.component.css'],
  providers: [DialogService]
})
export class GroupMasterComponent implements OnInit{
  vessels: any;selectedIndex: number; specificVessel:any; isChecked : boolean;
  storeItemsfrm: FormGroup;selectedInventoryType:any;
  pmsgroupfrm: FormGroup; flag; modalTitle: string; tablename: string;
  Inventorytypelist: any; PMSGlist: any; pkey: number = 0; selected: boolean = false;
  searchForm: FormGroup; mainPageTotal: number; storePageTotal: number=0; storeItemPageTotal: number=0;
  parentpmsgroupid: number = 0;page: number = 1;
  dataSource: any[];storeItemsdataSource: any[];storeLinkedDataSource: any[];
  selection: any[];rights: RightsModel;selectedGroup: any[];
  GroupName: string = ""; GroupCode: string = ""; ParentGroup: string = ""; InventoryType: string = ""; Consumables: string = ""; AccountCode: string = "";
  selectionStoreItems: any[];selectionLinkedStore: any[];pmsgroupid: any;
  parentGroupName: any[];
  ShipId: any;pageNumber: number = 0;storePageNumber: number = 0;
  storeRows: number = 20;
  rows: number = 200;
  first: number = 0;
  constructor(private fb: FormBuilder,public dialog: DialogService, private vesselManagementService: VesselManagementService, private unitservice: UnitmasterService,
    private router: Router, private pmsgroupService: PmsgroupService, private shipmasterService: ShipmasterService, private exportExcelService: ExportExcelService, private swal: SwalToastService, private userManagementService: UserManagementService,private ngxUiLoaderService: NgxUiLoaderService,
    private centralAuditLogService: CentralAuditLogService
) { }


    ngOnInit(): void {
      const userSession = localStorage.getItem(Keys.token);
      if (userSession == null || userSession == '' || userSession == undefined)
      {
       this.swal.infoPopUp("Your session has expired. please log in again to continue")
        this.router.navigateByUrl('/login');
      }
      this.selectedIndex=0;
      this.searchForm = this.fb.group({
        pageNumber: [''],
        pageSize: [this.rows],
        status: ['0'],
        keyword: [''],
        excel: [''],
        shipId: ['']
      });
      this.pmsgroupfrm = this.fb.group({
        pmsGroupId: [0],
        groupName: ['', [Validators.required]],
        groupCode: ['', [Validators.required]],
        parentGroupId: [''],
        inventoryTypeId: [''],
        consumables: [''],
        accountCode: [''],
        vesselSpecific: [''],
        vesselId: [''],
        parentGroupName: [''],
      });
      this.storeItemsfrm = this.fb.group({
        storeId: [0],
        vesselId: [''],
        groupId: [''],
        groupIds: [''],
        type:['']
      });
      this.loaddata(0);
      this.loadRights();
       
      this.FillPMSGroups();
      this.fillInventorytype();
      this.loadVessels();
      //this.loaddataForStoreItems();
      // this.selectInventory = 0; this.selectedgroup = 0; this.selectstores = 0;
      this.pmsgroupfrm.controls.vesselId.setValue("");
    }
    get sfm() { return this.searchForm.controls };
    get fm() { return this.pmsgroupfrm.controls };
    get sifm() { return this.storeItemsfrm.controls };

    clear() {
      this.pmsgroupfrm.reset();
      this.pmsgroupfrm.controls.pmsGroupId.setValue(0);
      this.pmsgroupfrm.controls.parentGroupId.setValue('');
      this.pmsgroupfrm.controls.inventoryTypeId.setValue('');
      (document.getElementById('abc') as HTMLElement).focus();
    }
  
    loadRights() {
      this.userManagementService.checkAccessRight(moduleEnum.PMS,pmsMasterNavEnum.groupMaster).subscribe((response) => {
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
    
    loadVessels() {
      this.vesselManagementService.getVessels(0)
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
    fillInventorytype() {
      this.unitservice.getinventorydata(0)
        .subscribe((response) => {
          if (response.status) {
            this.Inventorytypelist = response.data;
          } else {
            this.Inventorytypelist = [];
          }
        },
          (error) => {
            console.log(error);
          })
    }
    FillPMSGroups() {
      this.pmsgroupService.GetPMSGroupdata(0)
        .subscribe((response) => {
          if (response.status) {
            this.PMSGlist = response.data.filter(x => x.pmsGroupId != this.parentpmsgroupid);
          } else {
            this.PMSGlist = [];
          }
        },
          (error) => {
            console.log(error);
          })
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
            this.pmsgroupService.archivePMGGroup(numSelected).subscribe(result => {
              this.selection=[];
              this.swal.success(message);
              this.loaddata(this.flag);
            })
          }
        })
      } else {
        this.swal.info('Select at least one row');
      }
    }
  
    UnArchiveData(){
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
            this.pmsgroupService.UnArchivePMGGroup(numSelected).subscribe(result => {
              this.selection=[];
              this.swal.success(message);
              this.loaddata(this.flag);
            })
  
          }
        })
  
      } else {
        this.swal.info('Select at least one row')
      }
  
  
    }
    loaddataForStoreItems(shipId) {
  
      this.ShipId = shipId;
      this.sfm.pageNumber.setValue(this.storePageNumber);
      this.sfm.pageSize.setValue(this.storeRows);
      this.sfm.shipId.setValue(shipId);
      this.pmsgroupService.GetGroupdataforStoreItems(this.searchForm.value)
        .subscribe(response => {
          this.storeItemsdataSource = response.data;
          this.storeItemPageTotal = response.total;
        })
       
      this.pmsgroupService.GetStoreLinkedGroups(this.searchForm.value)
        .subscribe(response => {
          this.storeLinkedDataSource = response.data;
          this.storePageTotal = response.total;
        })
  
    }
    applyFilter() {
      //this.page = 1; 
      this.pageNumber = 0;
      this.first = 0;
      this.loaddataForStoreItems(this.ShipId);
      // this.onPageChange(event);
    }

    loaddata(status: number) {
      this.selection=[];
      this.sfm.pageNumber.setValue(this.pageNumber);
      this.sfm.pageSize.setValue(this.rows);
      this.sfm.excel.setValue('False');
      this.pmsgroupService.GetPMSGrouplist(this.searchForm.value)
        .subscribe(response => {
          this.flag = status;
          this.dataSource = response.data;
          this.mainPageTotal = response.total;        
          this.clear();
          if (response.total == 0) {
          this.first = -1;
        }
          (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
        });
    }
    filteredData() {
    //  this.page = 1; 
      this.pageNumber = 0;
      this.first = 0;
      this.loaddata(this.flag);
      // this.pageChanged(this.pageEvent);
    }
    
    clearSearchInput() {
      this.sfm.keyword.setValue('');
      this.filteredData()
    }
    onSubmit(form: any) {
      this.ngxUiLoaderService.start();
      const fmdata = new FormData();
      fmdata.append('data', JSON.stringify(form.value));
      this.pmsgroupService.addPMS(form.value)
        .subscribe(data => {
          if (data.message == "data added") {
            this.swal.success('Added successfully.');
            this.ngxUiLoaderService.stop();
            this.loaddata(0); this.close();
          }
          else if (data.message == "updated") {
            this.swal.success('Data has been updated successfully.');
            this.ngxUiLoaderService.stop();
            this.loaddata(0); this.close();
          }
          else if (data.message == "duplicate") {
            this.swal.info('Data already exist. Please enter new data');
            this.ngxUiLoaderService.stop();
            this.loaddata(0);
          }
          else if (data.message == "not found") {
            this.swal.info('Data exist not exist');
            this.ngxUiLoaderService.stop();
            this.loaddata(0);
          }
          else {
                (error) => {
          this.ngxUiLoaderService.stop();
        }
          }
        });
    }
    resetform() {
      this.pmsgroupfrm.reset();
      this.fm.unitMasterId.setValue(0);
    }
    Updatedata(id) {
      this.selectedIndex=id;
      this.parentpmsgroupid = id;
         (document.getElementById('collapse1') as HTMLElement).classList.remove("collapse");
         (document.getElementById('collapse1') as HTMLElement).classList.add("show");
         this.pmsgroupService.getPMSbyid(id)
           .subscribe((response) => {
             if (response.status) {
              $("html, body").animate({ scrollTop: 0  }, "fast");
               this.pmsgroupfrm.patchValue(response.data);

               
              //  if (response.data.parentGroupId <= 0)
              //    this.pmsgroupfrm.controls.parentGroupId.setValue(this.parentpmsgroupid);
               
              this.pkey = response.data.pmsGroupId;
               this.pmsgroupfrm.controls.parentGroupName.setValue(response.data.pmsGroups?.groupName);
               
             }
           },
             (error) => {
     
             });
       }
     
       close() {
         this.pmsgroupfrm.reset();
         this.pmsgroupfrm.controls.pmsGroupId.setValue(0);
         this.pmsgroupfrm.controls.parentGroupId.setValue('');
         this.pmsgroupfrm.controls.inventoryTypeId.setValue('');
         this.pmsgroupfrm.controls.consumables.setValue('');
         (document.getElementById('collapse1') as HTMLElement).classList.add("collapse");
         (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
       }
     
       filterdataoncolumnbased() {
         this.sfm.pageNumber.setValue(this.pageNumber);
         this.sfm.pageSize.setValue(this.rows);
         this.sfm.GroupName.setValue(this.GroupName)
         this.sfm.GroupCode.setValue(this.GroupCode);
         this.sfm.ParentGroup.setValue(this.ParentGroup);
         this.sfm.InventoryType.setValue(this.InventoryType)
         this.sfm.Consumables.setValue(this.Consumables);
         this.sfm.AccountCode.setValue(this.AccountCode);
         this.pmsgroupService.GetPMSGrouplist(this.searchForm.value)
           .subscribe(response => {
             this.dataSource = response.data;
             this.mainPageTotal = response.total;
           });
       }
       //#region "Export data to excel"
  generateExcel() {    
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('True');
    this.pmsgroupService.GetPMSGrouplist(this.searchForm.value)
    .subscribe((response) => {
      if (response.data.length == 0)
      this.swal.info('No data to Export');
    else
    this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

    });
  }
  searchGroups($event: any) {

if(this.pkey>0){
  this.pmsgroupService.loadParentGroupsautodata($event.query,this.pkey).subscribe(
    (response) => {
      this.selectedGroup = response;
    }
  );
}
   else{
    this.pmsgroupService.loadGroupsautodata($event.query).subscribe(
      (response) => {
        this.selectedGroup = response;
      }
    );
   }
  }
  
  getEngPosts(event) {
    this.fm.parentGroupId.setValue(event.pmsGroupId);
    this.pmsgroupfrm.controls.parentGroupId.setValue(event.pmsGroupId);
    this.pmsgroupfrm.controls.parentGroupName.setValue(event.groupName);
    
  }
  exportAsXLSX(data: any[]): void {
    data.forEach((item) => {
      if (item.inventoryTypeId)
      {item.inventoryType = item.inventoryTypeMaster.inventoryType;}
      if(item.parentGroupId>0)
      {
        item.parentGroup = item.pmsGroups?.groupName;
      }
      else
      {
        item.parentGroup = '';
      }
      delete item.pmsGroupId, delete item.inventoryTypeId, delete item.parentGroupId, 
        delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy,
        delete item.inventoryTypeMaster, delete item.pmsGroups
    })
    this.exportExcelService.exportAsExcelFile(data, 'Group Master', 'Group Master');
  }



  //#regio Pagination 22.07.2025

  onChangePage(event: PaginatorState) {
    this.first = event.first ?? 0;
  }
  

  loadDataGroupMasterToStatus(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.loaddata(value); 
  }


  //#endregion

  exportLoadSheet() {
    var data;
    const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
    if (numSelected.length > 0) {
      data = numSelected;
      data.forEach((item) => {
        delete item.engineTypeId,
          delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
      })
    }
    else
      data = [{ groupCode: '', groupName: '', parentGroup: '', inventoryType: '', accountCode: '', }];
    this.exportExcelService.LoadSheet(data, 'PMSGroupLoadSheet', 'PMS Group Load Sheet', 3);
  }

  openModal() {
    const dialogRef = this.dialog.open(ImportDataComponent, {
      width: '500px',
      header: 'Import Group Master',
      data: { modalTitle: "Import Group Master", tablename: "tblPMSGroup", columname: "GroupName", columname1: "GroupCode" },
    });
    dialogRef.onClose.subscribe(result => {
      if (result === 'success') {
        this.loaddata(this.flag);
      }
    });
  }
  closeModal() {
    this.sifm.vesselId.setValue('');
    this.storeItemsdataSource = [];
    this.storeLinkedDataSource = [];
    $("#addStoreitemsModal").modal('hide');
    this.selectionStoreItems=[];
    this.selectionLinkedStore=[];
  }

  submitStoreitems(VesselId,type) {
   
    if (VesselId == null || VesselId == '') {
      this.swal.info('Please select vessel');
      return;
    }
    if(type=='All')
    {
      this.ngxUiLoaderService.start();
      const formData = new FormData();
      this.storeItemsfrm.controls.vesselId.setValue(VesselId);
      this.storeItemsfrm.controls.groupIds.setValue('');
      this.storeItemsfrm.controls.type.setValue('All');
      formData.append('data', JSON.stringify(this.storeItemsfrm.value));
      this.shipmasterService.AddStoreitems(formData)
      .subscribe(data => {
        if (data.message == "data added") {
          this.swal.success('Data has been updated successfully.');
          this.clearSelection();
          this.loaddataForStoreItems(VesselId);
        }
        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.clearSelection();
          this.loaddataForStoreItems(VesselId);
        }
        else if (data.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
        }
        else if (data.message == "not found") {
          this.swal.info('Data exist not exist');
        }
        else {

        }
        
    this.ngxUiLoaderService.stop();
      });
    }
   else
    {
    const formData = new FormData();
    const numSelected = this.storeItemsdataSource.filter((val) => this.selectionStoreItems?.includes(val));
    if(numSelected.length>0)
    {
      this.ngxUiLoaderService.start();

    this.storeItemsfrm.controls.vesselId.setValue(VesselId);
    this.storeItemsfrm.controls.groupIds.setValue(numSelected.map(x => x.pmsGroupId).join(','));
    this.storeItemsfrm.controls.type.setValue('Specific');
    formData.append('data', JSON.stringify(this.storeItemsfrm.value));
    this.shipmasterService.AddStoreitems(formData)
      .subscribe(data => {
        if (data.message == "data added") {
          this.swal.success('Data has been updated successfully.');
          this.clearSelection();
          this.loaddataForStoreItems(VesselId);
        }
        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.clearSelection();
          this.loaddataForStoreItems(VesselId);
        }
        else if (data.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
        }
        else if (data.message == "not found") {
          this.swal.info('Data exist not exist');
        }
        else {

        }
        this.ngxUiLoaderService.stop();
      });
    }
    else
    this.swal.info('Please select group to proceed further.');
      }
  }
  clearSelection() {
    this.storeItemsdataSource = [];
    this.storeLinkedDataSource = [];
    this.selectionStoreItems=[];
    this.selectionLinkedStore=[];
  }
  onPageChange(event: any) {
    if (event == undefined) {

    }
    else {
    this.rows =  event.rows;
    this.pageNumber =  event.page;
    this.loaddata(this.flag);
    }
}
onPageChangeStore(event: any) {
  if (event == undefined) {

  }
  else {
  this.storeRows =  event.rows;
  this.storePageNumber =  event.page;
  this.loaddataForStoreItems(this.ShipId);
  }
}
storePageTotalGroup(event: any){
  if (event == undefined) {

  }
  else {
  this.storeRows =  event.rows;
  this.storePageNumber =  event.page;
  this.loaddataForStoreItems(this.ShipId);
  }

}

  openHistoryPopup(row: any) {
    const tableName = 'tblPMSGroup'; 
    const pk = row.pmsGroupId.toString();
  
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
