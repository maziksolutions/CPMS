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
  @ViewChild('searchInput') searchInput: ElementRef;SearchPagination: string;
   flag; pkey: number = 0;targetLoc: string;InNext: boolean = false;
  otherToggle: boolean = false;VesselId: any = 0;isSearch: boolean = false;
  dataSource: any[]; rights: RightsModel; searchForm: FormGroup;pageSizeS = 20;
  deletetooltip: any; pageNumber: number = 0;CertificateExplorerSearchForm: FormGroup;
  rows: number = 20; page: number = 1;categories: any[]; pageTotal: number = 0;pageSize = 20;
  selection: any[]; PageTotal: any;OverDue: boolean = false;currentPageS = 0;
  selectedIndex: number;certificateGroups: any[]; Due: boolean = false;
  FleetId: any;FilterToggle: string = '9';certificateExplorers: any[];ShowDate: boolean = false;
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
        type: [''],
        vesselId: [this.VesselId],
      });
      this.CertificateExplorerSearchForm = this.fb.group({
        filterType: [''],
        certificateGroupId: [''],
        certificateScheduleId: [''],
        type: [''],
        location: [''],
        vessel: [''],
        vesselId: [''],
        fleetId: [''],
        pageNumber: [''],
        pageSize: [this.pageSizeS],
        dateType: [''],
        dateTypeInput: [0],
        fromDate: [''],
        toDate: [''],
      });

      if (this.targetLoc == 'Vessel') {
        this.VesselId = environment.vesselId;
        this.searchForm.controls.vesselId.setValue(environment.vesselId);
      }
     
      this.loadRights();
      this.loadData(0);
      this.loadGroups();
      this.loadCertificateExplorer();
      this.targetLoc = environment.location;
      if (environment.location == 'Vessel') {
        this.VesselId = environment.vesselId;
      }
    }
    get sfm() { return this.searchForm.controls };
    get scefm() { return this.CertificateExplorerSearchForm.controls };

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

loadGroups(){
  this.shipmasterService.getCertificateGroups(0)
  .subscribe((response) => {
    if (response.status) {
      this.certificateGroups = response.data;
    } else {
      this.certificateGroups = [];
    }
  },
    (error) => {
      console.log(error);
    })
}

loadCertificateExplorer(){
  this.shipmasterService.getCertificateExplorersStatus(0)
  .subscribe((response) => {
    if (response.status) {
      this.certificateExplorers = response.data;
    } else {
      this.certificateExplorers = [];
    }
  },
    (error) => {
      console.log(error);
    })
}

loadView(type: any)
{
  this.sfm.type.setValue(type);
this.loadData(this.flag);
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
          this.SearchPagination = "No";
          this.dataSource = response.data;
          // this.dataSource.paginator = this.paginator;
          this.PageTotal = response.total;
        });
    }
    SearchSubmit(){
      this.isSearch = true;
      if (this.isSearch == true) {
        this.scefm.pageNumber.setValue(this.currentPageS);
      this.scefm.pageSize.setValue(this.pageSizeS);

      if (this.scefm.dateType.value == undefined || this.scefm.dateType.value == false) {
        this.scefm.dateType.setValue(0);
      }
      if (this.OverDue == true && this.InNext == false && this.ShowDate == false) {
        this.scefm.dateType.setValue('OverDue');
      }
      if (this.Due == true && this.OverDue == true) {
        this.scefm.dateType.setValue('OverDue');
      }
      if (this.Due == true && this.OverDue == true && this.ShowDate==false && this.InNext==false ) {
        this.scefm.dateType.setValue('DueOverDue');
      }
      if (this.Due == true && this.OverDue == false && this.ShowDate == false) {
        this.scefm.dateType.setValue('Due');
      }
      else if (this.OverDue == true && this.InNext == true) {
        this.scefm.dateType.setValue('OverMonth');
        this.scefm.dateTypeInput.setValue(this.scefm.dateTypeInput.value);
      }
      else if (this.OverDue == true && this.ShowDate == true) {
        this.scefm.dateType.setValue('OverDate');
        this.scefm.dateTypeInput.setValue(0);
      }
      else if (this.OverDue == false) {
        if (this.ShowDate == true) {
          this.scefm.dateType.setValue('Date');
          this.scefm.dateTypeInput.setValue(0);
        }
        
        else if (this.InNext == true) {
          {
            this.scefm.dateType.setValue('Month');
            this.scefm.dateTypeInput.setValue(this.scefm.dateTypeInput.value);
          }
       }
      }


      if(localStorage.getItem('searchVessel')){
        this.scefm.vessel.setValue(localStorage.getItem('searchVessel') as string);
        this.VesselId = localStorage.getItem('searchVessel');
      }
      if (environment.location == 'Vessel'){
        this.VesselId=environment.vesselId;
        this.scefm.vesselId.setValue(environment.vesselId)
      }

      if (localStorage.getItem('searchFleet')) {
        this.scefm.fleetId.setValue(localStorage.getItem('searchFleet'));
        this.FleetId = localStorage.getItem('searchFleet');
      }
      this.scefm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
      this.scefm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
      this.shipmasterService.CertificateExplorerSearch(this.CertificateExplorerSearchForm.value)
      .subscribe((response) => {
        this.SearchPagination = 'Yes';
        this.dataSource = response.data;
        this.pageTotal = response.total;
      })
      }
    }

    SearchReset() {
      if (!localStorage.getItem('searchVessel')) {
        this.scefm.vesselId.setValue('');
      }
      this.scefm.certificateGroupId.setValue('');
      this.scefm.certificateScheduleId.setValue('');
      this.scefm.type.setValue('');
      this.scefm.location.setValue('');
      this.scefm.filterType.setValue(9);
      this.scefm.dateTypeInput.setValue(0);
      this.scefm.dateType.setValue('');
      this.scefm.fromDate.setValue('');
      this.scefm.toDate.setValue('');
      // this.ComponentCritical = false;
      // this.selectComponentCategory = [];
      // this.shipComponentData = [];
      // this.activeMaker = null;
      // this.activeNode=null;
      this.OverDue = false;
      this.ShowDate= false;
      this.Due= false;
      this.InNext= false;
      $("#DateRange").attr("checked", false);
      $("#OverDues").attr("checked", false);
      $("#DueJobs").attr("checked", false);
      this.searchForm.controls.type.setValue('');
      this.loadData(0);
    }

    onPageChangeSearch(event: any) {
      if (event == undefined) {
  
      }
      else {
  
  
        this.pageSizeS = event.rows;
        this.currentPageS = event.page;
        this.SearchSubmit();
      }
    }




    applyFilter() {
      this.searchForm.controls.type.setValue('');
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

  RemoveDateInput() {
    if ($('#OverDues').is(':checked')) {
      this.OverDue = true;
    }
    else {
      this.OverDue = false;
    }

  }

  ShowDropdown() {
    if ($('#DueJobs').is(':checked')) {
      this.Due = true;
      //this.sdpfm.dateType.setValue('DueJobs');
    }
    else {
      this.Due = false;
    }
    this.ShowDate = false;
    this.InNext = false;
  }
  ShowDateInput() {
    if ($('#DateRange').is(':checked')) {
      this.ShowDate = true;
      //this.sdpfm.dateTypeInput.setValue(0);
    }
    else {
      this.ShowDate = false;
    }
    this.InNext = false;
    this.InNext = false;
    $("#InNext").attr("checked", false);
  }
  ShowInput() {
    if ($('#InNext').is(':checked')) {
      this.InNext = true;
    }
    else {
      this.InNext = false;
    }
    this.ShowDate = false;
    $("#DateRange").attr("checked", false);
  }
}
