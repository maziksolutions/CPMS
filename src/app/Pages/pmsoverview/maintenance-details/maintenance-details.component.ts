import { Component, Input, OnInit, Optional } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { Location } from '@angular/common'; // Back button ke liye
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { environment } from 'src/environments/environment';
import { VesselLevelService } from 'src/app/services/vessel-level.service';
import { NgxUiLoaderService } from 'ngx-ui-loader';
declare let Swal, $: any;
@Component({
  selector: 'app-maintenance-details',
  templateUrl: './maintenance-details.component.html',
  styleUrls: ['./maintenance-details.component.css']
})
export class MaintenanceDetailsComponent implements OnInit {
@Input() ShipComponentJobLinkId: any; 
  MaintenanceForecast: any;
  JobCritical: boolean;
  CriticalToggle: boolean;
  SafetyProcedureData: any[] = [];
  OperationalProcedureData: any[] = [];
  ProcedureReferenceData: any[] = [];
  DocumentReferenceData: any[] = [];
  maintenanceHistoryData: any[] = [];
  displayViewPopup: boolean = false;
  procedureAttachments: any[] = [];
  operationalProcedure:any;
  atttachmentTotal: number = 0; 
  showAttachmentSection: boolean = false;
  constructor(
    @Optional() public config: DynamicDialogConfig, 
    @Optional() public ref: DynamicDialogRef,       
    private ngxUiLoaderService: NgxUiLoaderService,
    private shipmasterService: ShipmasterService,private swal: SwalToastService, private vesselLevelService: VesselLevelService
  ) { }

  ngOnInit(): void {
    const ShipComponentJobLinkId = this.config.data.ShipComponentJobLinkId;
    if (ShipComponentJobLinkId) {
      this.loadComponentJobLinkById(ShipComponentJobLinkId);
    }
  }

  loadComponentJobLinkById(ShipComponentJobLinkId) {
    this.vesselLevelService.GetmaintenanceForecastById(ShipComponentJobLinkId)
      .subscribe((response) => {
        if (response.status) {
          this.MaintenanceForecast = response.data;
          this.JobCritical = response.data?.jobCritical;
          this.CriticalToggle = response.data?.jobCritical;

          // this.SafetyProcedureData = response.data?.safetyProcedure?.replace(/\//g, ' ').split('*');
          // this.OperationalProcedureData = response.data?.operationalProcedure?.replace(/\//g, ' ').split('*');
          // this.ProcedureReferenceData = response.data?.procedureReference?.replace(/\//g, ' ').split('*');
          // this.DocumentReferenceData = response.data?.scheduleReference?.replace(/\//g, ' ').split('*');

           this.operationalProcedure = response.data.operationalProcedureId.split(',');    
           if (this.operationalProcedure && this.operationalProcedure.length > 0) {
            const opIds = this.operationalProcedure
              .map((id: any) => id.trim())
              .filter((id: any) => id)
              .join(',');

            if (opIds) {
              this.procedureAttachments = []; 
              this.loadProcedureAttachments(opIds); 
            }
          } 
          // this.SafetyProcedureData = response.data?.safetyProcedure.replace(/\//g, ' ').split('*');
          // this.OperationalProcedureData = response.data?.operationalProcedure.replace(/\//g, ' ').split('*');

          // this.ProcedureReferenceData = response.data?.procedureReference.replace(/\//g, ' ').split('*');          
          // this.DocumentReferenceData = response.data?.documentReference.replace(/\//g, ' ').split('*');


        }
        else {
          this.MaintenanceForecast = null;
        }
      });
  }

  loadProcedureAttachments(tablePkeyIds: string) {
  this.vesselLevelService.GetattachmentByOperationalProcedure(tablePkeyIds).subscribe(
    (res: any) => {
      if (res && res.status) {
        this.procedureAttachments = res.data;
        this.atttachmentTotal = this.procedureAttachments.length; 
      }
    },
    (error) => {
      console.error("Error fetching attachments:", error);
    }
  );
}

  formatRemarks(item: any) {
    return item;
  }

  getMaintenanceHistory(id) {
    this.maintenanceHistoryData = [];
    this.vesselLevelService.GetjobsHistoryByJFId(id)
      .subscribe((response) => {
        if (response.status) {
          this.maintenanceHistoryData = response.data;
        }
        else {
          this.maintenanceHistoryData = [];
        }
      });
  }

  closeModal() {
    this.ref.close();
  }
  onView() {
  this.showAttachmentSection = !this.showAttachmentSection;
}
 showAttachment(filePath) { 
    if (filePath.indexOf(".") !== -1) {
      window.open(environment.url+filePath);
    }
    else {
      this.swal.info('No attachment found');
    }
    $('.tooltip').remove();
  }
onDownloadReport(ShipComponentJobLinkId) {
    if (!ShipComponentJobLinkId) {
      this.swal.warning("Invalid Job ID. Cannot download report.");
      return;
    }
    this.ngxUiLoaderService.start();
    this.vesselLevelService.downloadJobReport(ShipComponentJobLinkId).subscribe({
      next: (blob: Blob) => {
        const fileURL = window.URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = fileURL;
        anchor.download = 'PMS_Job_Report.pdf'; 
        anchor.click();
        window.URL.revokeObjectURL(fileURL);
        this.ngxUiLoaderService.stop();
      },
      error: (err) => {
        console.error('PDF download failed', err);
        this.ngxUiLoaderService.stop();
      }
    });
  }
}