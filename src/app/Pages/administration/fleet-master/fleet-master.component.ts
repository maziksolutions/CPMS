import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RightsModel } from '../../Models/page-rights';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { Router } from '@angular/router';
import { administrationNavEnum, moduleEnum } from '../../Shared/rights-enum';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { UserManagementService } from 'src/app/services/user-management.service';
declare let Swal,$: any;

@Component({
  selector: 'app-fleet-master',
  templateUrl: './fleet-master.component.html',
  styleUrls: ['./fleet-master.component.css']
})
export class FleetMasterComponent {
  fleetMasterForm: FormGroup; flag; pkey: number = 0;
  dataSource:any[]; searchForm: FormGroup;page: number = 1;
  rights:RightsModel; PageTotal: number;selection:any[];
  pageNumber: number = 0;selectedIndex: number;
  rows: number = 20;
  companies: any;
  constructor(
    private fb: FormBuilder,
    private exportExcelService: ExportExcelService,
     private VesselManagementService: VesselManagementService, 
          private userManagementService: UserManagementService, 

    private swal: SwalToastService,private router: Router
  ) { }

  ngOnInit(): void {
    this.selectedIndex=0;
    this.fleetMasterForm = this.fb.group({
      fleetId: [0],
      fleetName: ['', [Validators.required]],
      companyId:['', [Validators.required]]
    });
    this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      excel: ['']
    });
    this.loadCompany();   
    this.loadRights();
   this.loadData(0);
  }
  get fm() { return this.fleetMasterForm.controls };
  get sfm() { return this.searchForm.controls };
  loadRights(){
    this.userManagementService.checkAccessRight(moduleEnum.ADMINISTRATION,administrationNavEnum.fleetMaster).subscribe((response)=>{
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
    this.VesselManagementService.getAllFleet(this.searchForm.value)
      .subscribe(response => {
        this.flag = status;
        this.dataSource = response.data;
        this.PageTotal = response.total;
      });
  }

  onSubmit(form: any) {
    this.VesselManagementService.SaveUpdateFleet(form.value)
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
    this.VesselManagementService.getFleetById(id)
      .subscribe((response) => {
        if (response.status) {
          $("html, body").animate({ scrollTop: 0  }, "fast");
          this.fleetMasterForm.patchValue(response.data);
          this.pkey = response.data.fleetId;

        }
      },
        (error) => {

        });
  }
  DeleteData() {
    var message = ""
    var title = "";

      message = "Archived successfully.";
      title = "you want to archive data."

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
          this.VesselManagementService.archiveFleetMaster(numSelected).subscribe(result => {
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
      message = "Un-archived successfully.";
      title = "you want to un-archive data."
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
          this.VesselManagementService.UnArchiveFleetMaster(numSelected).subscribe(result => {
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
  this.fleetMasterForm.reset();
  this.fleetMasterForm.controls.fleetId.setValue(0);
  (document.getElementById('abc') as HTMLElement).focus();
}

close() {
  this.fleetMasterForm.reset();
  this.fleetMasterForm.controls.fleetId.setValue(0);
  (document.getElementById('collapse1') as HTMLElement).classList.add("collapse");
  (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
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
loadCompany() {
    this.userManagementService.getAllCompanies(0)
      .subscribe((response) => {
        if (response.status) {
          this.companies = response.data;
        } else {
          this.companies = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }



}
