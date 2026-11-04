import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { DialogService } from 'primeng/dynamicdialog';
import { finalize, pipe } from 'rxjs';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { MachineryNavEnum, moduleEnum } from 'src/app/Pages/Shared/rights-enum';
import { LibraryService } from 'src/app/services/library.service';
import { MachineryService } from 'src/app/services/machinery.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
declare let $, Swal: any;
@Component({
  selector: 'app-add-spare-machinery',
  templateUrl: './add-spare-machinery.component.html',
  styleUrls: ['./add-spare-machinery.component.css'],
      providers: [DialogService]
})
export class AddSpareMachineryComponent implements OnInit{
MacSpareId:any;Id: any;spareForm: FormGroup;selection: any[];rows: number = 200;
rights: RightsModel;inventoryName:string;IsChildSpareDisable: boolean;spareLibraries:any[];
categories:any[];page: number = 1;pageNumber: number = 0;selected: any[];priorities: any;isMultiSelectDisable: boolean;
positions:any[];Criticaltoggle: boolean = false;Hazardoustoggle: boolean = false;Inactivetoggle: boolean = false;
Instrumenttoggle: boolean = false;AutoReOrder: boolean = false;OwnerEssential: boolean = false;
componentSearchForm: FormGroup;dataSource:any[];componentPageTotal:number=0;otherfrm: FormGroup;
Assettoggle: boolean = false; firstComponent: number = 0;
componentRows: number = 200;
componentPageNumber: number = 0;

constructor(private fb: FormBuilder, private route: ActivatedRoute, private router: Router, private userManagementService: UserManagementService, private machineryService: MachineryService, private unitservice: UnitmasterService, private typeservice: TypemasterService, private swal: SwalToastService, private loader: NgxUiLoaderService, private libraryService: LibraryService,) { }


ngOnDestroy() {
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
          this.swal.infoPopUp("Your session has expired. please log in again to continue");
          this.router.navigateByUrl('/login');
        };
  this.MacSpareId = atob(this.route.snapshot.paramMap.get('id')!);
  this.Id = atob(this.route.snapshot.paramMap.get('id')!);


this.spareForm = this.fb.group({
      macSpareId: [0],
      libSpareId: ['', [Validators.required]],
      inventoryCode: ['', [Validators.required]],
      inventoryName: ['', [Validators.required]],
      libSpareAssemblyId: ['', [Validators.required]],
      makerReference: [''],
      referenceCode1: [''],
      referenceCode2: [''],
      referenceCode3:[''],
      minimumLevel:[''],
      rob:[''],
      libPositionId:[''],
      drawingNo:[''],
      reservedQuantity:[''],
      capacity:[''],
      priorityId:[''],
      reOrderQty:[''],
      electronicCode:[''],
      categoryId:[''],
      partNo:[''],
      availableQty:[''],
      critical:[''],
      hazardous:[''],
      environmentlyCritical:[''],
      inactive:[''],
      tools:[''],
      instrument:[''],
      isOwnerEssential:[''],
      ffa:[''],
      lsa:[''],
      ppe:[''],
      autoReOrder:[''],
      spareAssemblyName:['']
    });
this.componentSearchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.componentRows],
      status: ['0'],
      keyword: [''],
      macSpareId: [this.MacSpareId]
    });
this.otherfrm = this.fb.group({
      macSpareId: [0],
      accountCode: [''],
      costCenter: [''],
      assetCost: [''],
      asset: [''],
    });

this.loadRights();
this.loadCategory();
this.loadLibSpares();
this.loadPriority();
this.loadPosition();
if (parseInt(this.MacSpareId) > 0) {

       this.UpdateSpareData(this.MacSpareId);
      // this.loadComponentLink(0);
    }

}
get fm() { return this.spareForm.controls };
  get cfm() { return this.componentSearchForm.controls };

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
 tabSelect(tab) {
    if(tab=='tab2'){
      this.loadSpareComponent();
    }
    if(tab=='tab3'){
      this.getdataById(this.MacSpareId);
    }
  }
cancelEditComponent() {
   this.isMultiSelectDisable = true;
  this.IsChildSpareDisable = true;
    $("#tab1 :input").prop("disabled", true);
    $("#btnSubmit").attr("disabled", false);
    $("#btnEdit").attr("disabled", false);
    $("#btnEdit").show();
    $("#btnSubmit").hide();
  }
  editComponent() {
     this.isMultiSelectDisable = false;
    if(this.MacSpareId>0){
      this.IsChildSpareDisable = true;
    }
    else{
      this.IsChildSpareDisable = false;
    }
    $("#tab1 :input").attr("disabled", false);
    $("#btnSubmit").attr("disabled", false);
    $("#btnEdit").attr("disabled", false);
    $("#btnSubmit").show();
    $("#btnEdit").hide();
  }

 loadCategory() {
    this.typeservice.getCategories(0)
      .subscribe((response) => {
        if (response.status) {
          this.categories = response.data.filter(x => x.categoryType == 'Inventory');
        } else {
          this.categories = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
loadLibSpares() {
    this.libraryService.getSparess(0)
      .subscribe((response) => {
        if (response.status) {
          this.spareLibraries = response.data;
        } else {
          this.spareLibraries = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  getLink(Id) {
    return `${btoa(Id)}`;
  }
UpdateSpareData(id){
    this.machineryService.GetSpareMachineryById(id)
      .subscribe((response) => {
        if (response.status) {
          this.spareForm.patchValue(response.data);
          this.inventoryName = this.spareForm.controls.inventoryName.value;
          //  this.fillMaintenanceCode(response.data.libMaintenanceId);
          this.fm.spareAssemblyName.setValue(response.data.spareAssemblyLibrary?.spareAssembly);
          setTimeout(() => {
            this.cancelEditComponent();
          }, 0);
        }
      },
        (error) => {

        });
  }

onSubmit() {
    this.loader.start();
    const formData = new FormData();
    if (this.MacSpareId > 0)
      this.spareForm.controls.macSpareId.setValue(this.MacSpareId);
    formData.append('data', JSON.stringify(this.spareForm.value));

    this.spareForm.controls.macSpareId.setValue(this.MacSpareId);
    this.machineryService.AddSpareMachinery(formData)
      .subscribe(data => {
        this.inventoryName = this.fm.inventoryName.value;
        if (data.message == "data added") {
          this.swal.success('Added successfully.');
          this.loader.stop();
          this.MacSpareId = data.componentId;
          // this.getLibComponentCode(data.componentId);
          this.cancelEditComponent();
        }

        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.loader.stop();
          this.MacSpareId = data.componentId;
          this.cancelEditComponent();
        }
        else if (data.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
          this.loader.stop();
        }
        else if (data.message == "not found") {
          this.swal.info('Data exist not exist');
          this.loader.stop();
        }
        else {
          (error) => {
            //  this.loader.stop();
          }
        }
      });
    this.loader.stop();
  }

 searchSpareAssembly($event: any) {
    this.machineryService.loadLibSpareAssemblyautodata($event.query).subscribe(
      (response) => {
        this.selected = response;
      }
    );
  }

  getEngPosts(event) {
    this.fm.libSpareAssemblyId.setValue(event.libSpareAssemblyId);
    this.spareForm.controls.libSpareAssemblyId.setValue(event.libSpareAssemblyId);
  }
  fillSpareCode(id){
this.libraryService.getSpareLibraryById(id)
      .subscribe((response) => {
        if (response.status) {
          this.fm.inventoryName.setValue(response.data.inventoryName);
          this.fm.inventoryCode.setValue(response.data.inventoryCode);
        }
})
}
 loadPriority() {
    this.typeservice.getPriorityList(0)
      .subscribe((response) => {
        if (response.status) {
          this.priorities = response.data.filter(x => x.priorityType == 'Inventory');
        } else {
          this.priorities = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
   loadPosition() {
    this.libraryService.getPostionss(0)
      .subscribe((response) => {
        if (response.status) {
          this.positions = response.data;
        } else {
          this.positions = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

//#region Linked Component

  loadSpareComponent() {
    this.cfm.pageNumber.setValue(this.componentPageNumber);
    this.cfm.pageSize.setValue(this.componentRows);
    // this.pageSize = this.cfm.pageSize.value;
    this.cfm.macSpareId.setValue(this.MacSpareId);
    this.loader.start();
    this.machineryService
      .GetComponentSpareLinkMachinery(this.componentSearchForm.getRawValue())
      .pipe(finalize(() => this.loader.stop()))
      .subscribe({
        next: (response) => {
          // this.inventoryName = this.fm.inventoryName.value;
          this.dataSource = response.data;
          this.componentPageTotal = response.total;
          if (response.total == 0) {
          this.firstComponent = 0;      // was -1, if it exists
        }
        },
        error: () => {
          this.dataSource = [];
          this.componentPageTotal = 0;
        },
      });
  }

ComponentfilteredData() {
    this.page = 1; this.pageNumber = 0;
    this.loadSpareComponent();
  }
  clearSearchInput() {
    this.cfm.keyword.setValue('');
    this.ComponentfilteredData()
  }
      onPageChange(event: any) {
      if (event == undefined) {
        
      }
      else {
        this.firstComponent = event.first;   // add
        this.componentRows = event.rows;
        this.componentPageNumber  = event.page;
        this.loadSpareComponent();
      }
    }
//#endregion

//#region  Other Tab

 onSubmitOther(form: any) {
    this.loader.start();
    let formValues = form.value;
    formValues.macSpareId = this.MacSpareId;
    const fmdata = new FormData();
    fmdata.append('data', JSON.stringify(formValues));
    this.machineryService.AddSpareMachineryOther(fmdata)
      .subscribe(res => {

        if (res.message == "data added") {
          this.swal.success('Added successfully.');
          this.loader.stop();
          this.cancelEditComponent();
        }
        else if (res.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.loader.stop();
          this.cancelEditComponent();
        }
        else if (res.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
          this.loader.stop();
        }
        else if (res.message == "not found") {
          this.swal.info('Data exist not exist');
          this.loader.stop();
        }
        else {
          (error) => {

          }

        }
      });
    this.loader.stop();
  }
editOtherComponent() {
    $("#tab3 :input").attr("disabled", false);
    $("#btnSubmit2").attr("disabled", false);
    $("#btnEdit2").attr("disabled", false);
    $("#btnSubmit2").show();
    $("#btnEdit2").hide();
  }
    getdataById(id) {
     this.machineryService.GetSpareMachineryById(id)
      .subscribe((response) => {
        if (response.status) {
          this.otherfrm.patchValue(response.data);
          this.cancelEditComponent();
        }
      },
        (error) => {

        });
  }
//#endregion

}
