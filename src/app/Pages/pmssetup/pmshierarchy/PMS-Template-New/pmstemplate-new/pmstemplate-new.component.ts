import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { DialogService } from 'primeng/dynamicdialog';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { PMSHierarchyService } from 'src/app/services/pmshierarchy.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { Keys } from '../../../../Shared/localKeys';
import * as moment from 'moment';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { LibraryNavEnum, moduleEnum } from 'src/app/Pages/Shared/rights-enum';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { finalize } from 'rxjs';
import { PMSHierarchyCentralService } from 'src/app/services/pmshierarchy-central.service';
declare let Swal, $: any;
@Component({
  selector: 'app-pmstemplate-new',
  templateUrl: './pmstemplate-new.component.html',
  styleUrls: ['./pmstemplate-new.component.css'],
  providers: [DialogService],
})
export class PMSTemplateNewComponent implements OnInit {
  shipTypes: any;
  TemplateId: any;
  pmsTemplateForm: FormGroup;
  searchForm: FormGroup;
  rows: number = 200;
  selection: any[];
  pageNumber: number = 0;
  isSaving = false;
  flag;
  dataSource: any[];
  PageTotal: number = 0;
  page: number = 1;

  constructor(
    private fb: FormBuilder,
    private exportExcelService: ExportExcelService,
    private swal: SwalToastService,
    private userManagementService: UserManagementService,
    public dialog: DialogService,
    private router: Router,
    private pmsHierarchy: PMSHierarchyCentralService,
    private route: ActivatedRoute,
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

    this.pmsTemplateForm = this.fb.group({
      templateId: [0],
      shipId: ['', [Validators.required]],
      templateCode: ['', [Validators.required]],
      templateName: ['', [Validators.required]],
    });
    this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      excel: [''],
    });

    this.loadData(0);
    this.loadShipTypes();

    if (parseInt(this.TemplateId) > 0) {
      this.Updatedata(this.TemplateId);
      // this.loadTemplateTree()
    }
  }

  get sfm() {
    return this.searchForm.controls;
  }

  loadData(status: number) {
    this.selection = [];
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('False');
    this.pmsHierarchy
      .getNewTemplateListsCentral(this.searchForm.value)
      .subscribe((response) => {
        console.log(response.data);
        this.flag = status;
        this.dataSource = response.data;
        this.PageTotal = response.total;
      });
  }

  DeleteData() {
    var message = '';
    var title = '';
    message = 'Archived successfully.';
    title = 'you want to archive data.';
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
          this.pmsHierarchy
            .deletePMSTemplateNew(numSelected)
            .subscribe((result) => {
              this.selection = [];
              this.swal.success(message);
              this.loadData(this.flag);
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
    message = 'Un-archived successfully.';
    title = 'you want to un-archive data.';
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
          this.pmsHierarchy
            .UnarchivePMSTemplateNew(numSelected)
            .subscribe((result) => {
              this.selection = [];
              this.swal.success(message);
              this.loadData(this.flag);
            });
        }
      });
    } else {
      this.swal.info('Select at least one row');
    }
  }
  applyFilter() {
    this.page = 1;
    this.pageNumber = 0;
    this.loadData(this.flag);
  }
  clearSearchInput() {
    this.sfm.keyword.setValue('');
    this.applyFilter();
  }

  generateExcel() {
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('True');
    this.pmsHierarchy
      .getNewTemplateListsCentral(this.searchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0) this.swal.info('No data to Export');
        else this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));
      });
  }

  exportAsXLSX(data: any[]): void {
    data = data.map((item) => ({
      TemplateName: item.templateName,
      TemplateCode: item.templateCode,
      CreatedDate: moment(item.recDate).format('DD-MMM-YYYY'),
    }));
    // data.forEach((item) => {
    //   delete item.templateId,
    //    delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
    // })
    this.exportExcelService.exportAsExcelFile(
      data,
      'PMS Hierarchy',
      'PMS Hierarchy',
    );
  }

  onPageChange(event: any) {
    if (event == undefined) {
    } else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loadData(this.flag);
    }
  }

  getLink(Id) {
    return `${btoa(Id)}`;
  }

  loadShipTypes() {
    this.vesselManagementService
      .getShipTypes(0)

      .subscribe(
        (response) => {
          if (response.status) {
            this.shipTypes = response.data;
          } else {
            this.shipTypes = [];
          }
        },

        (error) => {
          console.log(error);
        },
      );
  }

  onSubmit(form: any) {
    if (this.isSaving) return; // double call block

    const rawShipId = (form.value.shipId ?? '').toString().trim();

    if (!rawShipId) {
      this.swal.info('Please select Ship Category');
      return;
    }

    if (form.invalid) {
      form.markAllAsTouched();
      return;
    }

    let finalShipId: string;

    if (rawShipId.toLowerCase() === 'all') {
      finalShipId = 'All';
    } else {
      if (!/^\d+$/.test(rawShipId)) {
        this.swal.info('Invalid Ship Category');
        return;
      }

      const shipIdInt = parseInt(rawShipId, 10);

      if (isNaN(shipIdInt) || shipIdInt <= 0) {
        this.swal.info('Invalid Ship Category');
        return;
      }

      finalShipId = shipIdInt.toString();
    }

    const payload = {
      ...form.value,
      templateId: this.TemplateId > 0 ? this.TemplateId : 0, // sirf edit mode mein id jaye
      shipId: finalShipId,
    };

    this.isSaving = true;
    this.loader.start();

    this.pmsHierarchy
      .addPMSTemplateNew(payload)
      .pipe(
        finalize(() => {
          this.loader.stop();
          this.isSaving = false;
        }),
      )
      .subscribe({
        next: (data) => {
          switch (data.message) {
            case 'data added':
              this.swal.success('Added successfully.');
              this.clear();
              this.loadData(0);
              break;
            case 'updated':
              this.swal.success('Data has been updated successfully.');
              this.clear();
              this.loadData(0);
              break;
            case 'duplicate':
              this.swal.info('Data already exist. Please enter new data');
              break;
            case 'not found':
              this.swal.info('Data does not exist');
              break;
            default:
              this.swal.info('Something went wrong');
              break;
          }
        },
        error: () => {
          this.swal.info('Something went wrong. Please try again.');
        },
      });
  }

  getShipTypeName(shipId: any): string {
    if (shipId === null || shipId === undefined || shipId === '') return '';

    if (shipId.toString().toLowerCase() === 'all') return 'All';

    const ship = this.shipTypes?.find(
      (s) => s.shipId?.toString() === shipId.toString(),
    );
    return ship ? ship.type : shipId;
  }

  clear() {
    this.TemplateId = 0;
    this.pmsTemplateForm.reset({
      templateId: 0,
      shipId: '',
      templateCode: '',
      templateName: '',
    });
    document.getElementById('collapse1')?.classList.remove('show');
  }

  editTemplate(data: any) {
    this.TemplateId = data.templateId;

    // Open form on same page
    document.getElementById('collapse1')?.classList.add('show');

    // Fetch existing data
    this.Updatedata(data.templateId);
  }

  Updatedata(id) {
    this.pmsHierarchy.getTemplateByIdNew(id).subscribe({
      next: (response) => {
        if (response.status) {
          this.pmsTemplateForm.patchValue({
            templateId: response.data.templateId,
            shipId: response.data.shipId,
            templateCode: response.data.templateCode,
            templateName: response.data.templateName,
          });
          this.TemplateId = response.data.templateId;
        }
      },
      error: (error) => console.log(error),
    });
  }

  compareShip = (a: any, b: any): boolean => {
    if (a === null || a === undefined || b === null || b === undefined)
      return a === b;
    return a.toString().toLowerCase() === b.toString().toLowerCase();
  };
}
