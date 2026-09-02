import { Component, OnInit } from '@angular/core';
import { DialogService } from 'primeng/dynamicdialog';
import { Keys } from '../../../Shared/localKeys';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MachineryService } from 'src/app/services/machinery.service';
import { Router, ActivatedRoute } from '@angular/router';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { MachineryNavEnum, moduleEnum } from '../../../Shared/rights-enum';
import { RightsModel } from '../../../Models/page-rights';
import { PaginatorState } from 'primeng/paginator';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
declare let Swal: any, $: any;
@Component({
  selector: 'app-component-machinery',
  templateUrl: './component-machinery.component.html',
  styleUrls: ['./component-machinery.component.css'],
    providers: [DialogService]
})
export class ComponentMachineryComponent implements OnInit{
ComponentId: any; searchForm: FormGroup;selection: any[];componentForm: FormGroup; 
  Id: any;  rows: number = 200;rights: RightsModel; dataSource: any[];
pageNumber: number = 0;  flag; PageTotal: number=0;vessels:any[];
first: number = 0;singleComponentWithVesselsForm: FormGroup;
selectedVessels: any[] = [];ComponentName:string;selectedComponents: any[] = [];
    constructor(private fb: FormBuilder,
      private exportExcelService: ExportExcelService, private router: Router,
      private machineryService: MachineryService, private route: ActivatedRoute, public dialog: DialogService,
      private swal: SwalToastService, private userManagementService: UserManagementService,private vesselManagementService: VesselManagementService,) { }


      ngOnDestroy() {
    $('#componentMachinery').removeClass('active');
  }

  ngAfterViewInit() {
    setTimeout(() => {
      $('#componentMachinery').addClass('active');
    }, 500)
  }

ngOnInit(): void {

const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    }
this.ComponentId = atob(this.route.snapshot.paramMap.get('id')!);
    this.Id = atob(this.route.snapshot.paramMap.get('id')!);


this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      excel: ['']
    });

    this.singleComponentWithVesselsForm = this.fb.group({
      componentId:[''],
      vesselIds:[''],
      componentIds:[''],
    });
this.componentForm = this.fb.group({
macComponentId: [0],
});

    
  this.loadRights();
  this.loadData(0);
  

}
 get sfm() { return this.searchForm.controls };
 get fm() { return this.componentForm.controls };
 get scvfm() { return this.singleComponentWithVesselsForm.controls };

  loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, MachineryNavEnum.ComponentMachinery).subscribe((response) => {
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

    this.machineryService.GetComponentsMachinery(this.searchForm.value)
      .subscribe(response => {
        this.flag = status;
        this.dataSource = response.data;
        this.PageTotal = response.total;

        if (response.total == 0) {
          this.first = -1;
        }
      });
  }

addVersion(id){
const formData = new FormData();
this.componentForm.controls.macComponentId.setValue(id);
formData.append('data', JSON.stringify(this.componentForm.value));
  this.machineryService.AddComponentMachineryVersion(formData)
      .subscribe(data => {
        if (data.message == "updated") {
          this.swal.success('Version added successfully.');
          this.loadData(0);
        }
        else {
          (error) => {
            //  this.loader.stop();
          }
        }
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
          this.machineryService.ArchiveComponentMachinery(numSelected).subscribe(result => {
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
          this.machineryService.UnArchiveComponentMachinery(numSelected).subscribe(result => {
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
    this.machineryService.GetComponentsMachinery(this.searchForm.value)
      .subscribe((response) => {
        if (response.data.length == 0)
          this.swal.info('No data to Export');
        else
          this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

      });
  }
  exportAsXLSX(data: any[]): void {
    data = data.map(item => ({
      Name: item.componentName, Code: item.componentCode, Maker: item.makerName,LibraryComponent: item.libraryComponentName,
      PartNo: item.partNo, Critical: item.isCritical == true ? 'Yes' : 'No',Origin: item.isAutoSaved==true?'Auto':'Manual'
    }));
    this.exportExcelService.exportAsExcelFile(data, 'Component Machinery', 'Component Machinery');
  }

Updatedata(id) {
    this.router.navigateByUrl('/PMSmaster/addComponent?id=' + id)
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
  getLink(Id) {
    return `${btoa(Id)}`;
  }


   onChangePage(event: PaginatorState) {
      this.first = event.first ?? 0;
    }
  
  
    loadDataComponentMasterToStatus(value: number) {
      this.pageNumber = 0;
      this.first = 0;
      this.loadData(value);
    }
    

ComponentLinkWithVessels(componentId){
   this.selectedVessels = [];
this.scvfm.componentId.setValue(componentId);
const component = this.dataSource.find(
    x => x.macComponentId === componentId
  );
this.ComponentName = component ? component.componentName : '';
this.loadVessels();
this.fillVessels(componentId);
}

closecomponentLinkWithVesselsModal(){
  $("#componentLinkWithVessels").modal('hide');
  this.selectedVessels = [];
}

loadVessels(){
  this.vesselManagementService.vesselShort()
      .subscribe((response) => {
        if (response.status) {
          this.vessels = response.data;
        } else {
          this.vessels = [];
        }
      },
        (error) => {
          console.log(error);
        })
}
// getChecked(vesselId: number) {
//       let index = this.selectedVessels.findIndex(x => x == vesselId);
//       if (index != -1) {
//         return true;
//       }
//     }
  getChecked(vesselId: number): boolean {
  return this.selectedVessels.includes(vesselId);
}


updateCheckbox(event: any) {
  const vesselId = Number(event.target.value);
  const isChecked = event.target.checked;

  if (isChecked) {
    this.selectedVessels.push(vesselId);
  } else {
    const index = this.selectedVessels.findIndex(x => x === vesselId);
    if (index !== -1) {
      this.selectedVessels.splice(index, 1);
    }
  }

  this.selectedVessels = [...new Set(this.selectedVessels)];
}

onComponentVesselsSubmit(){
  // this.scvfm.vesselIds.setValue(this.selectedVessels.join(','));
  // this.scvfm.componentIds.setValue(this.selectedComponents.join(','));
  // const formData = new FormData();
  // formData.append('data', JSON.stringify(this.singleComponentWithVesselsForm.value));
  //     this.machineryService.AddComponentWithVessels(formData)
  //     .subscribe(data => {
  //         if (data.message == "data saved") {
  //           this.swal.success('Added successfully.');
  //           this.closecomponentLinkWithVesselsModal();
  //           this.loadData(0);
  //           // this.CompanyId=data.companyId;
  //         }
  
  //         else if (data.message == "data updated") {
  //           this.swal.success('Data has been updated successfully.');
  //           this.closecomponentLinkWithVesselsModal();
  //           this.loadData(0);
  //           // this.CompanyId=data.companyId;
  //         }
  //         else if (data.message == "duplicate") {
  //           this.swal.info('Data already exist. Please enter new data');
  //           // this.CompanyId=data.companyId;
  //         }
  //         else if (data.message == "not found") {
  //           this.swal.info('Data exist not exist');
  //           // this.CompanyId=data.companyId;
  //         }
  //         else {
  //         }
  //       });
}

fillVessels(id){
  this.machineryService.GetComponentVesselsById(id)
      .subscribe((response) => {
        if (response.status) {
console.log(response.data)
if(response.data){
this.selectedComponents = [
          ...new Set(
            response.data.map((x: any) => x.shipComponentId)
          )
        ];
}
          this.selectedVessels = [
          ...new Set(
            response.data.map((x: any) => x.vesselId)
          )
        ];

        }
      },
        (error) => {

        });
}
toggleSelectAll(event: any) {
  const isChecked = event.target.checked;

  if (isChecked) {
    // Saare vessel IDs select karo
    this.selectedVessels = this.vessels.map(v => v.vesselId);
  } else {
    // Sab remove karo
    this.selectedVessels = [];
  }
}

isAllSelected(): boolean {
  return (this.vessels?.length ?? 0) > 0 &&
         this.selectedVessels.length === this.vessels.length;
}
}
