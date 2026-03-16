import { Component, OnInit } from '@angular/core';
import { RightsModel } from '../../Models/page-rights';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { DialogService } from 'primeng/dynamicdialog';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { administrationNavEnum, moduleEnum } from '../../Shared/rights-enum';
import { ImportDataComponent } from '../../common/import-data/import-data.component';
declare let Swal,$: any;
@Component({
  selector: 'app-engine-model',
  templateUrl: './engine-model.component.html',
  styleUrls: ['./engine-model.component.css'],
  providers: [DialogService]
})
export class EngineModelComponent implements OnInit{
  status: number = 0;
  engineTypes:any;selectedIndex: number;
  engineSubTypes:any;page: number = 1;
  rights:RightsModel;searchForm: FormGroup;
  PageTotal: any;engineModelForm: FormGroup; flag; pkey: number = 0;
  dataSource:any[];
  selection:any[];
  pageNumber: number = 0;
  rows: number = 20;
  constructor(private fb: FormBuilder,
    private exportExcelService: ExportExcelService,public dialog: DialogService, private userManagementService: UserManagementService,private router:Router,private swal: SwalToastService,private vesselManagementService:VesselManagementService) { }
    ngOnDestroy() {
      $('#vesselRegister').removeClass('active');
    }
    ngOnInit(): void {
      $('#vesselRegister').addClass('active');
      this.selectedIndex=0;
      this.engineModelForm = this.fb.group({
        engineModelId:[0],
        engineTypeId:['', [Validators.required]],
        engineSubTypeId:[0, [Validators.required]],
        model: ['', [Validators.required]],
        maker: ['',[Validators.required]],
        street: ['',[Validators.required]],
        postCode: ['',[Validators.required]],
        mobileNo: ['',[Validators.required]]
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
      this.loadEngineSubTypes();
    }
    get fm() { return this.engineModelForm.controls };
    get sfm() { return this.searchForm.controls };

    loadRights(){
      this.userManagementService.checkAccessRight(moduleEnum.ADMINISTRATION,administrationNavEnum.engineModel).subscribe((response)=>{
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
      this.sfm.pageNumber.setValue(this.pageNumber );
      this.sfm.pageSize.setValue(this.rows );
      this.sfm.excel.setValue('False');
      this.vesselManagementService.getEngineModels(this.searchForm.value)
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
    loadEngineSubTypes() {
      this.vesselManagementService.getEngineSubTypess(this.status)
        .subscribe((response) => {
          if (response.status) {
            this.engineSubTypes = response.data;
          } else {
            this.engineSubTypes = [];
          }
        },
          (error) => {
            console.log(error);
          })
    }
    onSubmit(form: any) {
      this.vesselManagementService.addEngineModel(form.value)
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
      this.vesselManagementService.getEngineModelById(id)
        .subscribe((response) => {
          if (response.status) {
            $("html, body").animate({ scrollTop: 0  }, "fast");
            this.engineModelForm.patchValue(response.data);
            this.pkey = response.data.engineModelId;
  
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
            this.vesselManagementService.archiveEngineModel(numSelected).subscribe(result => {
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
            this.vesselManagementService.UnArchiveEngineModel(numSelected).subscribe(result => {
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
    this.engineModelForm.reset();
    this.engineModelForm.controls.engineModelId.setValue(0);
    this.engineModelForm.controls.engineTypeId.setValue('');
    this.engineModelForm.controls.engineSubTypeId.setValue('');
    (document.getElementById('abc') as HTMLElement).focus();
  }

 
  generateExcel() {
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('True');
    this.vesselManagementService.getEngineModels(this.searchForm.value)
    .subscribe((response) => {
      if (response.data.length == 0)
      this.swal.info('No data to Export');
    else
    this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

    });
  }
  exportAsXLSX(data: any[]): void {
    data = data.map(item => ({
      EngineModel: item.model ,  EngineMaker: item.maker,MobileNo: item.mobileNo ,  PostCode: item.postCode,
      Address: item.street ,  EngineType: item.engineType.engineTypeName,EngineSubType: item.engineSubTypes.EngineSubType
    }));
    // data.forEach((item) => {
    //   delete item.engineTypeId,delete item.engineSubTypeId,item.engineModelId,
    //     delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
    // })
    this.exportExcelService.exportAsExcelFile(data, 'Engine Model', 'Engine Model');
  }
  exportLoadSheet() {
    var data;
    const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
    if (numSelected.length > 0) {
      data = numSelected;
      data=data.map(item=>({
        model: item.model,maker:item.maker,street:item.street,postCode:item.postCode,mobileNo:item.mobileNo, engineType:item.engineType?.engineTypeName,engineSubType:item.engineSubTypes?.subType
       })); 
    }
    else
      data = [{ model: '',maker:'',street:'',postCode:'',mobileNo:'', engineType:'',engineSubType:''}];
    this.exportExcelService.LoadSheet(data, 'EngineModelLoadSheet', 'Engine Model Load Sheet',3);
  }

  close() {
    this.engineModelForm.reset();
    this.engineModelForm.controls.engineModelId.setValue(0);
    this.engineModelForm.controls.engineTypeId.setValue('');
    this.engineModelForm.controls.engineSubTypeId.setValue('');
    (document.getElementById('collapse1') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
  }

  openModal() {   
    const dialogRef = this.dialog.open(ImportDataComponent, {
      width: '500px',
      header: "Import Engine Model",data:{modalTitle: "Import Engine Model",columncheck:"Type1", tablename:"tblEngineModel",columname:"Model"},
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
