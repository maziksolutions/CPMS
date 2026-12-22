import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { DialogService } from 'primeng/dynamicdialog';
import { RightsModel } from '../../Models/page-rights';
import { Router } from '@angular/router';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { Keys } from '../../Shared/localKeys';
import { moduleEnum, pmsStepEnum } from '../../Shared/rights-enum';
import { ImportDataComponent } from '../../common/import-data/import-data.component';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { PaginatorState } from 'primeng/paginator';
import { PMSHierarchyCentralService } from 'src/app/services/pmshierarchy-central.service';
declare let Swal, $: any;
@Component({
  selector: 'app-ship-pmsset-up',
  templateUrl: './ship-pmsset-up.component.html',
  styleUrls: ['./ship-pmsset-up.component.css'],
  providers: [DialogService],
})
export class ShipPMSSetUpComponent implements OnInit {
  setUpFrm: FormGroup;
  flag;
  searchForm: FormGroup;
  page: number = 1;
  pkey: number = 0;
  modalTitle: string;
  tablename: string;
  PageTotal: number;
  dataSource: any[];
  selection: any[];
  selectedIndex: any;
  vessels: any;
  vesselId: any = 0;
  deletetooltip: any;
  rights: RightsModel;
  pageNumber: number = 0;
  rows: number = 200;

  first: number = 0;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private userManagementService: UserManagementService,
    public dialog: DialogService,
    private hierarchyService: PMSHierarchyCentralService,
    private exportExcelService: ExportExcelService,
    private swal: SwalToastService,
    private vesselManagementService: VesselManagementService,
    private loader: NgxUiLoaderService,
  ) {}

  ngOnInit(): void {
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp(
        'Your session has expired. please log in again to continue',
      );
      this.router.navigateByUrl('/login');
    }

    this.loadVessels();
    this.setUpFrm = this.fb.group({
      setUpId: [0],
      vesselId: [''],
      addComponentRepo: [''],
      addSpareAssembly: [''],
    });
    this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      excel: [''],
      vesselId: ['0'],
    });
    this.loaddata(0);
    this.loadRights();
  }

  get fm() {
    return this.setUpFrm.controls;
  }
  get sfm() {
    return this.searchForm.controls;
  }

  filteredData() {
    this.vesselId = $('#vesselId option:selected').val();
    this.loaddata(this.flag);
    this.clear();
  }

  loadVessels() {
    this.vesselManagementService.getVessels(0).subscribe(
      (response) => {
        if (response.status) {
          this.vessels = response.data;
        } else {
          this.vessels = [];
        }
      },
      (error) => {
        console.log(error);
      },
    );
  }

  loadRights() {
    this.userManagementService
      .checkAccessRight(moduleEnum.PMS, pmsStepEnum.pmssetup)
      .subscribe(
        (response) => {
          if (response.status) {
            this.rights = response.data;
          } else {
            this.rights = new RightsModel();
            this.rights.addRight =
              this.rights.ammendRight =
              this.rights.deleteRight =
              this.rights.importRight =
              this.rights.viewRight =
                false;
          }
          if (!this.rights.viewRight) {
            alert('you have no view right');
            this.router.navigate(['welcome']);
          }
        },
        (error) => {
          console.log(error);
        },
      );
  }

  loaddata(status: number) {
    if (localStorage.getItem('searchVessel')) {
      this.searchForm.controls.vesselId.patchValue(
        JSON.parse(localStorage.getItem('searchVessel') as string),
      );
      this.sfm.vesselId.setValue(localStorage.getItem('searchVessel'));
    }

    this.selection = [];
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('False');
    this.hierarchyService
      .GetPMSSetUps(this.searchForm.value)
      .subscribe((response) => {
        this.flag = status;
        this.dataSource = response.data;
        this.PageTotal = response.total;

        if (response.total == 0) {
          this.first = -1;
        }
      });
  }

  onPageChange(event: any) {
    if (event == undefined) {
    } else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loaddata(this.flag);
    }
  }

  onSubmit() {
    if (this.vesselId <= 0) {
      this.swal.error('Please select the Ship.');
      return;
    } else {
      this.loader.start();
      const formData = new FormData();
      this.setUpFrm.controls.vesselId.setValue(this.vesselId);
      formData.append('data', JSON.stringify(this.setUpFrm.value));

      this.hierarchyService.AddPMSSetUp(formData).subscribe((data) => {
        if (data.message == 'data added') {
          this.swal.success('Added successfully.');
          this.loader.stop();
          this.clear();
          this.loaddata(this.flag);
        } else if (data.message == 'updated') {
          this.swal.success('Data has been updated successfully.');
          this.loader.stop();
          this.clear();
          this.loaddata(this.flag);
        } else if (data.message == 'duplicate') {
          this.swal.info('Data already exist. Please enter new data');
          // this.loader.stop();
          this.loaddata(this.flag);
        } else if (data.message == 'not found') {
          this.swal.info('Data exist not exist');
          // this.loader.stop();
          this.loaddata(this.flag);
        } else {
        }
      });
      this.loader.stop();
    }
  }

  resetform() {
    this.setUpFrm.reset();
    this.fm.setUpId.setValue(0);
  }

  openModal() {
    const dialogRef = this.dialog.open(ImportDataComponent, {
      width: '500px',
      header: 'Import Ship PMS Set Up',
      data: {
        modalTitle: '',
        tablename: 'tblPMSSetUp',
        columname: 'ShipPmsSetUp',
        columname1: 'Type',
      },
    });
    dialogRef.onClose.subscribe((result) => {
      if (result === 'success') {
        this.loaddata(this.flag);
      }
    });
  }

  OnDelete(id) {
    if (confirm('Are you sure to change status of this record ?') === true) {
      this.hierarchyService.ArchiveSetUp(id).subscribe((x) => {
        this.hierarchyService.GetSetUpById(0);
        this.loaddata(this.flag);
      });
    }
  }

  Updatedata(id) {
    this.selectedIndex = id;
    (document.getElementById('collapse1') as HTMLElement).classList.remove(
      'collapse',
    );
    (document.getElementById('collapse1') as HTMLElement).classList.add('show');
    this.hierarchyService.GetSetUpById(id).subscribe(
      (response) => {
        if (response.status) {
          this.setUpFrm.patchValue(response.data);
          this.pkey = response.data.setUpId;
          this.vesselId = response.data.vesselId;

          $('#vesselId option:selected').attr('selected', null);
          $('#vesselId option[value=' + response.data.vesselId + ']').attr(
            'selected',
            'selected',
          );
        }
      },
      (error) => {},
    );
  }

  DeleteData() {
    var message = '';
    var title = '';

    // if (this.flag == 1) {
    //   message = "Un-archived successfully.";
    //   title = "you want to un-archive data."
    // }
    // else {
    message = 'Archived successfully.';
    title = 'you want to archive data.';

    // }
    const numSelected = this.dataSource.filter((val) =>
      this.selection?.includes(val),
    );
    if (numSelected.length > 0) {
      Swal.fire({
        title: 'Are you sure?',
        text: title,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes',
        cancelButtonText: 'No',
      }).then((result) => {
        if (result.value) {
          this.hierarchyService
            .ArchiveSetUp(numSelected)
            .subscribe((result) => {
              this.selection = [];
              this.loaddata(this.flag);
              this.swal.success(message);
            });
        }
      });
    } else {
      this.swal.info('Select at least one row');
    }
  }

  UnArchiveData() {
    var message = '';
    var title = '';
    // if (this.flag == 1) {
    message = 'Un-archived successfully.';
    title = 'you want to un-archive data.';
    // }
    // else {
    //   message = "Archived successfully.";
    //   title = "you want to archive data."

    // }
    const numSelected = this.dataSource.filter((val) =>
      this.selection?.includes(val),
    );
    if (numSelected.length > 0) {
      Swal.fire({
        title: 'Are you sure?',
        text: title,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes',
        cancelButtonText: 'No',
      }).then((result) => {
        if (result.value) {
          this.hierarchyService
            .UnArchiveSetUp(numSelected)
            .subscribe((result) => {
              this.selection = [];
              this.swal.success(message);
              this.loaddata(this.flag);
            });
        }
      });
    } else {
      this.swal.info('Select at least one row');
    }
  }

  applyFilter() {
    //this.page = 1;
    this.pageNumber = 0;
    this.first = 0;
    this.loaddata(this.flag);
  }

  clearSearchInput() {
    this.sfm.keyword.setValue('');
    this.applyFilter();
  }

  clear() {
    this.setUpFrm.reset();
    this.setUpFrm.controls.setUpId.setValue(0);
  }

  close() {
    this.setUpFrm.reset();
    this.setUpFrm.controls.setUpId.setValue(0);
    (document.getElementById('collapse1') as HTMLElement).classList.add(
      'collapse',
    );
    (document.getElementById('collapse1') as HTMLElement).classList.remove(
      'show',
    );
  }

  // export excel
  generateExcel() {
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('True');
    this.hierarchyService
      .GetPMSSetUps(this.searchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0) this.swal.info('No data to Export');
        else this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));
      });
  }

  exportAsXLSX(data: any[]): void {
    // data.forEach((item) => {
    //   delete item.positionId,
    //     delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
    // })
    data = data.map((item) => ({
      Vessel: item.vessel?.vesselName,
      AddRepositoryComponents: item.addComponentRepo == true ? 'Yes' : 'No',
      AddSparesFromShipAssembly: item.addSpareAssembly == true ? 'Yes' : 'No',
    }));
    this.exportExcelService.exportAsExcelFile(
      data,
      'Ship PMS Set Up',
      'Ship PMS Set Up',
    );
  }

  exportLoadSheet() {
    var data;
    const numSelected = this.dataSource.filter((val) =>
      this.selection?.includes(val),
    );
    if (numSelected.length > 0) {
      data = numSelected;
      data.forEach((item) => {
        (delete item.positionId,
          delete item.recDate,
          delete item.isDeleted,
          delete item.modifiedBy,
          delete item.modifiedDate,
          delete item.createdBy);
      });
    } else data = [{ position: '', type: '' }];
    this.exportExcelService.LoadSheet(
      data,
      'ShipPMSLoadSheet',
      'Ship PMS Load Sheet',
      2,
    );
  }

  checkVessel() {
    if (this.vesselId <= 0) {
      this.swal.error('Please select the Ship.');
      return;
    }
  }

  getLink(Id) {
    return `${btoa(Id)}`;
  }

  onChangePage(event: PaginatorState) {
    this.first = event.first ?? 0;
  }

  loadDataShipPMSsetToStatus(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.loaddata(value);
  }
}
