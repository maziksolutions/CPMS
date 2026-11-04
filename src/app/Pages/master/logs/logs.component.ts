import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { DialogService } from 'primeng/dynamicdialog';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { Keys } from '../../Shared/localKeys';
import { UserManagementService } from 'src/app/services/user-management.service';
import { PaginatorState } from 'primeng/paginator';
import { PaginatedListBase } from '../../common/pagination/paginated-list.base';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { finalize } from 'rxjs/operators';

declare let Swal, $: any;
@Component({
  selector: 'app-logs',
  templateUrl: './logs.component.html',
  styleUrls: ['./logs.component.css'],
  providers: [DialogService]
})
export class LogsComponent extends PaginatedListBase implements OnInit{
  dataSource:any[]; searchForm: FormGroup; userData:any[];

  // pageNumber: number = 0; rows: number = 200; page: number = 1; first: number = 0; PageTotal: any;

   constructor(private fb: FormBuilder,
    private unitmasterService: UnitmasterService,public dialog: DialogService, private router:Router, private swal: SwalToastService,
     private loader: NgxUiLoaderService,private userManagementService: UserManagementService,) 
    {
      super();
    }


    ngOnInit(): void {

      const userSession = localStorage.getItem(Keys.token);
      if (userSession == null || userSession == '' || userSession == undefined)
      {
       this.swal.infoPopUp("Your session has expired. please log in again to continue")
        this.router.navigateByUrl('/login');
      }
      this.searchForm = this.fb.group({
        pageNumber: [''],
        pageSize: [this.rows],
        keyword: [''],
        actionType: [''],
        fromDate: [''],
        toDate: [''],
        filterType: [''],
      });
      this.loadData();
      this.loadUser();
    }
    get sfm() { return this.searchForm.controls };

    loadData() {
    // alert(this.sfm.fromDate.value)
    if (this.sfm.fromDate.value != '' && this.sfm.toDate.value != '') {
      this.sfm.filterType.setValue('Yes');
    }
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.loader.start();
    this.unitmasterService.GetLogs(this.searchForm.value)
      .pipe(finalize(() => this.loader.stop()))
      .subscribe({
        next: (response) => {
          this.dataSource = response.data;
          this.PageTotal = response.total;

          if (response.total == 0) {
            // this.first = -1;
            this.first = 0; //This Is For Normalization Pagination Gurmani
          }
        }, error: () => {
          this.dataSource = [];
          this.PageTotal = 0;
          this.swal.info('Something went wrong. Please try again.');
        }
      });
    }

    applyFilter() {
    //  this.page = 1; 
      this.pageNumber = 0;
      this.first = 0;
      this.loadData();
      // this.pageChanged(this.pageEvent);
    }
    clearSearchInput(){
      this.sfm.keyword.setValue('');
      this.sfm.fromDate.setValue('');
      this.sfm.toDate.setValue('');
      this.sfm.filterType.setValue('');
      this.applyFilter();
   }
//    onPageChange(event: any) {
//     if (event == undefined) {

//     }
//     else {
//     this.rows =  event.rows;
//     this.pageNumber =  event.page;
//     this.loaddata();
//     }
// }
getUserName(userId){
  if(userId!=null && userId!=undefined)
  {
var UserName =  this.userData.filter(x=>x.userId==userId);
return UserName[0]?.firstName+' '+UserName[0]?.lastName;
  }
  else
  return '';
}
loadUser(){
  this.userManagementService.getLineManagers(0)
  .subscribe(response => {
   // console.log(response.data)
    this.userData = response.data;
  });
}

  // onChangePage(event: PaginatorState) {
  //   this.first = event.first ?? 0;
  // }
}
