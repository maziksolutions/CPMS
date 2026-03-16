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
declare let Swal, $: any;
@Component({
  selector: 'app-engine-sub-type',
  templateUrl: './engine-sub-type.component.html',
  styleUrls: ['./engine-sub-type.component.css'],
  providers: [DialogService]
})
export class EngineSubTypeComponent implements OnInit{
  status: number = 0;
  engineTypes:any;selectedIndex: number;
  engineSubTypeForm: FormGroup; flag; pkey: number = 0;
  dataSource:any[];
  rights:RightsModel;page: number = 1;
  PageTotal: any;searchForm: FormGroup;
  selection:any[];pageNumber: number = 0;
  rows: number = 20;
  constructor(private fb: FormBuilder, private userManagementService: UserManagementService,private router:Router,public dialog: DialogService,
    private exportExcelService: ExportExcelService, private swal: SwalToastService,private vesselManagementService:VesselManagementService) { }
    ngOnDestroy() {
      $('#vesselRegister').removeClass('active');
    }
    ngOnInit(): void {
      $('#vesselRegister').addClass('active');
      this.selectedIndex=0;
      this.engineSubTypeForm = this.fb.group({
        engineSubTypeId:[0],
        subType: ['', [Validators.required]],
        engineTypeId: ['', [Validators.required]]
       
      });
      this.searchForm = this.fb.group({
        pageNumber:[''],
        pageSize:[this.rows],
        status: ['0'],
        keyword: [''],
        excel: ['']
      });
      this.loadRights();
      this.loadData(0);
      this.loadEngineTypes();
    }
    get fm() { return this.engineSubTypeForm.controls };
    get sfm() { return this.searchForm.controls };

    loadRights(){
      this.userManagementService.checkAccessRight(moduleEnum.ADMINISTRATION,administrationNavEnum.engineSubType).subscribe((response)=>{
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
      // if (status == 1) {
      //   this.deletetooltip ='UnArchive';
      //   if ((document.querySelector('.fa-trash') as HTMLElement) != null) {
      //     (document.querySelector('.fa-trash') as HTMLElement).classList.add("fa-trash-restore", "text-primary");
      //     (document.querySelector('.fa-trash') as HTMLElement).classList.remove("fa-trash", "text-danger");
      //   }
      // }
      // else {
      //   this.deletetooltip='Archive';
      //   if ((document.querySelector('.fa-trash-restore') as HTMLElement) != null) {
      //     (document.querySelector('.fa-trash-restore') as HTMLElement).classList.add("fa-trash", "text-danger");
      //     (document.querySelector('.fa-trash-restore') as HTMLElement).classList.remove("fa-trash-restore", "text-primary");
      //   }
      // }
      this.sfm.pageNumber.setValue(this.pageNumber );
      this.sfm.pageSize.setValue(this.rows );
      this.sfm.excel.setValue('False');
      this.vesselManagementService.getEngineSubTypes(this.searchForm.value)
        .subscribe(response => {
          this.flag = status;
          this.dataSource = response.data;
          this.PageTotal = response.total;     
  
        });
    }
    loadEngineTypes() {
      this.vesselManagementService.getEngineTypes(this.status)
        .subscribe((response) => {
          if (response.status) {
            this.engineTypes = response.data;
          } else {
            this.engineTypes = [];
          }
        },
          (error) => {
            console.log(error);
          })
    }
    onSubmit(form: any) {
      this.vesselManagementService.addEngineSubType(form.value)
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
      this.vesselManagementService.getEngineSubTypeById(id)
        .subscribe((response) => {
          if (response.status) {
            $("html, body").animate({ scrollTop: 0  }, "fast");
            this.engineSubTypeForm.patchValue(response.data);
            this.pkey = response.data.engineSubTypeId;
  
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
            this.vesselManagementService.archiveEngineSubType(numSelected).subscribe(result => {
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
            this.vesselManagementService.UnArchiveEngineSubType(numSelected).subscribe(result => {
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
      this.page = 1; this.pageNumber = 0;
        this.loadData(this.flag);
    }
    clearSearchInput(){
      this.sfm.keyword.setValue('');
      this.applyFilter()
   }

   clear() {
    this.engineSubTypeForm.reset();
    this.engineSubTypeForm.controls.engineSubTypeId.setValue(0);
    this.engineSubTypeForm.controls.engineTypeId.setValue('');
    (document.getElementById('abc') as HTMLElement).focus();
  }


  generateExcel() {
    this.sfm.pageNumber.setValue(this.pageNumber );
    this.sfm.pageSize.setValue(this.rows );
    this.sfm.excel.setValue('True');
    this.vesselManagementService.getEngineSubTypes(this.searchForm.value)
    .subscribe((response) => {
      if (response.data.length == 0)
      this.swal.info('No data to Export');
    else
    this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

    });
  }
  exportAsXLSX(data: any[]): void {
    data = data.map(item => ({
      EngineSubType: item.subType ,  EngineType: item.engineType?.engineTypeName,
    }));
    // data.forEach((item) => {
    //   delete item.engineTypeId,delete item.engineSubTypeId,
    //     delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
    // })
    this.exportExcelService.exportAsExcelFile(data, 'Engine Sub Type', 'Engine Sub Type');
  }
  exportLoadSheet() {
    var data;
    const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
    if (numSelected.length > 0) {
      data = numSelected;
      data=data.map(item=>({
        subType:item.subType,engineType:item.engineType?.EngineTypeName   
       })); 
    }
    else
      data = [{ subType: '', engineType:'' }];
    this.exportExcelService.LoadSheet(data, 'EngineSubTypeLoadSheet', 'Engine Sub Type Load Sheet',2);
  }
  close() {
    this.engineSubTypeForm.reset();
    this.engineSubTypeForm.controls.engineSubTypeId.setValue(0);
    this.engineSubTypeForm.controls.engineTypeId.setValue('');
    (document.getElementById('collapse1') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
  }

  openModal() {   
    const dialogRef = this.dialog.open(ImportDataComponent, {
      width: '500px',
      header: "Import Engine Sub Type",data:{modalTitle:"",tablename:"tblEngineSubType",columncheck:"Type1",columname:"subType"},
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
