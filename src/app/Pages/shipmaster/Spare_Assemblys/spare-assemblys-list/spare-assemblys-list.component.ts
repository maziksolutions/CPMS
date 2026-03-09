import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DialogService } from 'primeng/dynamicdialog';
import { PaginatorState } from 'primeng/paginator';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { moduleEnum, shipMasterEnum } from 'src/app/Pages/Shared/rights-enum';
import { ImportDataComponent } from 'src/app/Pages/common/import-data/import-data.component';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { environment } from 'src/environments/environment';
declare let Swal,$: any;
@Component({
  selector: 'app-spare-assemblys-list',
  templateUrl: './spare-assemblys-list.component.html',
  styleUrls: ['./spare-assemblys-list.component.css'],
  providers: [DialogService]
})
export class SpareAssemblysListComponent implements OnInit{
  flag; pkey: number = 0;  searchForm: FormGroup;
  dataSource:any[];vessels:any;selection:any[];
  ShipSpareAssemblyId: any;    Id: any;  VesselId:any;
  targetLoc: string;page: number = 1;  PageTotal: number;
  rights:RightsModel;
  pageNumber: number = 0;
  rows: number = 200;

   first: number = 0;

  constructor(private fb: FormBuilder,public dialog: DialogService, private exportExcelService: ExportExcelService,private userManagementService : UserManagementService,
    private swal: SwalToastService, private route: ActivatedRoute,private router:Router,
  private shipmasterService: ShipmasterService,private vesselManagementService:VesselManagementService) 
  { }
  ngOnDestroy()
{
  $('#spareAssemblysList').removeClass('active');  
}

ngOnInit(): void  { 
  
  const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined)
    {
     this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    }
   
  this.targetLoc=environment.location; 

$('#spareAssemblysList').addClass('active');    

    this.ShipSpareAssemblyId =atob(this.route.snapshot.paramMap.get('id')!);
    this.Id =atob(this.route.snapshot.paramMap.get('id')!);
    this.VesselId =atob(this.route.snapshot.paramMap.get('vesselId')!);
    
    this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      excel: [''],
      vesselId:['0']
    });
    if(this.targetLoc=='Vessel')
    {
    this.VesselId=environment.vesselId; 
    this.searchForm.controls.vesselId.setValue(environment.vesselId);
    }
    this.loadRights();
// this.loadVessels();
  }
  get sfm() { return this.searchForm.controls };

  ngAfterViewInit()
  {
    if(this.targetLoc=='Vessel')
    {
    this.VesselId=environment.vesselId; 
    this.searchForm.controls.vesselId.setValue(environment.vesselId);
    this.searchForm.controls.vesselId.disable();
    this.loadData(0);
    }
    else
    {
      if(localStorage.getItem('searchVessel')){
      this.searchForm.controls.vesselId.patchValue(JSON.parse(localStorage.getItem('searchVessel') as string));
      this.VesselId = localStorage.getItem('searchVessel');
      this.loadData(0);
    }
      else{
        this.VesselId =null;
      }
    }
    
  }

  filteredData() {
    this.VesselId = this.sfm.vesselId.value;
    // localStorage.setItem('searchVessel',this.VesselId)
    //this.page = 1;
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(this.flag);
  }

  routerLinkAdd(){
    if(this.sfm.vesselId.value==0){
      this.swal.error('Please select the Ship then click on add button')
      return;
    }
    this.router.navigateByUrl('/shipmaster/addSpareAssemblys'+'/'+btoa('0')+'/'+btoa(this.sfm.vesselId.value))
  }

loadRights(){
    this.userManagementService.checkAccessRight(moduleEnum.PMS,shipMasterEnum.spareAssemblysList).subscribe((response)=>{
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
    this.selection=[];
    if(this.Id !='0' && localStorage.getItem("searchCompany") != null)
    {      
      this.searchForm.patchValue(JSON.parse(localStorage.getItem('searchCompany') as string));
      this.pageNumber=this.sfm.pageNumber.value;
      this.rows=this.sfm.pageSize.value; 
      this.Id='0';
    }
    else
    {
      this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    }
    this.sfm.excel.setValue('False');
    localStorage.setItem('searchCompany',JSON.stringify(this.searchForm.getRawValue()))
      this.shipmasterService.getspareAssemblys(this.searchForm.getRawValue())
      .subscribe(response => {
        this.flag = status;
        this.dataSource = response.data;
        this.PageTotal = response.total;

        if (response.total == 0) {
          this.first = -1;
        }
      });
    }  
  // loadVessels() {
  //   this.vesselManagementService.getVessels(0)
  //     .subscribe((response) => {
  //       if (response.status) {
  //         this.vessels = response.data;
  //       } else {
  //         this.vessels = [];
  //       }
  //     },
  //       (error) => {
  //         console.log(error);
  //       })
  // }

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
          this.shipmasterService.archiveSpareAssembly(numSelected).subscribe(result => {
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
          this.shipmasterService.UnArchiveSpareAssembly(numSelected).subscribe(result => {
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

  clearSearchInput(){
    this.sfm.keyword.setValue('');
    this.filteredData()
 }

 generateExcel() {
  this.sfm.pageNumber.setValue(this.pageNumber);
  this.sfm.pageSize.setValue(this.rows);
  this.sfm.excel.setValue('True');
    this.shipmasterService.getspareAssemblys(this.searchForm.getRawValue())
    .subscribe((response) => {
      if (response.data.length == 0)
      this.swal.info('No data to Export');
    else
    this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

    });
}
exportAsXLSX(data: any[]): void {
  data=data.map(item=>({
    Vessel:item.vesselName,SpareAssembly:item.spareAssembly,Description:item.description,
    // delete item.shipSpareAssemblyId,delete item.vesselId,delete item.vessel,
    //   delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy, delete item.shipRecordId
  }));
  this.exportExcelService.exportAsExcelFile(data, 'Ship Spare Assembly', 'Ship Spare Assembly');
}
exportLoadSheet() {
  var data;
  const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
  if (numSelected.length > 0) {
    data = numSelected;
    data.forEach((item) => {
    delete item.shipSpareAssemblyId,delete item.vesselId,
    delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
    })
  }
  else
    data = [{ vesselName:'',spareAssembly: '',description:'' }];
  this.exportExcelService.LoadSheet(data, 'ShipSpareAssemblyLoadSheet', 'Ship Spare Assembly Load Sheet',3);
}

openModal() {   
  const dialogRef = this.dialog.open(ImportDataComponent, {
    width: '500px', 
    header: "Import Ship Spare Assembly Master",data:{modalTitle:"",tablename:"tblShipSpareAssemblys",columname:"spareAssembly"},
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
getLink(Id) {
  return `${btoa(Id)}`;
}

//#region Pagination 23.07.2025

 onChangePage(event: PaginatorState) {
    this.first = event.first ?? 0;
  }  

  loadDataSpareAssemblyToStatus(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(value); 
  }

}
