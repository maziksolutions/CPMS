import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { RightsModel } from '../../Models/page-rights';
import { Router } from '@angular/router';
import { DialogService } from 'primeng/dynamicdialog';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { Keys } from '../../Shared/localKeys';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { configurationEnum, moduleEnum, pmsOverviewEnum } from '../../Shared/rights-enum';
import { UserManagementService } from 'src/app/services/user-management.service';
import * as moment from 'moment';
import { environment } from 'src/environments/environment';
declare let Swal, $: any;
@Component({
  selector: 'app-certificate-explorer',
  templateUrl: './certificate-explorer.component.html',
  styleUrls: ['./certificate-explorer.component.css'],
  providers: [DialogService]
})
export class CertificateExplorerComponent implements OnInit{
  @ViewChild('searchInput') searchInput: ElementRef;
   flag; pkey: number = 0;targetLoc: string;
  otherToggle: boolean = false;VesselId: any = 0;
  dataSource: any[]; rights: RightsModel; searchForm: FormGroup;
  deletetooltip: any; pageNumber: number = 0;
  rows: number = 20; page: number = 1;categories: any[];
  selection: any[]; PageTotal: any;
  selectedIndex: number;
  FleetId: any;
  constructor(private fb: FormBuilder,public dialog: DialogService, private swal: SwalToastService
    , private router: Router, private shipmasterService: ShipmasterService,private userManagementService: UserManagementService,) { }
    // ngOnDestroy() {
    //   $('#certificateExplorer').removeClass('active');
    // }
    ngOnInit(): void {
      // $('#certificateExplorer').addClass('active');
      const userSession = localStorage.getItem(Keys.token);
      if (userSession == null || userSession == '' || userSession == undefined)
      {
       this.swal.infoPopUp("Your session has expired. please log in again to continue")
        this.router.navigateByUrl('/login');
      }
      this.searchForm = this.fb.group({
        pageNumber: [''],
        pageSize: [this.rows],
        status: ['0'],
        keyword: [''],
        excel: [''],
        fleetId: [''],
        vesselId: [this.VesselId],
      });
      if (this.targetLoc == 'Vessel') {
        this.VesselId = environment.vesselId;
        this.searchForm.controls.vesselId.setValue(environment.vesselId);
      }
     
      this.loadRights();
      this.loadData(0);
      this.targetLoc = environment.location;
      if (environment.location == 'Vessel') {
        this.VesselId = environment.vesselId;
      }
    }
    get sfm() { return this.searchForm.controls };

    loadRights() {
      this.userManagementService.checkAccessRight(moduleEnum.PMS,pmsOverviewEnum.certificateExplorer).subscribe((response) => {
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

    loadData(status: number) {
      this.selection=[];
      this.sfm.pageNumber.setValue(this.pageNumber);
      this.sfm.pageSize.setValue(this.rows);
      this.sfm.excel.setValue('False');
      if (localStorage.getItem('searchFleet')) {
        this.sfm.fleetId.setValue(localStorage.getItem('searchFleet'));
        this.FleetId = localStorage.getItem('searchFleet');
      }
      if (this.targetLoc == 'Vessel') {
        this.VesselId = environment.vesselId;
        this.sfm.vesselId.setValue(environment.vesselId);
      }
      else {
        this.sfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
      }
      this.sfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
      if (localStorage.getItem('searchVessel')) {
        this.sfm.vesselId.setValue(localStorage.getItem('searchVessel') as string);
        this.VesselId = localStorage.getItem('searchVessel');
      }
      this.shipmasterService.getCertificateExplorers(this.searchForm.value)
        .subscribe(response => {
          this.flag = status;
          this.dataSource = response.data;
          // this.dataSource.paginator = this.paginator;
          this.PageTotal = response.total;
        });
    }

    applyFilter() {
      this.page = 1; this.pageNumber = 0;
      this.loadData(this.flag);
      // this.onPageChange(event);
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
      // const numSelected = this.selection.selected;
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
            this.shipmasterService.UnarchiveCertificateExplorer(numSelected).subscribe(result => {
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
            this.shipmasterService.archiveCertificateExplorer(numSelected).subscribe(result => {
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
    clearSearchInput() {
      this.sfm.keyword.setValue('');
      this.applyFilter()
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
