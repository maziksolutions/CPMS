import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import * as moment from 'moment';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { moduleEnum, shipMasterEnum } from 'src/app/Pages/Shared/rights-enum';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
declare let Swal, $: any;
@Component({
  selector: 'app-add-counter-master',
  templateUrl: './add-counter-master.component.html',
  styleUrls: ['./add-counter-master.component.css']
})
export class AddCounterMasterComponent implements OnInit {
  searchForm: FormGroup; selection: any[];
  selectionComp: any[]; page: number = 1;
  flag; pkey: number = 0; RunningHourstoggle: boolean = false;
  status: number = 0; dataSourceComp: any[]; counterMasterForm: FormGroup; CompLinkForm: FormGroup;
  VesselId: any = 0; dataSource: any[]; CounterId: any = 0;
  VesselName: any; deletetooltip: string;
  counterName: any; isDelink: number;
  PageTotal: any;
  components: any; rights: RightsModel; currentDate: any;
  pageNumber: number = 0;
  rows: number = 200;
  constructor(private fb: FormBuilder, private route: ActivatedRoute, private userManagementService: UserManagementService,
    private swal: SwalToastService, private shipmasterService: ShipmasterService, private router: Router,
    private vesselManagementService: VesselManagementService, private ngxUiLoaderService: NgxUiLoaderService) {
    //     this.dataSource.filterPredicate = (data, filter: string) => {
    //       const accumulator = (currentTerm, key) => {
    //         return this.nestedFilterCheck(currentTerm, data, key);
    //       };
    //       const dataStr = Object.keys(data).reduce(accumulator, '').toLowerCase();
    //       // Transform the filter by converting it to lowercase and removing whitespace.
    //       const transformedFilter = filter.trim().toLowerCase();
    //       return dataStr.indexOf(transformedFilter) !== -1;
    //     };
    // }
    // nestedFilterCheck(search, data, key) {
    //   if (typeof data[key] === 'object') {
    //     for (const k in data[key]) {
    //       if (data[key][k] !== null) {
    //         search = this.nestedFilterCheck(search, data[key], k);
    //       }
    //     }
    //   } else {
    //     search += data[key];
    //   }
    //   return search;
  }

  ngOnDestroy() {
    $('#counterMaster').removeClass('active');
  }
  ngAfterViewInit() {
    setTimeout(() => {
      $('#counterMaster').addClass('active');
    }, 500)
  }
  ngOnInit(): void {
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    };
    $('#addCompModal').modal({ backdrop: 'static', keyboard: false })
    $('#addLinkModal').modal({ backdrop: 'static', keyboard: false })

    this.currentDate = moment(new Date()).format('YYYY-MM-DD');
    this.CounterId = atob(this.route.snapshot.paramMap.get('id')!);
    this.VesselId = atob(this.route.snapshot.paramMap.get('vesselId')!);

    this.counterMasterForm = this.fb.group({
      counterId: [0],
      vesselId: [this.VesselId],
      counterName: ['', [Validators.required]],
      counterCode: ['', [Validators.required]],
      startupAverage: ['', [Validators.required]],
      entriestoCalculateRunningAverage: [''],
      runningHours: [''],
      benchMarkAverage: [''],
      longTimeNoEntry: [''],
      maximumPerDayAverageHrs: [''],
      maximumRHRCounterUpdate: [''],
    });
    this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      keyword: [''],
      status: ['0'],
      counterId: [this.CounterId]
    });
    this.CompLinkForm = this.fb.group({
      counterComponentLinkId: [0],
      shipComponentId: ['0'],
      counterId: ['0'],
      counterUpdateDate: ['', [Validators.required]],
      currentCounter: ['', [Validators.required]],
      shipComponentIds: [''],
      vesselId: [''],
      status: [''],
      pageNumber: [''],
      pageSize: [this.rows],
      keyword: [''],
    });
    this.loadRights();

    this.getVesselDetails();
    if (parseInt(this.CounterId) > 0) {
      this.cancelEditComponent();
      this.UpdateComponentData(this.CounterId);
      // this.loadComponentList(this.VesselId);
      this.loadComponentCounterLink(0);
    }
    else
      this.editComponent();
  }
  get fm() { return this.counterMasterForm.controls };
  get sfm() { return this.searchForm.controls };
  get cfm() { return this.CompLinkForm.controls };


  loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, shipMasterEnum.counterMaster).subscribe((response) => {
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


  OpenModal() {
    this.loadComponentList(this.VesselId);
    $("#addCompModal").modal('show');
  }

  getVesselDetails() {
    this.vesselManagementService.getVesselById(atob(this.route.snapshot.paramMap.get('vesselId')!))
      .subscribe((response) => {
        if (response.status) {
          this.VesselName = response.data["vesselName"];
          (document.getElementById('abc') as HTMLElement).focus();
        } else {
          this.VesselName = "";
          (document.getElementById('abc') as HTMLElement).focus();
        }
      },
        (error) => {
          console.log(error);
        })
  }
  //#region Counter add details
  cancelEditComponent() {
    $("#tab1 :input").attr("disabled", true);
    $("#btnSubmit").attr("disabled", false);
    $("#btnEdit").attr("disabled", false);
    $("#btnEdit").show();
    $("#btnSubmit").hide();
  }
  editComponent() {
    $("#tab1 :input").attr("disabled", false);
    $("#btnSubmit").attr("disabled", false);
    $("#btnEdit").attr("disabled", false);
    $("#btnSubmit").show();
    $("#btnEdit").hide();
  }
  UpdateComponentData(id) {
    this.shipmasterService.GetCounterById(id)
      .subscribe((response) => {
        if (response.status) {
          this.counterMasterForm.patchValue(response.data);
          this.counterName = this.counterMasterForm.controls.counterName.value;
          this.cancelEditComponent();
        }
      },
        (error) => {

        });
  }
  CancelClick() {
    this.router.navigateByUrl('/shipmaster/counterMaster/0')
  }
  onSubmit() {
    this.ngxUiLoaderService.start();
    const formData = new FormData();
    formData.append('data', JSON.stringify(this.counterMasterForm.value));
    this.shipmasterService.AddCounterMaster(formData)
      .subscribe(data => {
        if (data.message == "data added") {
          this.CounterId = data.counterId;
          this.swal.success('Added successfully.');
          this.ngxUiLoaderService.stop();
          this.loadComponentList(this.VesselId);
          this.cancelEditComponent();
        }

        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.ngxUiLoaderService.stop();
          this.cancelEditComponent();
        }
        else if (data.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
          this.ngxUiLoaderService.stop();
        }
        else if (data.message == "not found") {
          this.swal.info('Data exist not exist');
          this.ngxUiLoaderService.stop();
        }
        else {
          (error) => {
            //  this.ngxUiLoaderService.stop();
          }
        }
      });
    this.ngxUiLoaderService.stop();
  }
  //#endregion
  //#region Component Linking 

  loadComponentList(vesselId) {
    this.ngxUiLoaderService.start();
    this.cfm.vesselId.setValue(vesselId);
    this.cfm.counterId.setValue(this.CounterId);
    this.cfm.pageNumber.setValue(this.pageNumber);
    this.cfm.pageSize.setValue(this.rows)
    this.shipmasterService.GetShipComponentLists(this.CompLinkForm.getRawValue())
      .subscribe((response) => {
        if (response.status) {
          this.dataSourceComp = response.data;
        }
        else {
          this.components = [];
          this.dataSourceComp = [];
        }
        this.ngxUiLoaderService.stop();
      },
        (error) => {

        });
  }


  loadComponentCounterLink(status) {
    if (status == 1) {
      this.deletetooltip = 'UnArchive';
      if ((document.querySelector('.fa-trash') as HTMLElement) != null) {
        (document.querySelector('.fa-trash') as HTMLElement).classList.add("fa-trash-restore", "text-primary");
        (document.querySelector('.fa-trash') as HTMLElement).classList.remove("fa-trash", "text-danger");
      }
    }
    else {
      this.deletetooltip = 'Archive';
      if ((document.querySelector('.fa-trash-restore') as HTMLElement) != null) {
        (document.querySelector('.fa-trash-restore') as HTMLElement).classList.add("fa-trash", "text-danger");
        (document.querySelector('.fa-trash-restore') as HTMLElement).classList.remove("fa-trash-restore", "text-primary");
      }
    }
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.shipmasterService.GetComponentCounterLinkss(this.searchForm.value)
      .subscribe((response) => {
        this.flag = status;
        this.dataSource = response.data;
        this.PageTotal = response.total;
      },
        (error) => {
          console.log(error);
        })
  }

  Delink() {
    $("#addLinkModal").modal('show');
  }
  closeDelink() {
    this.clear();
    $("#addLinkModal").modal('hide');
  }

  UpdateLinkData(id) {
    (document.getElementById('collapse2') as HTMLElement).classList.remove("collapse");
    (document.getElementById('collapse2') as HTMLElement).classList.add("show");
    this.shipmasterService.GetComponentCounterById(id)
      .subscribe((response) => {
        if (response.status) {
          this.CompLinkForm.patchValue(response.data);
          this.pkey = response.data.counterComponentLinkId;
        }
      },
        (error) => {

        });
  }

  onComponentLinkSubmit() {
    const numSelected = this.dataSourceComp?.filter((val) => this.selectionComp?.includes(val));
    if (numSelected.length <= 0) {
      this.swal.error('There is no child component selected');
      return;
    }
    this.ngxUiLoaderService.start();
    const formData = new FormData();
    if (this.CounterId > 0) {
      this.CompLinkForm.controls.shipComponentId.setValue(0);
      this.CompLinkForm.controls.vesselId.setValue(this.VesselId);
      this.CompLinkForm.controls.counterId.setValue(this.CounterId);
      this.CompLinkForm.controls.shipComponentIds.setValue(numSelected.map(x => x.shipComponentId).join(','));
      formData.append('data', JSON.stringify(this.CompLinkForm.value));
      this.shipmasterService.AddComponentCounter(formData)
        .subscribe(data => {
          if (data.message == "data added") {
            this.swal.success('Added successfully.');
            this.ngxUiLoaderService.stop();
            this.clearLink();
            this.closeCompModal();
            this.loadComponentCounterLink(0);
            this.loadComponentList(this.VesselId);
          }
          else if (data.message == "updated") {
            this.swal.success('Data has been updated successfully.');
            this.ngxUiLoaderService.stop();
            this.clearLink();
            this.closeCompModal();
            this.loadComponentCounterLink(0);
            this.loadComponentList(this.VesselId);
          }
          else if (data.message == "duplicate") {
            this.swal.info('Data already exist. Please enter new data');
            this.ngxUiLoaderService.stop();
            this.loadComponentCounterLink(0);
          }
          else if (data.message == "not found") {
            this.swal.info('Data exist not exist');
            this.ngxUiLoaderService.stop();
            this.loadComponentCounterLink(0);
          }
          else {
          }
        });
      this.ngxUiLoaderService.stop();
    }
  }

  onDeLinkSubmit(status) {
    var message = "Component status changed successfully."
    var title = "Do you want to change status of selected components";

    // if (this.flag == 1) {
    //   message = "Un-archived successfully.";
    //   title = "you want to un-archive data."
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
          const formData = new FormData();
          if (this.CounterId > 0) {
            this.CompLinkForm.controls.vesselId.setValue(this.VesselId);
            this.CompLinkForm.controls.shipComponentId.setValue(0);
            this.CompLinkForm.controls.counterId.setValue(this.CounterId);
            this.CompLinkForm.controls.shipComponentIds.setValue(numSelected.map(x => x.counterComponentLinkId).join(','));
            this.CompLinkForm.controls.status.setValue(status);

            formData.append('data', JSON.stringify(this.CompLinkForm.value));
            this.shipmasterService.ArchiveComponentCounter(formData).subscribe(result => {
              this.swal.success(message);
              this.clearLink();
              this.closeDelink();
              this.loadComponentCounterLink(status);
              this.loadComponentList(this.VesselId);
            })
          }
        }
      })
    }
    else {
      this.swal.info('Select at least one row');
    }
  }

  clearLink() {
    this.selectionComp = [];
    this.selection = [];
    this.CompLinkForm.reset();
    this.CompLinkForm.controls.counterComponentLinkId.setValue(0);
  }


  applyComponentLinksFilter() {
    this.page = 1; this.pageNumber = 0;
    this.loadComponentCounterLink(0);
  }
  applyFilter(filterValue: string) {
    filterValue = filterValue.trim();
    filterValue = filterValue.toLowerCase();

  }
  // applyComponentLinksFilterChange(filterValue: string){
  //   filterValue = filterValue.trim();
  //   filterValue = filterValue.toLowerCase();
  //   this.dataSource.filter = filterValue;
  // }
  clearComponentSearchInput() {
    this.sfm.keyword.setValue('');
    this.applyComponentLinksFilter()
  }
  applyComponentFilter() {
    this.page = 1; this.pageNumber = 0;
    this.loadComponentList(this.VesselId);
    // this.pageChanged(this.pageEvent);
    this.ngxUiLoaderService.start();
    // filterValue = filterValue.trim();
    // filterValue = filterValue.toLowerCase();
    // this.dataSourceComp.filter = filterValue;
    this.ngxUiLoaderService.stop();
    // this.AddCpageChanged(this.pageEvent);
  }
  AddCclearSearchInput() {
    this.cfm.keyword.setValue('');
    this.applyComponentFilter();
  }
  // AddCpageChanged(event: PageEvent) {
  //   if (event == undefined) {

  //   }
  //   else {
  //     this.pageSize = event.pageSize;
  //     this.currentPage = event.pageIndex;
  //     this.loadComponentList(this.VesselId);
  //     // this.dataSource.paginator = this.paginator;
  //   }
  // }
  closeCompModal() {
    this.clear();
    // this.spareParts=[];   
    $("#addCompModal").modal('hide');
  }

  clear() {
    // this.spares = [];
    //this.CompLinkForm.reset();
    this.selectionComp = [];
    this.selection = [];
    this.CompLinkForm.controls.counterComponentLinkId.setValue(0);
    this.isDelink = 0;
    // this.CompLinkForm.controls.componentSpareId.setValue(0);
    // this.CompLinkForm.controls.spareAssemblyId.setValue('');

  }
  removeLinking(status, counterComponentLinkId) {
    Swal.fire({
      text: 'Are you sure?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'No'
    }).then((result) => {
      if (result.value) {
        this.shipmasterService.removeComponent(counterComponentLinkId).subscribe(result => {
          this.swal.success("Component removed from this counter successfully");
          this.loadComponentCounterLink(status);
        })

      }
    })
  }


  clearSearchInput() {
    this.sfm.keyword.setValue('');
    this.loadComponentList(this.VesselId)
    // this.filteredData()
    // this.totalcomp = 0;
    // this.searchInput.nativeElement.value ='';
    // this.applyComponentFilter(this.searchInput.nativeElement.value)
  }


  //#endregion

  onPageChange(event: any) {
    if (event == undefined) {

    }
    else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loadComponentCounterLink(this.flag);
    }
  }
  getLink(Id) {
    return `${btoa(Id)}`;
  }

}
