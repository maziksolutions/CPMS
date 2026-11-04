import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { DialogService } from 'primeng/dynamicdialog';
import { PaginatorState } from 'primeng/paginator';
import { PaginatedListBase } from 'src/app/Pages/common/pagination/paginated-list.base';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { LibraryNavEnum, moduleEnum } from 'src/app/Pages/Shared/rights-enum';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { LibraryService } from 'src/app/services/library.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { finalize } from 'rxjs/operators';
declare let Swal, $: any;
@Component({
  selector: 'app-add-component-link-library',
  templateUrl: './add-component-link-library.component.html',
  styleUrls: ['./add-component-link-library.component.css'],
     providers: [DialogService]
})
export class AddComponentLinkLibraryComponent extends PaginatedListBase implements OnInit{
  // rows: number = 200;pageNumber: number = 0;first: number = 0; flag; PageTotal: any;
searchForm: FormGroup;
selection:any[];dataSource:any[];rights:RightsModel;selectedIndex: any;
ComponentId:any;ComponentName:any;CompLinkForm: FormGroup;selectionComp: any[];
pageComp: number = 200;pageNumberComp: number = 0;dataSourceComp:any[];totalcomp: number=0;
simplesearchForm: FormGroup;firstSearch: number = 0;
constructor(private fb: FormBuilder, private exportExcelService: ExportExcelService,
    private libraryService: LibraryService, private swal: SwalToastService,private router:Router,private route: ActivatedRoute,
    public dialog: DialogService, private loader: NgxUiLoaderService,private userManagementService: UserManagementService,) 
    { 
      super();
    }
ngOnDestroy() {
    $('#componentLibrary').removeClass('active');
  }

  ngOnInit(): void {
    $('#componentLibrary').addClass('active');
    this.ComponentId = this.route.snapshot.paramMap.get('id');
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined)
          {
           this.swal.infoPopUp("Your session has expired. please log in again to continue")
            this.router.navigateByUrl('/login');
          };
this.simplesearchForm = this.fb.group({
        pageNumber: [''],
        pageSize: [this.rows],
        status: ['0'],
        keyword: [''],
        excel: [''],
        libComponentId:[this.ComponentId]
      });
      this.searchForm = this.fb.group({
        pageNumber: [''],
        pageSize: [this.pageComp],
        status: ['0'],
        keyword: [''],
        excel: ['']
      });


this.CompLinkForm = this.fb.group({
        libComponentLinkId: [0],
        parentLibComponentId: [''],
        childLibComponentId: [''],
        componentIds: ['']
      });


this.loadRights();
this.loadData(0);
this.getComponentName(this.ComponentId)
        }
 get sfm() { return this.searchForm.controls };
  get ssfm() { return this.simplesearchForm.controls };
  get clfm() { return this.CompLinkForm.controls };
loadRights(){
      this.userManagementService.checkAccessRight(moduleEnum.PMS,LibraryNavEnum.AddComponentLinkLibrary).subscribe((response)=>{
  if(response.status){
  this.rights=response.data;
  }else{
    this.rights=new RightsModel(); 
    this.rights.addRight=this.rights.ammendRight=this.rights.deleteRight=this.rights.importRight=this.rights.viewRight=false;
  }
  if(!this.rights.viewRight){
    alert('you have no view right')
    this.router.navigate(['welcome']);
  }
      },(error)=>{
  console.log(error);
      })
    } 

loadComponentLibraryToStatus(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(value); 
  }

loadData(status: number) {
  this.selection = [];
  this.ssfm.pageNumber.setValue(this.pageNumber);
  this.ssfm.pageSize.setValue(this.rows);
  this.ssfm.excel.setValue('False');
  this.loader.start();
  this.libraryService.getComponentLinkLibrary(this.simplesearchForm.value)
    .pipe(finalize(() => this.loader.stop()))
    .subscribe({
      next: (response) => {
        this.flag = status;
        this.dataSource = response.data;
        this.PageTotal = response.total;
        if (response.total == 0) {
          this.first = 0;
        }
      },
      error: () => {
        this.dataSource = [];
        this.PageTotal = 0;
      }
    });
}
applyFilter() {
    //  this.page = 1; 
      this.pageNumber = 0;
      this.first = 0;
      this.loadData(this.flag);
    }
    clearSearchInput(){
      this.ssfm.keyword.setValue('');
      this.applyFilter()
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
            this.libraryService.archiveComponentLinkLibrary(numSelected).subscribe(result => {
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
            this.libraryService.UnArchiveComponentLinkLibrary(numSelected).subscribe(result => {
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

    generateExcel() {
    this.ssfm.pageNumber.setValue(this.pageNumber);
    this.ssfm.pageSize.setValue(this.rows);
    this.ssfm.excel.setValue('True');
    this.libraryService.getComponentLinkLibrary(this.simplesearchForm.value)
    .subscribe((response) => {
      if (response.data.length == 0)
      this.swal.info('No data to Export');
    else
    this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

    });
  }

    exportAsXLSX(data: any[]): void {
    data.forEach((item) => {
      delete item.libComponentLinkId,delete item.parentLibComponentId,delete item.childLibComponentId,
      delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
    })
    this.exportExcelService.exportAsExcelFile(data, 'Component Link Library', 'Component Link Library');
  }
// onPageChange(event: any) {
//     if (event == undefined) {

//     }
//     else {
//     this.rows =  event.rows;
//     this.pageNumber =  event.page;
//     this.loadData(this.flag);
//     }
// }
//  onChangePage(event: PaginatorState) {
//     this.first = event.first ?? 0;
//   }

getComponentName(id) {
      this.libraryService.getComponentLibraryById(id)
        .subscribe((response) => {
          if (response.status) {
  this.ComponentName= response.data.libComponentName;
          }
        },
          (error) => {
  
          });
    }

// ----------------

// onPageChangeSearch(event: any) {
//     if (event == undefined) {

//     }
//     else {
//     this.pageComp =  event.rows;
//     this.pageNumberComp =  event.page;
//     this.loadComponentList();
//     }
// }
onPageChangeSearch(event: any) {
  if (event == undefined) {
    return;
  }
  this.firstSearch = event.first;      // add this line
  this.pageComp = event.rows;
  this.pageNumberComp = event.page;
  this.loadComponentList();
}

 onChangePageSearch(event: PaginatorState) {
    this.firstSearch = event.first ?? 0;
  }

filteredData() {
    this.firstSearch= 0; this.pageNumberComp = 0;
    this.loadComponentList();
  }

//  loadComponentList() {
// // if(this.sfm.keyword.value=='' || this.sfm.keyword.value==null){
// // this.totalcomp = 0;
// // this.dataSourceComp = [];
// // return;
// // }
//     this.sfm.pageNumber.setValue(this.pageNumberComp);
//     this.sfm.pageSize.setValue(this.pageComp);
//     this.loader.start();
//     this.libraryService.getComponentLibrary(this.searchForm.getRawValue())
//     .pipe(
//       finalize(() => {
//         this.loader.stop();
//       })
//     )
//       .subscribe((response) => {
//         if (response.status) {
//           this.dataSourceComp = response.data.filter(x => {
//           // check if already exists in this.dataSource
//           const exists = this.dataSource.some(
//             y => y.childLibComponentId === x.libComponentId
//           );

//           return x.libComponentId != this.ComponentId && !exists;
//         });
//         this.totalcomp = this.dataSourceComp.length;

//  if (this.totalcomp == 0) {
//           this.firstSearch = -1;
//         }
//         }
//         else {

//           this.dataSourceComp = [];
//         }
//       },
//         (error) => {

//         });
//   }

loadComponentList() {
  this.sfm.pageNumber.setValue(this.pageNumberComp);
  this.sfm.pageSize.setValue(this.pageComp);
  this.loader.start();
  this.libraryService.getComponentLibrary(this.searchForm.getRawValue())
    .pipe(finalize(() => this.loader.stop()))
    .subscribe({
      next: (response) => {
        if (response.status) {
          this.dataSourceComp = response.data.filter(x => {
            const exists = this.dataSource.some(
              y => y.childLibComponentId === x.libComponentId
            );
            return x.libComponentId != this.ComponentId && !exists;
          });
          this.totalcomp = response.total;   // server total
          if (this.totalcomp == 0) {
            this.firstSearch = 0;
          }
        } else {
          this.dataSourceComp = [];
          this.totalcomp = 0;
        }
      },
      error: () => {
        this.dataSourceComp = [];
        this.totalcomp = 0;
      }
    });
}


clearSearchInputComp() {
    this.sfm.keyword.setValue('');
    this.filteredData()
    this.totalcomp = 0;
  }


onComponentLinkSubmit() {
    const numSelected = this.dataSourceComp.filter((val) => this.selectionComp?.includes(val));
    if (numSelected.length <= 0) {
      this.swal.error('There is no child component selected');
      return;
    }
    this.loader.start();
    const formData = new FormData();
    if (this.ComponentId > 0) {
      this.CompLinkForm.controls.parentLibComponentId.setValue(this.ComponentId);

      if (this.CompLinkForm.controls.childLibComponentId.value == null || this.CompLinkForm.controls.childLibComponentId.value == undefined)
        this.CompLinkForm.controls.childLibComponentId.setValue(0);

      this.CompLinkForm.controls.componentIds.setValue(numSelected.map(x => x.libComponentId).join(','));
      formData.append('data', JSON.stringify(this.CompLinkForm.value));
      this.libraryService.AddComponentLinkLibrary(formData)
        .subscribe(data => {
          if (data.message == "data added") {
            this.swal.success('Added successfully.');
            this.loader.stop();
            this.clearLink();
            this.closeCompModal();
            this.loadData(this.flag);

          }
          else if (data.message == "updated") {
            this.swal.success('Data has been updated successfully.');
            this.loader.stop();
            this.clearLink();
            this.closeCompModal();
            this.loadData(this.flag);
          }
          else if (data.message == "duplicate") {
            this.swal.info('Data already exist. Please enter new data');
            this.loader.stop();
            this.loadData(this.flag);
          }
          else if (data.message == "not found") {
            this.swal.info('Data exist not exist');
            this.loader.stop();
            this.loadData(this.flag);
          }
          else {
            (error) => {
              //  this.loader.stop();
            }
          }
        });
      this.loader.stop();
    }
  }

 clearLink() {
    this.CompLinkForm.reset();
    this.CompLinkForm.controls.libComponentLinkId.setValue(0);
  }
closeCompModal() {
  this.loadComponentList();
  this.closeComponent();
    this.selectionComp = [];
    this.dataSourceComp =[];
    this.totalcomp=0;
    this.sfm.keyword.setValue('');
    $("#addCompModal").modal('hide');
  }
closeComponent() {
    this.CompLinkForm.reset();
    this.CompLinkForm.controls.libComponentLinkId.setValue(0);
    this.dataSourceComp =[];
    this.totalcomp=0;
    this.sfm.keyword.setValue('');
    // (document.getElementById('collapse2') as HTMLElement).classList.add("collapse");
    // (document.getElementById('collapse2') as HTMLElement).classList.remove("show");
  }





}
