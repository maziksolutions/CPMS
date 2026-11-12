import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { finalize } from 'rxjs';
import { PageChangeEvent } from 'src/app/Pages/common/pagination/table-paginator/table-paginator.component';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { moduleEnum, VesselLevelNavEnum } from 'src/app/Pages/Shared/rights-enum';
import { LibraryService } from 'src/app/services/library.service';
import { MachineryService } from 'src/app/services/machinery.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselLevelService } from 'src/app/services/vessel-level.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
declare let  $: any;
@Component({
  selector: 'app-add-ship-spare',
  templateUrl: './add-ship-spare.component.html',
  styleUrls: ['./add-ship-spare.component.css']
})
export class AddShipSpareComponent implements OnInit{
ShipSpareId:any;VesselId:any;shipSpareForm: FormGroup;categorylist:any[];
isMultiSelectDisable: boolean;spareName:string;VesselName:string;pkey: number = 0; Criticaltoggle: boolean = false;
IsChildSpareDisable: boolean;otherfrm: FormGroup;rights: RightsModel;inventoryName:string;spareMachineries:any[];
selected: any[];priorities:any[];positions:any[];categories:any[];Hazardoustoggle: boolean = false;Inactivetoggle: boolean = false;componentSearchForm: FormGroup;rows: number = 200;page: number = 1;pageNumber: number = 0;dataSource:any[];Assettoggle:boolean=false;
Instrumenttoggle: boolean = false;AutoReOrder: boolean = false;OwnerEssential: boolean = false;componentPageTotal:number=0;
componentRows: number = 200; componentPageNumber: number = 0; firstComponent: number = 0;

constructor(private fb: FormBuilder, private route: ActivatedRoute, private router: Router,private swal: SwalToastService,  private ngxUiLoaderService: NgxUiLoaderService,private vesselLevelService: VesselLevelService,private userManagementService: UserManagementService,private typeservice: TypemasterService, private unitmasterService: UnitmasterService,private libraryService:LibraryService,private machineryService: MachineryService,private vesselManagementService: VesselManagementService,private loader: NgxUiLoaderService,) { }


ngOnDestroy() {
    $('#shipSpare').removeClass('active');
  }


ngOnInit(): void {
$('#shipSpare').addClass('active');

 this.ShipSpareId = atob(this.route.snapshot.paramMap.get('id')!);
    this.VesselId = atob(this.route.snapshot.paramMap.get('vesselId')!);
this.shipSpareForm = this.fb.group({
      shipSpareId: [0],
      vesselId: [this.VesselId],
      macSpareId: [0, [Validators.required]],  
      spareId: [''],
      inventoryCode: [''],
      inventoryName: ['', [Validators.required]],
      libSpareAssemblyId: [''],
      makerReference: [''],
      referenceCode1: [''],
      referenceCode2: [''],
      referenceCode3: [''],
      minimumLevel: ['', [Validators.required]],
      rob: [''],
      libPositionId: [''],
      reservedQuantity: [''],
      capacity: [''],
      priorityId: [''],
      reOrderQty: [''],
      electronicCode: [''],  // readonly field
      categoryId: [''],
      partNo: [''],
      availableQty: [''],
      critical: [''],
      hazardous: [''],
      environmentlyCritical: [''],
      inactive: [''],
      tools: [''],
      instrument: [''],
      ffa: [''],
      lsa: [''],
      ppe: [''],
      autoReOrder: [''],
      isOwnerEssential: [''],
      partPositionNumber: [''],
      spareAssemblyName: [''],

});
 this.otherfrm = this.fb.group({
      shipSpareId: [0],
      accountCode: [''],
      costCenter: [''],
      assetCost: [''],
      asset: [''],
    });
this.componentSearchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.componentRows],
      status: ['0'],
      keyword: [''],
      shipSpareId: [this.ShipSpareId],
      vesselId:[this.VesselId]
    });

if (parseInt(this.ShipSpareId) > 0) {
      this.getdatabySpareId(this.ShipSpareId);
      //this.cancelEditComponent();
    }
this.tabSelect('tab1');
this.loadRights();
this.getVesselDetails();
}

get fm() { return this.shipSpareForm.controls };
 get cfm() { return this.componentSearchForm.controls };
 loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, VesselLevelNavEnum.ShipSpare).subscribe((response) => {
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

editComponent() {
if(this.ShipSpareId>0){
      this.IsChildSpareDisable = true;
    }
    else{
      this.IsChildSpareDisable = false;
    }

    this.isMultiSelectDisable = false;
    $("#tab1 :input").attr("disabled", false);
    $("#tab3 :input").attr("disabled", false);

    $("#btnSubmit").attr("disabled", false);
    $("#btnEdit").attr("disabled", false);

    $("#btnSubmit2").attr("disabled", false);
    $("#btnEdit2").attr("disabled", false);

    $("#btnSubmit").show();
    $("#btnEdit").hide();

    $("#btnSubmit2").show();
    $("#btnEdit2").hide();
    if (this.fm.asRequired.value == true) {
      this.fm.frequency.disable();
      this.fm.frequency.reset();
      this.fm.frequencyType.disable();
      this.fm.frequencyType.reset();
      this.fm.alternateFrequencyType.disable();
      this.fm.alternateFrequencyType.reset();
      this.fm.alternateFrequency.disable();
      this.fm.alternateFrequency.reset();
    }
  }

  cancelEditComponent() {
    this.IsChildSpareDisable = true;
    this.isMultiSelectDisable = true;

    $("#tab1 :input").attr("disabled", true);
    $("#tab3 :input").attr("disabled", true);

    $("#btnSubmit").attr("disabled", false);
    $("#btnEdit").attr("disabled", false);

    $("#btnSubmit2").attr("disabled", false);
    $("#btnEdit2").attr("disabled", false);

    $("#btnEdit").show();
    $("#btnSubmit").hide();


    $("#btnEdit2").show();
    $("#btnSubmit2").hide();
  }


tabSelect(tab){
if(tab=='tab1'){
  this.loadLibSpares();
this.loadCategory();
this.loadPosition();
}
if(tab=='tab2'){
  this.componentPageNumber = 0;
  this.firstComponent = 0;
  this.loadSpareComponent();
}
}
getVesselDetails() {
    this.vesselManagementService.getVesselById(atob(this.route.snapshot.paramMap.get('vesselId')!))
      .subscribe((response) => {
        if (response.status) {
          this.VesselName = response.data["vesselName"];
          (document.getElementById('abc') as HTMLElement).focus();
        } else {
          this.VesselName = "";
          (document.getElementById('abc') as HTMLElement).focus();
        }
      },
        (error) => {
          console.log(error);
        })
  }

getdatabySpareId(id){
  this.ngxUiLoaderService.start();
this.vesselLevelService.GetShipSparebyid(id)
      .subscribe((response) => {
        if (response.status) {
          this.shipSpareForm.patchValue(response.data);
          this.otherfrm.patchValue(response.data);
          this.spareName = this.shipSpareForm.controls.inventoryName.value;
          this.pkey = response.data.shipSpareId;
          this.fm.spareAssemblyName.setValue(response.data.spareAssemblyLibrary?.spareAssembly);
            this.cancelEditComponent();
        }
        this.ngxUiLoaderService.stop();
      },
        (error) => {

        });
}
  getLink(Id) {
    return `${btoa(Id)}`;
  }

  onSubmit() {
    this.loader.start();
    const formData = new FormData();
    if (this.ShipSpareId > 0)
      this.shipSpareForm.controls.shipSpareId.setValue(this.ShipSpareId);
    formData.append('data', JSON.stringify(this.shipSpareForm.value));

       this.shipSpareForm.controls.shipSpareId.setValue(this.ShipSpareId);
    this.vesselLevelService.AddShipSpare(formData)
      .subscribe(data => {
        this.inventoryName = this.fm.inventoryName.value;
        if (data.message == "data added") {
          this.swal.success('Added successfully.');
          this.loader.stop();
          this.ShipSpareId = data.componentId;
          // this.getLibComponentCode(data.componentId);
          this.cancelEditComponent();
        }

        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.loader.stop();
          this.ShipSpareId = data.componentId;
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
  loadLibSpares() {
    this.loader.start('libSpares');
    this.machineryService
      .getSpareMachineriess(0)
      .pipe(finalize(() => this.loader.stop('libSpares')))
      .subscribe({
        next: (response) => {
          if (response.status) {
            this.spareMachineries = response.data;
          } else {
            this.spareMachineries = [];
          }
        },
        error: (error) => {
          console.log(error);
          this.spareMachineries = [];
        },
      });
  }
   fillSpareCode(id){
this.machineryService.GetSpareMachineryById(id)
      .subscribe((response) => {
        if (response.status) {
          this.fm.inventoryName.setValue(response.data.inventoryName);
          this.fm.inventoryCode.setValue(response.data.inventoryCode);
        }
})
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
    this.shipSpareForm.controls.libSpareAssemblyId.setValue(event.libSpareAssemblyId);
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

//#region  Linked Component


 loadSpareComponent() {
    this.cfm.pageNumber.setValue(this.componentPageNumber);
    this.cfm.pageSize.setValue(this.componentRows);
    this.cfm.shipSpareId.setValue(this.ShipSpareId);
    this.cfm.vesselId.setValue(this.VesselId);
    this.loader.start('spareComp');
    this.vesselLevelService.GetShipComponentSpareLink(this.componentSearchForm.getRawValue())
    .pipe(finalize(() => this.loader.stop('spareComp')))
     .subscribe({
      next: (response) => {
        this.dataSource = response.data;
        this.componentPageTotal = response.total;
        if (response.total == 0) {
          this.firstComponent = 0;
        }
      },
      error: () => {
        this.dataSource = [];
        this.componentPageTotal = 0;
      }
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

  onPageChangeComponent(event: PageChangeEvent) {
  if (event == undefined) return;
  this.firstComponent = event.first;
  this.componentRows = event.rows;
  this.componentPageNumber = event.page;
  this.loadSpareComponent();
}
  
  //   onPageChange(event: any) {
  //   if (event == undefined) {

  //   }
  //   else {
  //     this.rows = event.rows;
  //     this.pageNumber = event.page;
  //     this.loadSpareComponent();
  //   }
  // }

//#endregion
  onSubmitOther(form: any) {
    this.loader.start();
    let formValues = form.value;
    formValues.shipSpareId = this.ShipSpareId;
    const fmdata = new FormData();
    fmdata.append('data', JSON.stringify(formValues));
    this.vesselLevelService.AddShipSpareOther(fmdata)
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
}
