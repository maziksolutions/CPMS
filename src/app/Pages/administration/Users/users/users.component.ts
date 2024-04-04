import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DialogService } from 'primeng/dynamicdialog';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { administrationNavEnum, moduleEnum } from 'src/app/Pages/Shared/rights-enum';
import { ImportDataComponent } from 'src/app/Pages/common/import-data/import-data.component';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
declare let Swal,$: any;
@Component({
  selector: 'app-users',
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.css'],
  providers: [DialogService]
})
export class UsersComponent implements OnInit {
  flag; pkey: number = 0; searchForm: FormGroup;
  dataSource:any[];userForm: FormGroup;
  selection:any[];status: number = 0;uploadPhoto: string = "Choose Image";
  photoName: string = '';rights:RightsModel;  userId: any;
  Id: any;pageNumber: number = 0;PageTotal: any;
  rows: number = 20;
  constructor(private fb: FormBuilder,public dialog: DialogService,
    private exportExcelService: ExportExcelService,private route: ActivatedRoute,
     private userManagementService: UserManagementService, 
    private swal: SwalToastService ,private router:Router) { }

    ngOnInit(): void {
      this.userId =this.route.snapshot.paramMap.get('id');
      this.route.params.subscribe(params => {this.Id = params['id']; });
  
  
      this.userForm = this.fb.group({
        userId: [0],
        firstName: ['', [Validators.required]],
        lastName: ['', [Validators.required]],
        userName: ['', [Validators.required]],
        password: [''],    //  Auto generated(Hashed Password), later usrer'll change
        userCode: ['', [Validators.required]],   // //  User Input (3 letter code)
        companyId: ['0', [Validators.required]],
        site: ['0', [Validators.required]],
        dOB: ['', [Validators.required]],
        joiningDate: ['', [Validators.required]],
        email: ['', [Validators.required, Validators.email]],
        mobileNumber: ['', [Validators.required]],
        photo: [''],
        moduleAccess: ['', [Validators.required]],    // PMS, Crewlink, Purchase etc. (Comma separate data save)
        lineManagerId: ['0'],
        backUpPersonId: ['0'],
        // token: ['0'],
        // refreshToken: ['0'],
        // refreshTokenExpiryTime: ['0'],
        isActive: [''],
        activeDate: ['']
       });
       this.loadRights();
       this.loadData(0);
    }
    get fm() { return this.userForm.controls };

    loadRights(){
      this.userManagementService.checkAccessRight(moduleEnum.ADMINISTRATION,administrationNavEnum.users).subscribe((response)=>{
  if(response.status){
  this.rights=response.data;
  
  }else{
    this.rights=new RightsModel(); 
    this.rights.addRight=this.rights.ammendRight=this.rights.deleteRight=this.rights.importRight=this.rights.viewRight=false;
  }
  if(!this.rights.viewRight){
    alert('you have no view right')
   // this.router.navigate(['welcome']);
  }
      },(error)=>{
  console.log(error);
      })
    }  
  
  
  
    loadData(status: number) {
      if(this.Id>0)
      {
      this.userManagementService.getLineManagers(status)
        .subscribe(response => {
          this.flag = status;
          this.dataSource = response.data;
  
  
        });
        $('#txtSearch').val(localStorage.getItem('searchCompany'));      
        this.applyFilter(localStorage.getItem('searchCompany') as string);
      }
      else
      {
        this.userManagementService.getLineManagers(status)
        .subscribe(response => {
          this.flag = status;
          this.dataSource = response.data;
          this.PageTotal =response.total;
        });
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
            this.userManagementService.archiveUser(numSelected).subscribe(result => {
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
            this.userManagementService.UnArchiveUser(numSelected).subscribe(result => {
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

    applyFilter(filterValue: string) {
      localStorage.setItem('searchCompany',filterValue)
      filterValue = filterValue.trim();
      filterValue = filterValue.toLowerCase();
    }
    clearSearchInput(){
      // this.searchInput.nativeElement.value ='';
      // this.applyFilter(this.searchInput.nativeElement.value)
   }
   generateExcel() {
    if (this.dataSource.length == 0)
      this.swal.info('No data to Export');
    else
      this.exportAsXLSX(JSON.parse(JSON.stringify(this.dataSource)));
  }

  exportAsXLSX(data: any[]): void {
    // data.forEach((item) => {
    //   delete item.userId,delete item.companyId,delete item.password,delete item.lineManagerId,delete item.backUpPersonId,delete item.token,delete item.refreshToken,
    //   delete item.refreshTokenExpiryTime, delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
    // })
    data = data.map(item => ({
      Name: item.firstName +' '+item.lastName,  UserName: item.userName, UserCode: item.userCode,Company: item.companyName,Site: item.site,LineManager: item.lineManager,
    }));
    this.exportExcelService.exportAsExcelFile(data, 'User', 'User');
  }
  exportLoadSheet() {
    var data;
    const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
    if (numSelected.length > 0) {
      data = numSelected;
      data.forEach((item) => {
        delete item.userId,
          delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
      })
    }
    else {
      data = [{firstName : '' }];
    }
    this.exportExcelService.LoadSheet(data, 'UserLoadSheet', 'User Load Sheet',1);
  }

  openModal() {
    const dialogRef = this.dialog.open(ImportDataComponent, {
      width: '500px',
      data:{modalTitle: "Import User",tablename:"tblUser",columname:"firstName"},
    });
    dialogRef.onClose.subscribe(result => {
      if (result === 'success') {
        this.loadData(this.flag);
      }
    });
  }
  close() {
    this.userForm.reset();
    this.userForm.controls.userId.setValue(0);
    this.userForm.controls.companyId.setValue(0);
    this.userForm.controls.lineManagerId.setValue(0);
    this.userForm.controls.backUpPersonId.setValue(0);
    (document.getElementById('collapse1') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
  }

  clear() {
    this.userForm.reset();
    this.userForm.controls.userId.setValue(0);
    this.userForm.controls.companyId.setValue(0);
    this.userForm.controls.lineManagerId.setValue(0);
    this.userForm.controls.backUpPersonId.setValue(0);
  }

  Updatedata(id) {
    // (document.getElementById('collapse1') as HTMLElement).classList.remove("collapse");
    // (document.getElementById('collapse1') as HTMLElement).classList.add("show");
    this.userManagementService.getUserById(id)
      .subscribe((response) => {
        if (response.status) {
          $("html, body").animate({ scrollTop: 0  }, "fast");
          this.userForm.patchValue(response.data);
          this.pkey = response.data.userId;

        }
      },
        (error) => {

        });
  }
  resetpassword(id){   
    Swal.fire({
      title: 'Are you sure?',
      text: 'you want to reset Password',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'No'
    }).then((result) => {
      if (result.value) {
        this.userManagementService.resetPassword(id)
          .subscribe((response) => {
            if (response.status) { 
                          
               this.loadData(0);
            }
          },
            (error) => {
              console.log(error);
            })
      }
    })      
  }
  onPageChange(event: any) {
    if (event == undefined) {

    }
    else {
    this.rows =  event.rows;
    this.PageTotal =  event.page;
    this.loadData(this.flag);
    }
}
}
