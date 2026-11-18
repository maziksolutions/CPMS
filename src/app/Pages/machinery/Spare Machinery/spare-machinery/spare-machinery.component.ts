import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { DialogService } from 'primeng/dynamicdialog';
import { PaginatorState } from 'primeng/paginator';
import { PaginatedListBase } from 'src/app/Pages/common/pagination/paginated-list.base';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { MachineryNavEnum, moduleEnum } from 'src/app/Pages/Shared/rights-enum';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { MachineryService } from 'src/app/services/machinery.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { finalize } from 'rxjs/operators';
import { LibraryService } from 'src/app/services/library.service';
import { TypemasterService } from 'src/app/services/typemaster.service';

declare let Swal: any, $: any;
@Component({
  selector: 'app-spare-machinery',
  templateUrl: './spare-machinery.component.html',
  styleUrls: ['./spare-machinery.component.css'],
    providers: [DialogService]
})
export class SpareMachineryComponent extends PaginatedListBase implements OnInit{
MacSpareId: any; searchForm: FormGroup;selection: any[];
  Id: any; 

  // ---------- Side Filter ----------
searchFormMain: FormGroup;
isSearch = false;
spareNames: any[] = [];

private readonly defaultSearch = {
  inventoryName: '',
  inventoryCode: '',
  rob: '',
  libSpareId: '',
  libPositionId: '',
  categoryId: '',
  filterType: 8,        // 8 = Match All, 9 = Match Any
};

spareLibraries: any[] = [];
positions: any[] = [];
categories: any[] = [];


   rights: RightsModel; dataSource: any[];
InventoryName:string;selectedSpares: any[] = [];

 constructor(private fb: FormBuilder,
      private exportExcelService: ExportExcelService, private router: Router,
      private machineryService: MachineryService, private route: ActivatedRoute, public dialog: DialogService,
      private swal: SwalToastService, private userManagementService: UserManagementService,
      private loader: NgxUiLoaderService, private typeservice: TypemasterService, private libraryService: LibraryService) {
        super();
       }

OnDestroy() {
    $('#spareMachinery').removeClass('active');
  }
ngAfterViewInit() {
    setTimeout(() => {
      $('#spareMachinery').addClass('active');
    }, 500)
  }

  ngOnInit(): void {
    const userSession = localStorage.getItem(Keys.token);
        if (userSession == null || userSession == '' || userSession == undefined) {
          this.swal.infoPopUp("Your session has expired. please log in again to continue")
          this.router.navigateByUrl('/login');
        }
    this.MacSpareId = atob(this.route.snapshot.paramMap.get('id')!);
        this.Id = atob(this.route.snapshot.paramMap.get('id')!);
    
    this.searchForm = this.fb.group({
          pageNumber: [''],
          pageSize: [this.rows],
          status: ['0'],
          keyword: [''],
          excel: ['']
        });

        
        this.searchFormMain = this.fb.group({ ...this.defaultSearch });
  this.loadSpareNames();
  this.loadCategory();
  this.loadPosition();
  this.loadLibSpares();
        
        this.loadRights();

  this.loadData(0);
  }
  get sfm() { return this.searchForm.controls };

loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, MachineryNavEnum.SpareMachinery).subscribe((response) => {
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
loadDataSpareToStatus(value: number) {
      this.pageNumber = 0;
      this.first = 0;
      this.loadData(value);
    }
loadData(status: number) {

  if (this.isSearch) {
    this.searchData(status);
    return;
  }
    this.selection = [];
    if (this.Id != '0' && localStorage.getItem("searchCompany") != null) {
      this.searchForm.patchValue(JSON.parse(localStorage.getItem('searchCompany') as string));
      this.pageNumber = this.sfm.pageNumber.value;
      this.rows = this.sfm.pageSize.value;
      this.Id = '0'
    }
    else {
      this.sfm.pageNumber.setValue(this.pageNumber);
      this.sfm.pageSize.setValue(this.rows);
    }
    this.sfm.excel.setValue('False');
    localStorage.setItem('searchCompany', JSON.stringify(this.searchForm.value));
this.loader.start();
    this.machineryService.GetSpareMachinery(this.searchForm.value)
    .pipe(finalize(() => this.loader.stop()))
      .subscribe({
      next: (response) => {
        this.flag = status;
        this.dataSource = response.data;
        this.PageTotal = response.total;

        if (response.total == 0) {
          // this.first = -1;
          this.first = 0;
        }
      },
      error: () => {
        this.dataSource = [];
        this.PageTotal = 0;
      }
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
          this.machineryService.ArchiveSpareMachinery(numSelected).subscribe(result => {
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
          this.machineryService.UnArchiveSpareMachinery(numSelected).subscribe(result => {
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

onPageChange(event: any) {
    if (event == undefined) {

    }
    else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loadData(this.flag);
    }
  }
     onChangePage(event: PaginatorState) {
        this.first = event.first ?? 0;
      }
 applyFilter() {
    //this.page = 1; 
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(this.flag);
  }
  clearSearchInput() {
    this.sfm.keyword.setValue('');
    this.applyFilter()
  }
  generateExcel() {
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('True');
    this.machineryService.GetSpareMachinery(this.searchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0)
          this.swal.info('No data to Export');
        else
          this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

      });
  }
  exportAsXLSX(data: any[]): void {
    data = data.map(item => ({
      Name: item.inventoryName, Code: item.inventoryCode, LibSpareName: item.libInventoryName,SpareAssembly: item.libSpareAssembly,
      ROB: item.rob, Position: item.positionName,Category: item.categoryName,
    }));
    this.exportExcelService.exportAsExcelFile(data, 'Spare Machinery', 'Spare Machinery');
  } 
  getLink(Id) {
    return `${btoa(Id)}`;
  }

  //Side Filter
  loadSpareNames() {
  this.machineryService.getSpareMachineryNames(0).subscribe((response) => {
    // the API returns plain text, so wrap each name for the dropdown
    this.spareNames = response.status
      ? response.data.map((n: string) => ({ label: n, value: n }))
      : [];
  });
}

SearchSubmit() {
  this.first = 0;
  this.pageNumber = 0;
  this.isSearch = true;
  this.searchData(this.flag);
}

ResetSearch() {
  this.isSearch = false;
  this.first = 0;
  this.pageNumber = 0;
  this.searchFormMain.reset({ ...this.defaultSearch });
  this.loadData(this.flag);   // isSearch is false, so the old API runs
}

private searchData(status?: number) {
  this.loader.start();
  this.selection = [];

  const payload = {
    ...this.searchFormMain.getRawValue(),
    pageNumber: this.pageNumber,
    pageSize: this.rows,
    status: status ?? this.flag ?? 0,     // CHANGE: confirm 0/1 is active/archived on this page
    excel: 'False'
  };

  this.machineryService.SpareMachinerySearch(payload)
    .pipe(finalize(() => this.loader.stop()))
    .subscribe({
      next: (response) => {
        if (status !== undefined) { this.flag = status; }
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

loadLibSpares() {
  this.libraryService.getSparess(0).subscribe((response) => {
    this.spareLibraries = response.status ? response.data : [];
  });
}
loadPosition() {
  this.libraryService.getPostionss(0).subscribe((response) => {
    this.positions = response.status ? response.data : [];
  });
}
loadCategory() {
  this.typeservice.getCategories(0).subscribe((response) => {
    this.categories = response.status
      ? response.data.filter(x => x.categoryType == 'Inventory')
      : [];
  });
}

}
