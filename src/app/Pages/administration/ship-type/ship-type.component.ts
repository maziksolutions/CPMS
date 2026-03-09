import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RightsModel } from '../../Models/page-rights';
import { Router } from '@angular/router';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { DialogService } from 'primeng/dynamicdialog';
import { administrationNavEnum, moduleEnum } from '../../Shared/rights-enum';
import { ImportDataComponent } from '../../common/import-data/import-data.component';
declare let Swal,$: any;
@Component({
  selector: 'app-ship-type',
  templateUrl: './ship-type.component.html',
  styleUrls: ['./ship-type.component.css'],
  providers: [DialogService]
})
export class ShipTypeComponent implements OnInit{
  shipTypeForm: FormGroup; flag; pkey: number = 0;
  dataSource:any[];page: number = 1;selectedIndex: number;
  rights:RightsModel; searchForm: FormGroup;
  selection:any[]; PageTotal: number;
  pageNumber: number = 0;
  rows: number = 20;
  constructor(private fb: FormBuilder,
    private exportExcelService: ExportExcelService, 
    private userManagementService: UserManagementService,public dialog: DialogService,private router:Router,private swal: SwalToastService,private vesselManagementService:VesselManagementService) { }
    ngOnDestroy() {
      $('#vesselRegister').removeClass('active');
    }
    ngOnInit(): void {
      $('#vesselRegister').addClass('active');
      this.selectedIndex=0;
      this.shipTypeForm = this.fb.group({
        shipId: [0],
        type: ['', [Validators.required]],
        shipCategory: ['', [Validators.required]]
      });
      this.searchForm = this.fb.group({
        pageNumber: [''],
        pageSize: [this.rows],
        status: ['0'],
        keyword: [''],
        excel: ['']
      });
      this.loadRights();
  this.loadData(0);
    }
    get fm() { return this.shipTypeForm.controls };
    get sfm() { return this.searchForm.controls };

    loadRights(){
      this.userManagementService.checkAccessRight(moduleEnum.ADMINISTRATION,administrationNavEnum.shipType).subscribe((response)=>{
  if(response.status){
  this.rights=response.data;
  }else{
    this.rights=new RightsModel(); 
    this.rights.addRight=this.rights.ammendRight=this.rights.deleteRight=this.rights.importRight=this.rights.viewRight=false;
  }
  if(!this.rights.viewRight){
    alert('you have no view right')
    this.router.navigate(['welcome']);
  }
      },(error)=>{
  console.log(error);
      })
    }
  
    loadData(status: number) {
      this.sfm.pageNumber.setValue(this.pageNumber);
      this.sfm.pageSize.setValue(this.rows);
      this.sfm.excel.setValue('False');
      this.vesselManagementService.getShipTypess(this.searchForm.value)
        .subscribe(response => {
          this.flag = status;
          this.dataSource = response.data;
          this.PageTotal = response.total;
        });
    }
  
    onSubmit(form: any) {
      this.vesselManagementService.addShipType(form.value)
        .subscribe(data => {
          if (data.message == "data added") {
            this.swal.success('Added successfully.');
            this.clear();
            this.loadData(0);
          }
  
          else if (data.message == "updated") {
            this.swal.success('Data has been updated successfully.');
            this.clear();
            this.loadData(0);
          }
          else if (data.message == "duplicate") {
            this.swal.info('Data already exist. Please enter new data');
            this.loadData(0);
          }
          else if (data.message == "not found") {
            this.swal.info('Data exist not exist');
            this.loadData(0);
          }
          else {
  
          }
          
        });
    }

    Updatedata(id) {
      this.selectedIndex=id;
      (document.getElementById('collapse1') as HTMLElement).classList.remove("collapse");
      (document.getElementById('collapse1') as HTMLElement).classList.add("show");
      this.vesselManagementService.getShipTypeById(id)
        .subscribe((response) => {
          if (response.status) {
            $("html, body").animate({ scrollTop: 0  }, "fast");
            this.shipTypeForm.patchValue(response.data);
            this.pkey = response.data.shipId;
  
          }
        },
          (error) => {
  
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
            this.vesselManagementService.archiveShipType(numSelected).subscribe(result => {
              this.selection=[];
              this.swal.success(message);
              this.loadData(this.flag);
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
            this.vesselManagementService.UnArchiveShipType(numSelected).subscribe(result => {
              this.selection=[];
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
      this.page = 1; this.rows = 0;
      this.loadData(this.flag);
    }
    clearSearchInput(){
      this.sfm.keyword.setValue('');
      this.applyFilter()
   }

   clear() {
    this.shipTypeForm.reset();
    this.shipTypeForm.controls.shipId.setValue(0);
    this.shipTypeForm.controls.shipCategory.setValue('');
    (document.getElementById('abc') as HTMLElement).focus();
  }
  generateExcel() {
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('True');
    this.vesselManagementService.getShipTypess(this.searchForm.value)
    .subscribe((response) => {
      if (response.data.length == 0)
      this.swal.info('No data to Export');
    else
    this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

    });
  }
  exportAsXLSX(data: any[]): void {
    data.forEach((item) => {
      delete item.shipId,
        delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
    })
    this.exportExcelService.exportAsExcelFile(data, 'Ship Type', 'Ship Type');
  }
  exportLoadSheet() {
    var data;
    const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
    if (numSelected.length > 0) {
      data = numSelected;
      data=data.map(item=>({
        type:item.type,shipCategory:item.shipCategory   
       })); 
    }
    else
      data = [{ type: '',shipCategory:'' }];
    this.exportExcelService.LoadSheet(data, 'ShipTypeLoadSheet', 'Ship Type Load Sheet',2);
  }

  close() {
    this.shipTypeForm.reset();
    this.shipTypeForm.controls.shipId.setValue(0);
    this.shipTypeForm.controls.shipCategory.setValue('');
    (document.getElementById('collapse1') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
  }

  openModal() {   
    const dialogRef = this.dialog.open(ImportDataComponent, {
      width: '500px',
      header: "Import Ship Type",data:{modalTitle:"",tablename:"tblShipType",columncheck:"Type1",columname:"type"},
    });
    dialogRef.onClose.subscribe(result => {
      if (result === 'success') {
        this.loadData(this.flag);
      }
    });
  }
  onPageChange(event: any) {
    if (event == undefined) {

    }
    else {
    this.rows =  event.rows;
    this.pageNumber =  event.page;
    this.loadData(this.flag);
    }
}
}
