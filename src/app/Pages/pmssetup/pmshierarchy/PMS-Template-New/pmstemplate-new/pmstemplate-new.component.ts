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
declare let Swal,$: any;
@Component({
  selector: 'app-pmstemplate-new',
  templateUrl: './pmstemplate-new.component.html',
  styleUrls: ['./pmstemplate-new.component.css'],
    providers: [DialogService]
})
export class PMSTemplateNewComponent implements OnInit{
pmsTemplateForm: FormGroup; searchForm: FormGroup;
rows: number = 200;selection:any[];pageNumber: number = 0;
flag;dataSource:any[];PageTotal: number=0;page: number = 1;


constructor(private fb: FormBuilder,
    private exportExcelService: ExportExcelService, private swal: SwalToastService,private userManagementService: UserManagementService,public dialog: DialogService,
    private router: Router, private pmsHierarchyService: PMSHierarchyService,private route: ActivatedRoute,) { }

      ngOnInit(): void {
const userSession = localStorage.getItem(Keys.token);
      if (userSession == null || userSession == '' || userSession == undefined)
      {
       this.swal.infoPopUp("Your session has expired. please log in again to continue")
        this.router.navigateByUrl('/login');
      }

 this.pmsTemplateForm = this.fb.group({
        templateId: [0],
        templateCode: ['', [Validators.required]],
        templateName:['', [Validators.required]]
      });
      this.searchForm = this.fb.group({
        pageNumber: [''],
        pageSize: [this.rows],
        status: ['0'],
        keyword: [''],
        excel: ['']
      });


this.loadData(0);

      }

get sfm() { return this.searchForm.controls };







       loadData(status: number) {
      this.selection=[];
      this.sfm.pageNumber.setValue(this.pageNumber);
      this.sfm.pageSize.setValue(this.rows);
      this.sfm.excel.setValue('False');
      this.pmsHierarchyService.getNewTemplateLists(this.searchForm.value)
        .subscribe(response => {
          this.flag = status;
          this.dataSource = response.data;
          this.PageTotal = response.total;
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
            this.pmsHierarchyService.deletePMSTemplateNew(numSelected).subscribe(result => {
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
            this.pmsHierarchyService.UnarchivePMSTemplateNew(numSelected).subscribe(result => {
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

 generateExcel() {
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('True');
    this.pmsHierarchyService.getNewTemplateLists(this.searchForm.value)
    .subscribe((response) => {
      if (response.data.length == 0)
      this.swal.info('No data to Export');
    else
    this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

    });
  }

  exportAsXLSX(data: any[]): void {
    data = data.map(item => ({
      TemplateName: item.templateName, TemplateCode: item.templateCode, CreatedDate: moment(item.recDate).format("DD-MMM-YYYY"), 

    }));
    // data.forEach((item) => {
    //   delete item.templateId,
    //    delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
    // })
    this.exportExcelService.exportAsExcelFile(data, 'PMS Hierarchy', 'PMS Hierarchy');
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



}
