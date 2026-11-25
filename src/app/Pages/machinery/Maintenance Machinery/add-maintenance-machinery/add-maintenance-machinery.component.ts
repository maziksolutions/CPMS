import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { DialogService } from 'primeng/dynamicdialog';
import { PaginatorState } from 'primeng/paginator';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { MachineryNavEnum, moduleEnum } from 'src/app/Pages/Shared/rights-enum';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { LibraryService } from 'src/app/services/library.service';
import { MachineryService } from 'src/app/services/machinery.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { finalize } from 'rxjs/operators';

declare let $, Swal: any;
@Component({
  selector: 'app-add-maintenance-machinery',
  templateUrl: './add-maintenance-machinery.component.html',
  styleUrls: ['./add-maintenance-machinery.component.css'],
    providers: [DialogService]
})
export class AddMaintenanceMachineryComponent implements OnInit {
MaintenanceId:any;Id: any;maintenanceForm: FormGroup;selection: any[];
rows: number = 200; PageTotal:number=0;
rights: RightsModel;jobName:string;IsChildMaintenanceDisable: boolean;maintenanceLibraries:any[];
jobCode:any;jobTypes:any[];jobGroups:any[];responsibilities:any[];categories:any[];linkedComponents:any[];
  componentSearchForm: FormGroup; page: number = 1;pageNumber: number = 0;firstComponentLinked: number = 0;

constructor(private fb: FormBuilder, private route: ActivatedRoute,
    private exportExcelService: ExportExcelService, private router: Router, private userManagementService: UserManagementService, 
    private machineryService: MachineryService, private unitservice: UnitmasterService, private TypemasterService: TypemasterService, 
    private swal: SwalToastService, private loader: NgxUiLoaderService, private libraryService: LibraryService,) { }

ngOnDestroy() {
    $('#maintenanceMachinery').removeClass('active');
  }
  ngAfterViewInit() {
    setTimeout(() => {
      $('#maintenanceMachinery').addClass('active');
    }, 500)
  }

ngOnInit(): void {

  const userSession = localStorage.getItem(Keys.token);
      if (userSession == null || userSession == '' || userSession == undefined) {
        this.swal.infoPopUp("Your session has expired. please log in again to continue");
        this.router.navigateByUrl('/login');
      };
this.MaintenanceId = atob(this.route.snapshot.paramMap.get('id')!);
this.Id = atob(this.route.snapshot.paramMap.get('id')!);

this.maintenanceForm = this.fb.group({
      macMaintenanceId: [0],
      jobName: ['', [Validators.required]],
      jobCode: ['', [Validators.required]],
      libMaintenanceId: ['', [Validators.required]],
      jobTypeId: [''],
      jobGroupId: [''],
      categoryId: [''],
      responsibilityId:[''],
      initialFrequency: [''],//New
      permitToWork: [''],
      isPhotoMandatory: [''],
      companyApproval: [''],
      techForm: [''],
      moc: [''],
      isUnitBased: [''],
      isConditionBased: [''],
      riskAssessment: [''],
      safetyChecklist: [''],
      includeWindowAfter: [''],
      safetyProcedure:[''],
      operationalProcedure:[''],
      scheduleReference:[''],
      procedureReference:[''],
    });

 this.componentSearchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      excel: [''],
      maintenanceId: [this.MaintenanceId]
    });
  this.loadRights();
  this.loadMaintenancecomponent();
  this.loadJobType();
  this.loadJobGroup();
  this.loadCategory();
  this.loadResponsibility();
if (parseInt(this.MaintenanceId) > 0) {

       this.UpdateMaintenanceData(this.MaintenanceId);
      // this.loadComponentLink(0);
    }

}
get fm() { return this.maintenanceForm.controls };
get csfm() { return this.componentSearchForm.controls };

 tabSelect(tab) {
    if(tab=='tab2'){
      this.loadLinkedComponents(this.MaintenanceId);
    }
  }


  loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, MachineryNavEnum.MaintenanceMachinery).subscribe((response) => {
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

UpdateMaintenanceData(id) {
    this.machineryService.GetMaintenanceMachineryById(id)
      .subscribe((response) => {
        if (response.status) {
          this.maintenanceForm.patchValue(response.data);
          this.jobName = this.maintenanceForm.controls.jobName.value;
           this.fillMaintenanceCode(response.data.libMaintenanceId);
          setTimeout(() => {
            this.cancelEditComponent();
          }, 0);
        }
      },
        (error) => {

        });
  }
 cancelEditComponent() {
  this.IsChildMaintenanceDisable = true;
    $("#tab1 :input").prop("disabled", true);
    $("#btnSubmit").attr("disabled", false);
    $("#btnEdit").attr("disabled", false);
    $("#btnEdit").show();
    $("#btnSubmit").hide();
  }
  editComponent() {
    if(this.MaintenanceId>0){
      this.IsChildMaintenanceDisable = true;
    }
    else{
      this.IsChildMaintenanceDisable = false;
    }
    $("#tab1 :input").attr("disabled", false);
    $("#btnSubmit").attr("disabled", false);
    $("#btnEdit").attr("disabled", false);
    $("#btnSubmit").show();
    $("#btnEdit").hide();
  }

 onSubmit() {
    this.loader.start();
    const formData = new FormData();
    if (this.MaintenanceId > 0)
      this.maintenanceForm.controls.macMaintenanceId.setValue(this.MaintenanceId);
    formData.append('data', JSON.stringify(this.maintenanceForm.value));

    this.maintenanceForm.controls.macMaintenanceId.setValue(this.MaintenanceId);
    this.machineryService.AddMaintenanceMachinery(formData)
      .subscribe(data => {
        this.jobName = this.fm.jobName.value;
        if (data.message == "data added") {
          this.swal.success('Added successfully.');
          this.loader.stop();
          this.MaintenanceId = data.componentId;
          // this.getLibComponentCode(data.componentId);
          this.cancelEditComponent();
        }

        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.loader.stop();
          this.MaintenanceId = data.componentId;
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

 loadMaintenancecomponent() {
    this.libraryService.getMaintenanceLibrary(0)
      .subscribe((response) => {
        if (response.status) {
          this.maintenanceLibraries = response.data;
        } else {
          this.maintenanceLibraries = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
fillMaintenanceCode(id){
this.machineryService.GetMaintenanceLibNameCode(id)
      .subscribe((response) => {
        if (response.status) {
          this.fm.jobName.setValue(response.data.jobName);
          this.fm.jobCode.setValue(response.data.jobCode);
          this.jobCode = response.data.jobCode;
        }
})
}

loadJobType() {
    this.unitservice.getJobTypes(0)
      .subscribe((response) => {
        if (response.status) {
          this.jobTypes = response.data;
        } else {
          this.jobTypes = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
loadJobGroup() {
    this.unitservice.getJobGroups(0)
      .subscribe((response) => {
        if (response.status) {
          this.jobGroups = response.data;
        } else {
          this.jobGroups = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  loadCategory() {
    this.TypemasterService.getCategories(0)
      .subscribe((response) => {
        if (response.status) {
          this.categories = response.data.filter(x => x.categoryType == 'Maintenance');
        } else {
          this.categories = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

    loadResponsibility() {
    this.userManagementService.getUserPostions(0)
      .subscribe((response) => {
        if (response.status) {
          this.responsibilities = response.data
        } else {
          this.responsibilities = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  getLink(Id) {
    return `${btoa(Id)}`;
  }

//#region  Tab 2 

loadLinkedComponents(id) {
  this.selection = [];
  this.csfm.pageNumber.setValue(this.pageNumber);
  this.csfm.pageSize.setValue(this.rows);
  this.csfm.maintenanceId.setValue(this.MaintenanceId);
  this.loader.start();
  this.machineryService.getMacComponentsByJobId(this.componentSearchForm.value)
    .pipe(finalize(() => this.loader.stop()))
    .subscribe({
      next: (response) => {
        if (response.status) {
          this.linkedComponents = response.data;
          this.PageTotal = response.total;
        } else {
          this.linkedComponents = [];
          this.PageTotal = 0;
        }
      },
      error: () => {
        this.linkedComponents = [];
        this.PageTotal = 0;
        this.swal.info('Something went wrong. Please try again.');
      }
    });
}

applyComponentLinksFilter() {
    this.page = 1; this.pageNumber = 0;
    this.loadLinkedComponents(this.MaintenanceId);
  }


  onPageChangeComp(event: any) {
    
    if (event == undefined) {

    }
    else {
      this.firstComponentLinked = event.first;
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loadLinkedComponents(this.MaintenanceId);
    }
  }

    // onChangePageComponentLink(event: PaginatorState) {
    //   this.firstComponentLinked = event.first ?? 0;
    // }
    
//#endregion

}
