import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { MachineryService } from 'src/app/services/machinery.service';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { VesselLevelService } from 'src/app/services/vessel-level.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
declare let Swal, $: any;
@Component({
  selector: 'app-add-ship-component',
  templateUrl: './add-ship-component.component.html',
  styleUrls: ['./add-ship-component.component.css']
})
export class AddShipComponentComponent implements OnInit {
ShipComponentId:any;VesselId:any;shipComponentForm: FormGroup;
isMultiSelectDisable: boolean;shipComponentName:string;VesselName:string;
selected: any[];counterComponents:any[];workingPositions:any[];storagePositions:any[];




constructor(private fb: FormBuilder, private route: ActivatedRoute, private router: Router, private http: HttpClient,
     private exportExcelService: ExportExcelService, private swal: SwalToastService,  private ngxUiLoaderService: NgxUiLoaderService,private vesselLevelService: VesselLevelService,private vesselManagementService: VesselManagementService,private shipmasterService: ShipmasterService ,private machineryService: MachineryService) { }

 ngOnDestroy() {
    $('#shipComponent').removeClass('active');
  }

ngOnInit(): void {
$('#shipComponent').addClass('active');

 this.ShipComponentId = atob(this.route.snapshot.paramMap.get('id')!);
    this.VesselId = atob(this.route.snapshot.paramMap.get('vesselId')!);

this.shipComponentForm = this.fb.group({
shipComponentId: [0],
macComponentId: [0],
shipComponentName: ['', [Validators.required]],
shipComponentCode: ['', [Validators.required]],
vesselId: [this.VesselId],
serialNo: [''],
installationDate: [''],
runningHours: [''],
counterUpdateDate: [''],
power: [''],
rpm: [''],
voltage: [''],
isSourceCounter: [''],
isChildCounter: [''],
sourceCounterId: [''],
isDataOverridden: [''],
setNo: [''],
storePositionId: [''],
workPositionId: [''],
machineryComponentSearchvalue: [''],
});
this.getVesselDetails();
this.loadPositions();
this.loadStoragePositions();
this.loadCounterComponents();
 if (parseInt(this.ShipComponentId) > 0) {
      this.UpdateComponentData(this.ShipComponentId);
    } else
      this.editComponent();

}
get fm() { return this.shipComponentForm.controls };

tabSelect(tab) {
    // if (tab == 'tab2') {
    //   this.loadComponentSpare(0);
    // }
    // if (tab == 'tab3') {
    //   this.loadChildComponents();

    // }
    // if (tab == 'tab5') {
    //   this.loadComponentJobLink(0);

    // }
    // if (tab == 'tab6') {
    //   this.fillattachmenttype();
    //   this.loadattachment(0);
    // }
  }

editComponent() {
    this.isMultiSelectDisable = false;
    $("#tab1 :input").attr("disabled", false);
    $("#btnSubmit").attr("dirty", false);
    $("#btnEdit").attr("disabled", false);

    $("#btnSubmit").show();
    $("#btnEdit").hide();
  }

cancelEditComponent() {
    this.isMultiSelectDisable = true;
    $("#tab1 :input").attr("disabled", true);
    $("#btnSubmit").attr("disabled", false);
    $("#btnEdit").attr("disabled", false);

    $("#btnEdit").show();
    $("#btnSubmit").hide();
  }


UpdateComponentData(id) {
    this.vesselLevelService.GetShipComponentById(id)
      .subscribe((response) => {
        if (response.status) {
          this.shipComponentForm.patchValue(response.data);
          this.cancelEditComponent();
          this.getMachineryComponentName(response.data.macComponentId)
          this.shipComponentName = this.shipComponentForm.controls.shipComponentName.value;
          if (response.data.componentId != null || response.data.componentId > 0) {
            this.shipComponentForm.controls.componentCode.setValue(response.data.componentMaster.componentCode)
          }
        }
      },
        (error) => {

        });
  }

getMachineryComponentName(id){
  this.machineryService.GetComponentMachineryById(id)
          .subscribe((response) => {
            if (response.status) {
this.fm.machineryComponentSearchvalue.setValue(response.data.componentName);
            }
          },
            (error) => {
    
            });
}


onSubmit() {
    this.ngxUiLoaderService.start();
    const formData = new FormData();
    if (this.ShipComponentId > 0)
      this.shipComponentForm.controls.shipComponentId.setValue(this.ShipComponentId);
    formData.append('data', JSON.stringify(this.shipComponentForm.value));
    this.vesselLevelService.AddShipComponent(formData)
      .subscribe(data => {
        this.shipComponentName = this.fm.shipComponentName.value;
        if (data.message == "data added") {
          this.swal.success('Added successfully.');
          this.ngxUiLoaderService.stop();
          this.ShipComponentId = data.componentId;
          this.cancelEditComponent();
        }

        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.ngxUiLoaderService.stop();
          this.ShipComponentId = data.componentId;
          this.cancelEditComponent();
        }
        else if (data.message == "duplicateCode") {
          this.swal.info('Component Code already exist. Please enter a unique Code for this vessel.');
          this.ngxUiLoaderService.stop();
        }
        else if (data.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
          this.ngxUiLoaderService.stop();
        }
        else if (data.message == "not found") {
          this.swal.info('Data exist not exist');
          this.ngxUiLoaderService.stop();
        }
        else {
          (error) => {
            this.ngxUiLoaderService.stop();
          }
        }
      });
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
getLink(Id) {
    return `${btoa(Id)}`;
  }


getMachineryComponents(job) {
    this.shipComponentForm.controls.macComponentId.setValue(job.macComponentId);
  }

search($event: any) {

    this.vesselLevelService.loadautoMachineryComponents($event.query).subscribe(
      (response) => {
        this.selected = response;
      }
    );
  }
loadCounterComponents() {
    this.vesselLevelService.getShipComponents(0)
      .subscribe((response) => {
        if (response.status) {
          this.counterComponents = response.data.filter(x=>x.isSourceCounter==true);
        } else {
          this.counterComponents = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

loadPositions() {
    this.shipmasterService.getworkingPositionByVessel(0, this.VesselId)
      .subscribe((response) => {
        if (response.status) {
          this.workingPositions = response.data;
        } else {
          this.workingPositions = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
loadStoragePositions() {
    this.shipmasterService.getStoragePositionByVessel(0, this.VesselId)
      .subscribe((response) => {
        if (response.status) {
          this.storagePositions = response.data;
        } else {
          this.storagePositions = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

}
