import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DialogService } from 'primeng/dynamicdialog';
import { RightsModel } from '../../Models/page-rights';
import { Router } from '@angular/router';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { administrationNavEnum, moduleEnum } from '../../Shared/rights-enum';
import { ImportDataComponent } from '../../common/import-data/import-data.component';
declare let Swal, $: any;
@Component({
  selector: 'app-designation-roles',
  templateUrl: './designation-roles.component.html',
  styleUrls: ['./designation-roles.component.css'],
  providers: [DialogService]
})
export class DesignationRolesComponent implements OnInit {
  designationRoleForm: FormGroup; flag; pkey: number = 0;
  dataSource: any[]; rights: RightsModel; searchForm: FormGroup; page: number = 1;
  positions: any; selectedIndex: number;
  PageTotal: any; pageNumber: number = 0;
  rows: number = 20; selection: any[];

  constructor(private fb: FormBuilder, public dialog: DialogService,
    private exportExcelService: ExportExcelService,
    private userManagementService: UserManagementService,
    private swal: SwalToastService, private router: Router,) { }

  ngOnInit(): void {
    this.selectedIndex = 0;
    this.designationRoleForm = this.fb.group({
      roleId: [0],
      roleName: ['', [Validators.required]],
      userPositionId: ['', [Validators.required]],
      level: ['', [Validators.required]],
      isDuplicateApprover: [false]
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
    this.loadUserPositions();
  }
  get fm() { return this.designationRoleForm.controls };
  get sfm() { return this.searchForm.controls };

  loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.ADMINISTRATION, administrationNavEnum.designationRoles).subscribe((response) => {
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
    this.selection = [];
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('False');
    this.userManagementService.getDesignationRoles(this.searchForm.value)
      .subscribe(response => {
        this.flag = status;
        this.dataSource = response.data;
        this.PageTotal = response.total;
      });
  }

  onSubmit(form: any) {
if(this.fm.isDuplicateApprover.value==null){
  this.fm.isDuplicateApprover.setValue(false);
}
    this.userManagementService.addDesignationRoles(form.value)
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
    this.selectedIndex = id;
    (document.getElementById('collapse1') as HTMLElement).classList.remove("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.add("show");
    this.userManagementService.getDesignationRoleById(id)
      .subscribe((response) => {
        if (response.status) {
          $("html, body").animate({ scrollTop: 0 }, "fast");
          this.designationRoleForm.patchValue(response.data);
          this.pkey = response.data.roleId;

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
          this.userManagementService.archiveDesignationRole(numSelected).subscribe(result => {
            this.selection = [];
            this.swal.success(message);
            this.loadData(this.flag);
          })


        }
      })
    } else {
      this.swal.info('Select at least one row');
    }
  }
  UnArchiveData() {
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
          this.userManagementService.UnArchiveDesignationRole(numSelected).subscribe(result => {
            this.selection = [];
            this.swal.success(message);
            this.loadData(this.flag);
          })

        }
      })

    } else {
      this.swal.info('Select at least one row')
    }


  }

  loadUserPositions() {
    this.userManagementService.getUserPostions(0)
      .subscribe(response => {
        this.positions = response.data;

      });
  }

  applyFilter() {
    this.page = 1; this.pageNumber = 0;
    this.loadData(this.flag);
  }
  clearSearchInput() {
    this.sfm.keyword.setValue('');
    this.applyFilter()
  }

  clear() {
    this.designationRoleForm.reset();
    this.designationRoleForm.controls.roleId.setValue(0);
    this.designationRoleForm.controls.userPositionId.setValue('');
    (document.getElementById('abc') as HTMLElement).focus();
  }

  generateExcel() {
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('True');
    this.userManagementService.getDesignationRoles(this.searchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0)
          this.swal.info('No data to Export');
        else
          this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

      });
  }
  exportAsXLSX(data: any[]): void {
    data.forEach((item) => {
      item.userPosition = item.userPosition.positionName;

      delete item.userPositionId
      delete item.roleId, delete item.isActive, delete item.activeDate,
        delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
    })
    this.exportExcelService.exportAsExcelFile(data, 'User Roles', 'User Roles');
  }

  exportLoadSheet() {
    var data;
    const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
    if (numSelected.length > 0) {
      data = numSelected;
      data = data.map(item => ({
        roleName: item.roleName, userPosition: item.userPosition.positionName, level: item.level
      }));

    }
    else {
      data = [{ roleName: '', userPosition: '', level: '' }];
    }
    this.exportExcelService.LoadSheet(data, 'RolesLoadSheet', 'Roles Load Sheet', 2);
  }

  openModal() {
    const dialogRef = this.dialog.open(ImportDataComponent, {
      width: '500px',
      header: 'Import Designation Roles',
      data: { modalTitle: "Import Designation Roles", columncheck: "DesignationRole", tablename: "tblDesignationRoles", columname: "roleName" },
    });
    dialogRef.onClose.subscribe(result => {
      if (result === 'success') {
        this.loadData(this.flag);
      }
    });
  }
  close() {
    this.designationRoleForm.reset();
    this.designationRoleForm.controls.roleId.setValue(0);
    this.designationRoleForm.controls.userPositionId.setValue('');
    (document.getElementById('collapse1') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
  }
  onPageChange(event: any) {
    if (event == undefined) {

    }
    else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loadData(this.flag);
    }
  }
}
