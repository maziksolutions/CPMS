import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { DialogService } from 'primeng/dynamicdialog';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { administrationNavEnum, moduleEnum } from 'src/app/Pages/Shared/rights-enum';
import { ImportDataComponent } from 'src/app/Pages/common/import-data/import-data.component';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
declare let Swal,$: any;
@Component({
  selector: 'app-company',
  templateUrl: './company.component.html',
  styleUrls: ['./company.component.css'],
  providers: [DialogService]
})
export class CompanyComponent  implements OnInit {
  flag; pkey: number = 0;
  companies: any;PageTotal: any;
  status: number = 0;searchForm: FormGroup;
  departments: any;rights: RightsModel;
  designationRoles: any;page: number = 1;
  dataSource:any[];
  selection:any[];
  CompanyId: any;
  Id: any; pageNumber: number = 0;
  rows: number = 20;
  constructor(private fb: FormBuilder,public dialog: DialogService,
    private exportExcelService: ExportExcelService, private router: Router,
    private userManagementService: UserManagementService, private route: ActivatedRoute,
    private swal: SwalToastService) { }

    ngOnInit(): void { 
      this.CompanyId =atob(this.route.snapshot.paramMap.get('id')!);
      this.Id =atob(this.route.snapshot.paramMap.get('id')!);
      
      this.searchForm = this.fb.group({
        pageNumber: [''],
        pageSize: [this.rows],
        status: ['0'],
        keyword: [''],
        excel: ['']
      });   
      
      this.loadRights()
      this.loadData(0);
      this.loadcompanies();
    }
    get sfm() { return this.searchForm.controls };

    loadRights() {
      this.userManagementService.checkAccessRight(moduleEnum.ADMINISTRATION,administrationNavEnum.company).subscribe((response) => {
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
      if(this.Id>0)
      {
        
        this.searchForm.patchValue(JSON.parse(localStorage.getItem('searchCompany') as string));
        this.pageNumber=this.sfm.pageNumber.value;
        this.rows=this.sfm.pageSize.value;  
        this.sfm.excel.setValue('False');
        this.userManagementService.getCompany(this.searchForm.value)
        .subscribe(response => {
          //localStorage.removeItem('searchCompany');
          this.router.navigateByUrl(this.router.url.replace(this.Id, '0'))
          this.flag = status;
          this.dataSource = response.data;
          this.PageTotal = response.total;
  
        });
      }
      else
      {
        this.sfm.pageNumber.setValue(this.pageNumber);
        this.sfm.pageSize.setValue(this.rows);
        this.sfm.excel.setValue('False');
        localStorage.setItem('searchCompany',JSON.stringify(this.searchForm.value))
        this.userManagementService.getCompany(this.searchForm.value)
        .subscribe(response => {
          this.flag = status;
          this.dataSource = response.data;
          this.PageTotal = response.total;
  
        });
  
      }    
    }
  
    loadcompanies() {
      this.userManagementService.getCompanyType(this.status)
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
            this.userManagementService.archiveCompany(numSelected).subscribe(result => {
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
            this.userManagementService.UnArchiveCompany(numSelected).subscribe(result => {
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
      this.page = 1;
      this.pageNumber = 0;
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
      this.userManagementService.getCompany(this.searchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0)
        this.swal.info('No data to Export');
      else
      this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));
  
      });
  }
  exportAsXLSX(data: any[]): void {
    data = data.map(item => ({
      companyName: item.companyName, companyType: item.companyType?.companyTypeName, companyHOD: item.designationRoles.roleName
    }));
    this.exportExcelService.exportAsExcelFile(data, 'Company', 'Company');
  }

  //Open Modal Pop-up to Importdata
  openModal() {
    const dialogRef = this.dialog.open(ImportDataComponent, {
      width: '500px',
      data: { modalTitle: "Import Company Master", columncheck: "Type1", tablename: "tblCompany", columname: "companyName" },
    });
    dialogRef.onClose.subscribe(result => {
      if (result === 'success') {
        this.loadData(this.flag);
      }
    });
  }
  Updatedata(id) {
    this.router.navigateByUrl('/administration/addcompany?id=' + id)
  }
  exportLoadSheet() {
    var data;
    const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
    if (numSelected.length > 0) {
      data = numSelected;
      data = data.map(item => ({
        companyName: item.companyName, companyType: item.companyType?.companyTypeName, email: item.email, postcode: item.postcode, address: item.postcode
      }));
    }
    else {
      data = [{ companyName: '', companyType: '', email: '', postcode: '', address: '' }];
    }
    this.exportExcelService.LoadSheet(data, 'CompanyLoadSheet', 'Company Load Sheet',3);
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
getLink(Id)
{
  return `${btoa(Id)}`; 
}
}
