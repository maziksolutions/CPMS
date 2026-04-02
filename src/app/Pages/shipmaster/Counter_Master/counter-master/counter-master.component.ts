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
import { PmsgroupService } from 'src/app/services/pmsgroup.service';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { environment } from 'src/environments/environment';
import { finalize } from 'rxjs/operators';
import { NgxUiLoaderService } from 'ngx-ui-loader';
declare let Swal,$: any;
@Component({
  selector: 'app-counter-master',
  templateUrl: './counter-master.component.html',
  styleUrls: ['./counter-master.component.css'],
  providers: [DialogService]
})
export class CounterMasterComponent implements OnInit{
  dataSource:any[];
  selection:any[];page: number = 1;
  CounterId:any;flag;PageTotal: number;Id: any;
  VesselId:any;
  vessels:any;VesselName:any;searchForm: FormGroup;
  targetLoc: any;
  rights:RightsModel;
  pageNumber: number = 0;
  rows: number = 200;

   first: number = 0;
  selectedCounters: any[];copyCounterForm: FormGroup;
  constructor(private router: Router,public dialog: DialogService, private fb: FormBuilder,private userManagementService: UserManagementService,
    private exportExcelService: ExportExcelService, private swal: SwalToastService,  private route: ActivatedRoute,
    private shipmasterService: ShipmasterService, private pmsgroupService: PmsgroupService,private vesselManagementService:VesselManagementService,private ngxUiLoaderService: NgxUiLoaderService) { }


    ngOnDestroy()
    {
      $('#counterMaster').removeClass('active');  
    }
    ngOnInit(): void {
      const userSession = localStorage.getItem(Keys.token);
      if (userSession == null || userSession == '' || userSession == undefined)
      {
       this.swal.infoPopUp("Your session has expired. please log in again to continue")
        this.router.navigateByUrl('/login');
      }

      this.targetLoc=environment.location; 
    $('#counterMaster').addClass('active');
    this.CounterId =atob(this.route.snapshot.paramMap.get('id')!);
    this.Id =atob(this.route.snapshot.paramMap.get('id')!);
    this.VesselId =this.route.snapshot.paramMap.get('vesselId');
    this.route.params.subscribe(params => {this.Id = params['vesselId']; });
 
  this.searchForm = this.fb.group({
    pageNumber: [''],
    pageSize: [this.rows],
    status: ['0'],
    keyword: [''],
    excel: [''],
    vesselId:['0']
  });
 this.copyCounterForm = this.fb.group({
      vesselId: [0]
    });
  if(this.targetLoc=='Vessel')
  {
  this.VesselId=environment.vesselId; 
  this.searchForm.controls.vesselId.setValue(environment.vesselId);
  }
  
  this.loadRights();
  //this.loadVessels();
 
}

ngAfterViewInit()
  {
    if(this.targetLoc=='Vessel')
    {
    this.VesselId=environment.vesselId; 
    this.searchForm.controls.vesselId.setValue(environment.vesselId);
    this.searchForm.controls.vesselId.disable();
    this.loaddata(0);
    }
    {
      if(localStorage.getItem('searchVessel')){
    this.searchForm.controls.vesselId.patchValue(JSON.parse(localStorage.getItem('searchVessel') as string));
      this.VesselId = localStorage.getItem('searchVessel');
      this.loaddata(0);
    }
      else{
        this.VesselId =null;
      }
    }
     
  }

get sfm() { return this.searchForm.controls };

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
Updatedata(id) {
  this.router.navigateByUrl('/shipmaster/addCounterMaster?id='+ id)
 }

 routerLinkAdd(){
  if(this.sfm.vesselId.value==0){
    this.swal.error('Please select the Ship then click on add button')
    return;
  }
  this.router.navigateByUrl('/shipmaster/addCounterMaster'+'/'+btoa('0')+'/'+btoa(this.sfm.vesselId.value))
}

loadRights(){
  this.userManagementService.checkAccessRight(moduleEnum.PMS,shipMasterEnum.counterMaster).subscribe((response)=>{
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


loaddata(status: number) {

  this.selection = [];

  if (this.Id > 0 && localStorage.getItem("searchCompany") != null) {
    this.searchForm.patchValue(JSON.parse(localStorage.getItem('searchCompany') as string));
    this.pageNumber = this.sfm.pageNumber.value;
    this.rows = this.sfm.pageSize.value;
    this.sfm.excel.setValue('False');
  } else {
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('False');
    localStorage.setItem('searchCompany', JSON.stringify(this.searchForm.getRawValue()));
  }

  // ✅ Start loader once
  this.ngxUiLoaderService.start();

  // ✅ Single API call (removed duplication)
  this.shipmasterService.GetCounterMasterlist(this.searchForm.getRawValue())
    .pipe(finalize(() => this.ngxUiLoaderService.stop()))
    .subscribe({
      next: (response) => {

        // ✅ Only run navigation in this condition
        if (this.Id > 0 && localStorage.getItem("searchCompany") != null) {
          this.router.navigateByUrl(this.router.url.replace(this.Id, '0'));
        }

        this.flag = status;
        this.dataSource = response.data;
        this.PageTotal = response.total;

        if (response.total == 0) {
          this.first = -1;
        }
      },
      error: (err) => {
        console.error(err);
        this.swal.error('Something went wrong');
      }
    });
}
filteredData() {
  this.VesselId = this.sfm.vesselId.value;
  // localStorage.setItem('searchVessel',this.VesselId)
  //this.page = 1; 
  this.pageNumber = 0;
  this.first = 0;
  this.loaddata(this.flag);
}
clearSearchInput(){
  this.sfm.keyword.setValue('');
  this.filteredData()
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
        this.shipmasterService.archiveCounterMaster(numSelected).subscribe(result => {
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
        this.shipmasterService.UnArchiveCounterMaster(numSelected).subscribe(result => {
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

generateExcel() {  
  this.sfm.pageNumber.setValue(this.pageNumber);
  this.sfm.pageSize.setValue(this.rows);
  this.sfm.excel.setValue('True');
  this.shipmasterService.GetCounterMasterlist(this.searchForm.getRawValue())
  .subscribe((response) => {
    if (response.data.length == 0)
    this.swal.info('No data to Export');
  else
  this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

  });
}
exportAsXLSX(data: any[]): void {
  data = data.map(item => ({
    Vessel: item.vessel?.vesselName, Code: item.counterCode, Name: item.counterName, StartupAverage: item.startupAverage,
    BenchMarkAverage: item.benchMarkAverage,LongTimeNoEntry: item.longTimeNoEntry
  }));
  this.exportExcelService.exportAsExcelFile(data, 'Counter Master', 'Counter Master');
}

exportLoadSheet() {
  var data;
  const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
  if (numSelected.length > 0) {
    data = numSelected;
    data.forEach((item) => {
      delete item.counterId, delete item.vesselId, delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy, delete item.inventoryTypeMaster, delete item.pmsGroups
    })
  }
  else
    data = [{ vesselName: '', counterName: '', startupAverage: '' }];
  this.exportExcelService.LoadSheet(data, 'CounterMasterLoadSheet', 'CounterMasterLoadSheet',2);
}
openModal() {
  const dialogRef = this.dialog.open(ImportDataComponent, {
    width: '500px',
    header: 'Import Counter Master',
    data: { modalTitle: "Counter Master", tablename: "tblCounterMaster", columname: "CounterName", columname1: "StartupAverage" },
  });
  dialogRef.onClose.subscribe(result => {
    if (result === 'success') {
      this.loaddata(this.flag);
    }
  });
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
getLink(Id) {
  return `${btoa(Id)}`;
}

  onChangePage(event: PaginatorState) {
    this.first = event.first ?? 0;
  }  

  loadDataCounterMasterToStatus(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.loaddata(value); 
  }

  copyDataPopup() {
    var message = ""
    var title = "";
    message = "Data copied successfully.";
    title = "you want to copy data."

    const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
    if (numSelected.length > 0) {
      this.selectedCounters = numSelected;
      Swal.fire({
        title: 'Are you sure?',
        text: title,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes',
        cancelButtonText: 'No'
      }).then((result) => {
        if (result.value) {
          $("#copyDataModal").modal('show');
          this.loadActiveVessels();
        }
      })

    } else {
      this.swal.info('Select at least one row')
    }
  }

  closeCopyDataModal() {
    $("#copyDataModal").modal('hide');
    this.selection = [];
    this.selectedCounters = [];
  }

  loadActiveVessels() {
    this.shipmasterService.getActiveVessels(0)
      .subscribe((response) => {
        if (response.status) {
          this.vessels = response.data.filter(v => v.vesselId !== this.VesselId);
        } else {
          this.vessels = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  copyCounters() {
    this.ngxUiLoaderService.start();

    const fromVessel = this.VesselId;
    const toVessel = this.copyCounterForm.controls.vesselId.value;

    if (!toVessel || toVessel <= 0) {
      this.ngxUiLoaderService.stop();
      this.swal.error("Please select a valid target vessel.");
      return;
    }
    this.shipmasterService.copyCounters(fromVessel, this.selectedCounters, toVessel).
      subscribe({
        next: (result) => {
          this.ngxUiLoaderService.stop();
          if (result.status) {
            this.swal.success("Data copied successfully");
            this.selection = [];
            this.selectedCounters = [];
            $("#copyDataModal").modal('hide');
            this.loaddata(0);
          } else {
            this.swal.error(result.message || "Copy failed");
          }
        },
        error: (err) => {
          this.ngxUiLoaderService.stop();
          console.error("CopyCounters error:", err);
          this.swal.error("An error occurred while copying Counters.");
        }
      });
  }
}
