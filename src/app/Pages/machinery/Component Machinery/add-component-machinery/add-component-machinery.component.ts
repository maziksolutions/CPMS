import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { MachineryNavEnum, moduleEnum } from 'src/app/Pages/Shared/rights-enum';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { LibraryService } from 'src/app/services/library.service';
import { MachineryService } from 'src/app/services/machinery.service';
import { PmsgroupService } from 'src/app/services/pmsgroup.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
declare let $, Swal: any;
@Component({
  selector: 'app-add-component-machinery',
  templateUrl: './add-component-machinery.component.html',
  styleUrls: ['./add-component-machinery.component.css']
})
export class AddComponentMachineryComponent implements OnInit{
ComponentId: any;componentForm: FormGroup;componentName: any;isMultiSelectDisable: boolean;
  rights: RightsModel;componentLibraries:any[];

constructor(private fb: FormBuilder, private route: ActivatedRoute,
    private exportExcelService: ExportExcelService, private router: Router, private userManagementService: UserManagementService, private machineryService: MachineryService, private unitService: UnitmasterService, private typeService: TypemasterService,private swal: SwalToastService, private loader:NgxUiLoaderService,private libraryService: LibraryService,) {}

 ngOnDestroy() {
    $('#component').removeClass('active');
  }
  ngAfterViewInit() {
    setTimeout(() => {
      $('#component').addClass('active');
    }, 500)
  }

  ngOnInit(): void {
     const userSession = localStorage.getItem(Keys.token);
        if (userSession == null || userSession == '' || userSession == undefined) {
          this.swal.infoPopUp("Your session has expired. please log in again to continue")
          this.router.navigateByUrl('/login');
        };

    this.ComponentId = atob(this.route.snapshot.paramMap.get('id')!);
    this.componentForm = this.fb.group({
      macComponentId: [0],
      componentName: ['', [Validators.required]],
      componentCode: ['', [Validators.required]],
      libComponentId: [''],
      makerId: [''],
      modelNo: [''],
      capacity: [''],
      drawingNo: [''],
      partNo: [''],
      cmsId: [''],
      quantityOrSet: [''],
      accountCode: [''],
      unitBased: [''],
      isCritical: [''],
      isOwnerEssential: [''],
      isActive: [''],
      spare: [''],
      tools: [''],
      instrument: [''],
      environmentlyCritical: [''],
      power: [''],
      poles: [''],
      rpm: [''],
      volts: [''],
      aMPs: [''],
      hz: [''],
      firingOrder: [''],
      frameType: [''],
      specifications: [''],
      iMONo: [''],
      isSourceCounter: [''],
      isChildCounter: [''],
      sourceCounterId: ['']

    });
this.loadRights();
this.loadLibrarycomponent();
 if (parseInt(this.ComponentId) > 0) {

    this.UpdateComponentData(this.ComponentId);

 }
  }

  get fm() { return this.componentForm.controls };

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

    UpdateComponentData(id) {
    this.machineryService.GetComponentMachineryById(id)
      .subscribe((response) => {
        if (response.status) {
          this.componentForm.patchValue(response.data);
          this.cancelEditComponent();
          this.componentName = this.componentForm.controls.componentName.value;

        }
      },
        (error) => {

        });
  }
cancelEditComponent() {
    this.isMultiSelectDisable = true;
    $("input").attr("disabled", true);
    $("#btnSubmit").attr("disabled", false);
    $("#btnEdit").attr("disabled", false);

    $("#btnEdit").show();
    $("#btnSubmit").hide();
  }
 editComponent() {
    this.isMultiSelectDisable = false;
    $("input").attr("disabled", false);
    $("#btnSubmit").attr("disabled", false);
    $("#btnEdit").attr("disabled", false);

    $("#btnSubmit").show();
    $("#btnEdit").hide();
  }
 onSubmit() {

    if (this.fm.quantity.value <= 0) {
      this.swal.info('Quantity value could not be in negative .Please check..');
      return;
    }
    this.loader.start();
    const formData = new FormData();
    if (this.ComponentId > 0)
      this.componentForm.controls.macComponentId.setValue(this.ComponentId);
    formData.append('data', JSON.stringify(this.componentForm.value));

    this.componentForm.controls.macComponentId.setValue(this.ComponentId);
    this.machineryService.AddComponentMachinery(formData)
      .subscribe(data => {
        this.componentName = this.fm.componentName.value;
        if (data.message == "data added") {
          this.swal.success('Added successfully.');
          this.loader.stop();
          this.ComponentId = data.componentId;
          this.cancelEditComponent();
        }

        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.loader.stop();
          this.ComponentId = data.componentId;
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

 loadLibrarycomponent() {
    this.libraryService.getComponentLibraries(0)
      .subscribe((response) => {
        if (response.status) {
          this.componentLibraries = response.data;
          (document.getElementById('abc') as HTMLElement).focus();
        } else {
          this.componentLibraries = [];
          (document.getElementById('abc') as HTMLElement).focus();
        }
      },
        (error) => {
          console.log(error);
        })
  }

}
