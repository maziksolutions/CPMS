import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import * as moment from 'moment';
import { PmsgroupService } from 'src/app/services/pmsgroup.service';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { environment } from 'src/environments/environment';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
declare let Swal, $: any;
@Component({
  selector: 'app-job-completion',
  templateUrl: './job-completion.component.html',
  styleUrls: ['./job-completion.component.css']
})
export class JobCompletionComponent implements OnInit{
  WorkOrderId: any; workOrderForm: FormGroup; attachmentfrm: FormGroup; WorkOrderSpareForm: FormGroup;
  pkey: number = 0;
  ShipComponentJobLinkId: any;
  workOrderDetails: any; flag;
  compConditions: any;myFiles: string[] = [];
  cause: any;spareDeletetooltip: any;
  shipCompoId: any;
  spareflag;
  ReferenceData: any;
  ShipOperationalData: any;
  ProcedureData: any; @ViewChild('attachments') fileInput: ElementRef;
  DocumentReferenceData: any;
  SafetyProcedureData: any;
  OperationalProcedureData: any;
  ProcedureReferenceData: any;
  VesselId: any;alternateFrequencyType:any;
  shipCompId: any;workSparesdataSource:any[]; RiskAssesmentAttachment: any;
  SafetyChecklistAttachment: any;
  CompanyApprovalAttachment: any;
  TechformAttachment: any;
  ManagementOfChangeAttachment: any;
  procedureReferenceData: any; documentReferenceData: any;
  private selectedAccessModules: any[] = [];
  private selectedReasons: any[] = [];
  dataSpareSource: any[];
  isResaonCheck: any = false;
  isprocedureChecked: any = false;
permitToWork:boolean=false;
  responsibilities: any;
  CounterValue: any;
  reasons: any;  selectionattachment:any[];
  attachmentdataSource:any[];
  attachmentdownloaddataSource: any;
  fileToUpload: File; fileUrl;
  listOfFiles: any[] = [];
  FileName: string = "Choose file";
  fileList: File[] = [];
  attachmenttypelist: any;
  VesselName: any;
  selection:any[];
  spareSelection:any[];
  ShipMaintenanceId: any;
  dataSource:any[];  RiskAssessmentToggle: boolean = false;
  SafetyToggle: boolean = false;
  TechFormToggle: boolean = false;
  CompanyApprovalToggle: boolean = false;
  IsPhotoMandatoryToggle: boolean = false;
  RARequiredToggle: boolean = false;
frequencyType:any;
  NewFilePath: any;
  workOrderStatus: any;
  currentDate: any;
  status: string;
  isCounterBased: any = 0;
  safetyProcedure:any; operationalProcedure:any; documentReference:any;  procedureReference:any;
  abcdef: any;
  abcdefg: any;
  IsDeleted: any;

  currentPage: number = 0; // The current page for pagination
  pageSize: number = 20; // Items per page
  totalRecords:number=0;

searchFormSpareParts: FormGroup;
nextScheduleDate:any;
estScheduleDate:any;
windowStart:any;
windowEnd:any;
nonRoutineValue:any;
showCounterMessage:boolean=false;isCounterOutOfRange: boolean = false;alternateFrequencyTypeHourly: any;
dueDateData:any;conterData:any;showReason = false;dateBefore:any;dateAfter:any;causeType:any;filteredCause:any;minCounter: number;maxCounter: number;

  constructor(private elementRef: ElementRef, private route: ActivatedRoute, private shipmasterService: ShipmasterService,
    private fb: FormBuilder, private unitmasterService: UnitmasterService, private pmsGroupService: PmsgroupService,
    private userManagementService: UserManagementService, private swal: SwalToastService, private typemasterService: TypemasterService, private router: Router, private loader: NgxUiLoaderService,) { }

  ngOnInit(): void {
    $('#maintenanceForecast').addClass('active');
    this.currentDate = moment(new Date()).format('YYYY-MM-DD');
    this.WorkOrderId = atob(this.route.snapshot.paramMap.get('id')!);
    this.ShipComponentJobLinkId = atob(this.route.snapshot.paramMap.get('forcastId')!);
    this.workOrderForm = this.fb.group({
      workOrderId: [0],
      shipMaintenanceId: [0],
      shipComponentJobLinkId: [0],
      responsibilityId: [''],
      targetDate: [''],
      workOrderNo: [''],
      timeTaken: [''],
      plannedDate: [''],
      componentConditionId: [''],
      componentConditionAfterId: [''],
      symptoms:[''],
      completionDate: [''],
      lastCounterValue: [''],
      currentCounterValue: [''],
      nonRoutine: [''],
      maintenanceCause: [''],
      completionRemarks: [''],
      overDueRemarks: [''],
      workOrderStatus: [''],
      unplannedReason:[''],
      maintenanceType:['']
    });

    this.attachmentfrm = this.fb.group({
      shipAttachmentId: [0],
      attachmentTypeId: ['', [Validators.required]],
      tableName: ['tblShipWorkOrder'],
      tablePkeyId: [this.WorkOrderId],
      pageName: ['Work Order'],
      attachment: [''],
      description: [''],
    });

    this.WorkOrderSpareForm = this.fb.group({
      workOrderSpareId: [0],
      workOrderId: [this.WorkOrderId],
      shipSpareId: [''],
      rob: [''],
      consumed: [''],
      drawingNumber: [''],
      partNo: [''],
    });
    localStorage.setItem('JC', 'True');
    
this.searchFormSpareParts = this.fb.group({
  shipCompoId: [''],
  workOrderId: [''],
  pageNumber: [''],
  pageSize: [''],
  keyword: [''],
});


    this.loadProcedure();
    // this.loadReference();
    
    this.loadCause();
    this.loadType();
    this.loadCompCondition();
    this.loadResponsibility();
    this.loadReasonMaster();
    this.getdatabymaintenance(this.WorkOrderId);
    this.LoadWorkOrderSpares(0);   
    this.loadattachment(0);
    this.fillattachmenttype();
    // this.downloadLoadAttachment();
     this.workOrderForm.get('currentCounterValue')?.valueChanges
    .pipe(
      debounceTime(500),
      distinctUntilChanged() 
    )
    .subscribe(val => {
      if (val !== null && val !== '') {
        const isValid = this.checkCounterValue(val);
        this.isCounterOutOfRange = !isValid;  
    } else {
      this.isCounterOutOfRange = false;
    }
    });
  }

  get afm() { return this.attachmentfrm.controls };
  get wosfm() { return this.WorkOrderSpareForm.controls };
  get fm() { return this.workOrderForm.controls };
get spfm() { return this.searchFormSpareParts.controls }

  addRemarks() {
    if (this.selectedAccessModules.length > 0) {
      this.isprocedureChecked = true;
    }
    else {
      this.isprocedureChecked = false;
    }
    var strRemarks = this.selectedAccessModules.join('. ');
    this.workOrderForm.controls.completionRemarks.setValue(strRemarks);
    this.closeModalPlan();
  }

  getDivData(SafetyProcedureData) {
    var str = SafetyProcedureData;
    var keywords = str?.slice(
      str.indexOf('#') + 1,
      str.lastIndexOf('$'),
    );
    $.each(keywords?.split('/'), function (_, word) {
      var lbl = $('<label />', { text: word }),
        box = $('<input />', { type: 'checkbox', name: word, checked: 'checked' });

      lbl.prepend(box).appendTo('#divSaf');
      $('#divSaf').append('</br>')
    });

    var opStr = this.OperationalProcedureData;
    var opWords = opStr?.slice(
      opStr.indexOf('#') + 1,
      opStr.lastIndexOf('$'),
    );

    $.each(opWords?.split('/'), function (_, word) {
      var lbl = $('<label />', { text: word }),
        box = $('<input />', { type: 'checkbox', name: word });

      lbl.prepend(box).appendTo('#divOp');
      $('#divOp').append('</br>')
    });


  }

  loadCompCondition() {
    this.unitmasterService.getComponentConditions(0)
      .subscribe(response => {
        this.compConditions = response.data;
      })
  }

  loadCause() {
    this.pmsGroupService.getCauses(0)
      .subscribe(response => {
        this.cause = response.data;
        this.filteredCause = this.cause;
      })
  }

  loadType() {
    this.pmsGroupService.getType(0)
      .subscribe(response => {
        this.causeType = response.data;

        if (this.showReason) {
          const unplanned = this.causeType.find(x => x.toLowerCase() === 'unplanned');
          if (unplanned) {
            this.workOrderForm.patchValue({
              maintenanceType: unplanned
            });
             this.loadCauseByType(unplanned);
          }
        }
      });
  }

  loadCauseByType(type: string) {
  this.filteredCause = this.cause.filter(x => x.type === type);
}

  loadResponsibility() {
    this.userManagementService.getUserPostions(0)
      .subscribe((response) => {
        if (response.status) {
          this.responsibilities = response.data;
        } else {
          this.responsibilities = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  getdatabymaintenance(id) {
    this.shipmasterService.getjobCompletionbyid(id)
      .subscribe((response) => {
        if (response.status) {

          // var counterDetails = this.workOrderDetails?.shipComponentJobLink?.alternateFrequency;
          
          // if (counterDetails > 0) this.isCounterBased = true;
          // else this.isCounterBased = false;
          
          this.workOrderDetails = response.data;
          this.permitToWork = this.workOrderDetails.shipMaintenanceMaster.permitToWork;
          this.alternateFrequencyType =  this.workOrderDetails.shipComponentJobLink.alternateFrequencyType;
          this.frequencyType = this.workOrderDetails.shipComponentJobLink.frequencyType;
          this.workOrderStatus = this.workOrderDetails.workOrderStatus;
          this.RiskAssessmentToggle = response.data.shipMaintenanceMaster?.riskAssesment;
          this.SafetyToggle = response.data.shipMaintenanceMaster?.riskAssesment;
          this.TechFormToggle = response.data.shipMaintenanceMaster?.techForm;
          this.CompanyApprovalToggle = response.data.shipMaintenanceMaster?.companyApproval;
          this.IsPhotoMandatoryToggle = response.data.shipMaintenanceMaster?.isPhotoMandatory;
          this.RARequiredToggle = response.data.raRequired;
          this.ShipMaintenanceId = response.data.shipMaintenanceMaster?.shipMaintenanceId;

          this.VesselId = response.data.shipComponentJobLink?.vessel?.vesselId;
          this.shipCompoId = this.workOrderDetails?.shipComponentJobLink?.components?.shipComponentId;
          this.workOrderForm.patchValue(response.data);          
          
          if (response.data.targetDate != null && response.data.targetDate != undefined)
            this.workOrderForm.controls.targetDate.setValue(response.data.targetDate.split("T")[0]);
          this.workOrderForm.controls.componentConditionId.setValue('');
          this.workOrderForm.controls.maintenanceCause.setValue('');       
         

          this.nextScheduleDate = response.data.jobForecast?.nextScheduleDate;
          this.estScheduleDate = response.data.jobForecast?.estScheduleDate;
          this.windowStart = response.data.shipComponentJobLink?.windowStart;
          this.windowEnd = response.data.shipComponentJobLink?.windowEnd;
          this.nonRoutineValue =response.data.shipMaintenanceMaster?.maintenanceMaster?.nonRoutineValue;

          this.checkOverDue(this.nextScheduleDate, this.estScheduleDate, this.windowStart, this.windowEnd, this.nonRoutineValue,new Date());
          // this.loadCounterName(response.data.shipComponentJobLink?.shipComponentId);
          this.alternateFrequencyTypeHourly = response.data.shipComponentJobLink?.alternateFrequencyType;
          if (this.alternateFrequencyTypeHourly === 'Hourly') {
           this.isCounterBased = true;
            this.loadCurrentCounterValue(response.data.shipComponentJobLink?.components?.counterId);
            this.workOrderForm.get('currentCounterValue')?.enable();
          }
          else {
            this.isCounterBased = false;
            this.workOrderForm.get('currentCounterValue')?.disable();
          }
          this.loadDueDate(response.data.shipComponentJobLink?.shipComponentJobLinkId)
          this.loadCounterData(response.data.shipComponentJobLink?.components?.counterId)
          this.ShipMaintenanceAttachment(response.data.shipMaintenanceMaster?.shipMaintenanceId);


          if (response.data.shipMaintenanceMaster.safetyProcedure != null && response.data.shipMaintenanceMaster.safetyProcedure != '') {
            this.safetyProcedure = response.data.shipMaintenanceMaster.safetyProcedure.split(',');
                    }
          
          if (response.data.shipMaintenanceMaster.operationalProcedure != null && response.data.shipMaintenanceMaster.operationalProcedure != '') {
            this.operationalProcedure = response.data.shipMaintenanceMaster.operationalProcedure.split(',');          
            this.loadShipReference(response.data.shipMaintenanceMaster.operationalProcedure.split(',')[0]);
          }
      
          // if (response.data.shipMaintenanceMaster.documentReference != null && response.data.shipMaintenanceMaster.documentReference != '') {
          //   this.documentReference= response.data.shipMaintenanceMaster.documentReference.split(',');  
          // }
          // if (response.data.shipMaintenanceMaster.procedureReference != null && response.data.shipMaintenanceMaster.procedureReference != '') {
          //   this.procedureReference = response.data.shipMaintenanceMaster.procedureReference.split(',');           
          // }  
          
         
        }
      },
        (error) => {

        });
  }

  loadReference() {
    this.unitmasterService.getMaintenanceReferences(0)
      .subscribe(response => {
        if (response.status) {
          this.ReferenceData = response.data;
        } else {
          this.ReferenceData = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }


  loadShipReference(Id:any){
    // this.shipmasterService.getMaintenanceProceduresByVessel(0,this.VesselId)
    // .subscribe(response => {
    //   if (response.status) {
    //     this.ShipOperationalData = response.data;
    //   } else {
    //     this.ShipOperationalData = [];
    //   }
    // },
    //   (error) => {
    //     console.log(error);
    //   })
   
      this.shipmasterService.getMaintenanceProcedureById(Id)
        .subscribe((response) => {
          if (response.status) {
            this.ShipOperationalData = response.data;
              } 
              else {
                this.ShipOperationalData = [];
              }
        },
          (error) => {  
    });    
  }



  loadProcedure() {
    this.unitmasterService.getMaintenanceProcedures(0)
      .subscribe(response => {
        if (response.status) {
          this.ProcedureData = response.data;         
        } else {
          this.ProcedureData = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  closeModalPlan() {
    $("#openModalPlan").modal('hide');
  }
  openModalPlan() {

    this.SetProcData();
    $("#openModalPlan").modal('show');
  }

  closeModalReason() {
    $("#openModalOverDue").modal('hide');
  }
  openModalOverDue() {
    $("#openModalOverDue").modal('show');
  }
  addOverDueReasons() {
    if (this.selectedReasons.length > 0) {
      this.isResaonCheck = true;
    }
    else {
      this.isResaonCheck = false;
    }
    var strRemarks = this.selectedReasons.join('. ');
    this.workOrderForm.controls.overDueRemarks.setValue(strRemarks);
    this.closeModalReason();
  }

  updateCheckbox(event: any) {
    let isChecked = event.target.checked;
    if (isChecked) {
      this.selectedAccessModules.push(event.target.value);
    } else {
      let rindex = this.selectedAccessModules.findIndex(rank => rank == event.target.value);
      if (rindex != -1) {
        this.selectedAccessModules.splice(rindex, 1)
      }
    }

  }

  updateOverDueReasons(event: any) {
    let isChecked = event.target.checked;
    if (isChecked) {
      this.selectedReasons.push(event.target.value);
    } else {
      let rindex = this.selectedReasons.findIndex(x => x == event.target.value);
      if (rindex != -1) {
        this.selectedReasons.splice(rindex, 1)
      }
    }
  }


  loadReasonMaster() {
    this.typemasterService.getReasonForcastMasters(0)
      .subscribe((response) => {
        if (response.status) {
          this.reasons = response.data.filter(x => x.reasonType == 'Overdue');
        } else {
          this.reasons = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  onSubmit() {   
  // this.loader.start();
  var message = "";
  
if (!this.showCounterMessage && this.alternateFrequencyTypeHourly === 'Hourly') {
  message += '-Please update counter first.\n';
}
 if(this.fm.componentConditionId.value=='' ){
   $("#componentCondition").addClass('ng-invalid');
   message += '-Please select the component condition.\n';
   // this.swal.error('Please select the component condition.');
   // return;
 }
 // if(this.fm.componentConditionId.value=='' && this.fm.completionDate.value=='' || this.fm.completionDate.value==null){
 //   $("#componentCondition").addClass('ng-invalid');
 //   $("#completionDate").addClass('ng-invalid');
 //   this.swal.error('Please select the component condition and completion date..');
 //   return;
 // }
 if(this.fm.completionDate.value=='' || this.fm.completionDate.value==null){
   $("#completionDate").addClass('ng-invalid');
   message += '-Please select the completion date.\n';
   // this.swal.error('Please select the Completion Date.');
   // return;
 }
 if(this.isCounterBased > 0 && (this.fm.currentCounterValue.value==''|| this.fm.currentCounterValue.value==null)){
   $("#currentCounterValue").addClass('ng-invalid');
   message += '-Please enter the current counter reading.\n';
   // this.swal.error('Please enter the Current Counter Reading.');
   // return;
 }
//  if(this.fm.currentCounterValue.value!='' && this.fm.currentCounterValue.value!=null && this.fm.currentCounterValue.value<=this.fm.lastCounterValue.value){
//    message += '-Please enter the current counter reading greater then last counter reading.\n';
//    // this.swal.error('Please enter the current counter reading greater then last counter reading.');
//    // return;
//  }
 if(this.fm.maintenanceCause.value==''){
   $("#maintenanceCause").addClass('ng-invalid');
   message += '-Please select the maintenance cause.\n';
   // this.swal.error('Please select the Maintenance Cause.');
   // return;
 }
 
 if (this.showReason && !this.fm.unplannedReason.value&& this.workOrderForm.get('maintenanceType')?.value == 'UnPlanned') {
  message += '-Please enter unplanned reason for job completion.\n';
}

 if (this.isCounterBased > 0 && this.fm.currentCounterValue.value) {
   if (!this.checkCounterValue(this.fm.currentCounterValue.value)) {
     message += `-Please fill counter reading between ${this.minCounter} and ${this.maxCounter}.\n`;
   }
 }
  if (this.isprocedureChecked == false) {
   message += '-Please select maintenance prodecure.\n';
   // this.swal.error('Please select maintenance prodecure');
   // return false;
 }
 if (this.isResaonCheck == false && this.status == 'OverDue') {
   message += '-Please select overdue reason.\n';
   // this.swal.error('Please select overdue reason.');
   // return false;
 }
 if(message.length>0){
  this.swal.error(message.replace("\n", "<br>"));
   return;
 }
 if((this.alternateFrequencyType=='Hourly' || this.frequencyType=='Hourly') && (this.alternateFrequencyType!='Monthly' || this.frequencyType!='Monthly') && (this.fm.lastCounterValue.value>this.fm.currentCounterValue.value)){
this.swal.error('Please enter a value for “Current Counter Reading” that is greater than the “Last Counter Reading.');
return;
 }
 
     if (this.checkAttachments() == true) {     
       if (this.isCounterBased > 0 && this.workOrderForm.controls.currentCounterValue.value <= 0) {
         this.swal.error('Maintenance is counter based, so please add current counter value.')
       }
       else {
    
         const formData = new FormData();
         if (this.WorkOrderId > 0)
           this.workOrderForm.controls.workOrderId.setValue(this.WorkOrderId);
         formData.append('data', JSON.stringify(this.workOrderForm.value));
             this.loader.start();
         this.shipmasterService.CompleteJob(formData)
           .subscribe(data => {
             if (data.message == "data added") {
               this.swal.success('Maintenance Completed successfully.');
               this.loader.stop();
               this.router.navigateByUrl("/pmsOverview/maintenanceForecast");
             }
             else if (data.message == "updated") {
               this.swal.success('Data has been updated successfully.');
                this.loader.stop();
               this.router.navigateByUrl("/pmsOverview/maintenanceForecast");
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
                  this.loader.stop();
                }
             }
           });
           this.loader.stop();
       }
     }
   }


     //#region  Attachment

  loadattachment(status: number) {
    this.shipmasterService.getmattachment(status, 'Work Order', this.WorkOrderId)
      .subscribe(response => {
        this.flag = status;
        this.attachmentdataSource = response.data;
      });
  }

checkAttachments() {

  if (!this.isprocedureChecked) {
    this.swal.error('Please select maintenance procedure');
    return false;
  }

  if (!this.isResaonCheck && this.status === 'OverDue') {
    this.swal.error('Please select overdue reason.');
    return false;
  }

  const missingItems: string[] = [];

  const hasAttachment = (keyword: string) => {
    return this.attachmentdataSource?.some(x =>
      x.attachmentTypeName?.toLowerCase().includes(keyword)
    );
  };

  // Check required attachments
  if ((this.RiskAssessmentToggle || this.RARequiredToggle) && !hasAttachment('risk asses')) {
    missingItems.push('Risk Assessment');
  }

  if (this.SafetyToggle && !hasAttachment('safety checklist')) {
    missingItems.push('Safety Checklist');
  }

  if (this.TechFormToggle && !hasAttachment('tech form')) {
    missingItems.push('Tech Form');
  }

  if (this.CompanyApprovalToggle && !hasAttachment('company approval')) {
    missingItems.push('Company Approval');
  }

  if (this.IsPhotoMandatoryToggle && !hasAttachment('photo')) {
    missingItems.push('Photograph');
  }

  if (this.permitToWork && !hasAttachment('permit to work')) {
    missingItems.push('Work Permit');
  }

  if (this.ManagementOfChangeAttachment && !hasAttachment('management of change')) {
    missingItems.push('Management of Change');
  }

  // Final validation
  if (missingItems.length > 0) {
    this.swal.error(`Please attach ${missingItems.join(', ')}.`);
    return false;
  }

  return true;
}

  Deleteattachment() {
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
    const numSelected = this.attachmentdataSource.filter((val) => this.selectionattachment?.includes(val));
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
          this.shipmasterService.archiveattachments(numSelected).subscribe(result => {
            this.selectionattachment=[];
            this.swal.success(message);
            this.loadattachment(this.flag);
          })
        }
      })
    }
  }

  UnArchiveDataachment(){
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
    const numSelected = this.attachmentdataSource.filter((val) => this.selectionattachment?.includes(val));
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
          this.shipmasterService.UnArchiveattachments(numSelected).subscribe(result => {
            this.selectionattachment=[];
            this.swal.success(message);
            this.loadattachment(this.flag);
          })

        }
      })

    } else {
      this.swal.info('Select at least one row')
    }


  }


  onDraft() {
    const formData = new FormData();
    if (this.WorkOrderId > 0)
      this.workOrderForm.controls.workOrderId.setValue(this.WorkOrderId);
    formData.append('data', JSON.stringify(this.workOrderForm.value));
    this.shipmasterService.DraftJob(formData)
      .subscribe(data => {
        if (data.message == "data added") {
          this.swal.success('Added successfully.');
        }
      })
  }
  addAttachmentCollapse(){
    this.attachmentfrm.controls.shipAttachmentId.setValue(0);
    this.attachmentfrm.controls.attachmentTypeId.setValue('');
    this.fileUrl=undefined;
    this.myFiles = [];this.listOfFiles= [];
  }
  submitattachmentfrm(form: any) {
 
    if (this.WorkOrderId == 0) {
      this.swal.error('Please add (select) the maintenance ');
      return;
    }
    if (this.myFiles.length === 0 && this.fileUrl==undefined){
      this.swal.error('Please add attachment ');
      return;
    }
    let formValues = form.value;
    formValues.workOrderId = this.WorkOrderId;
    formValues.vesselId = this.VesselId;
    
    const fmdata = new FormData();
    fmdata.append('data', JSON.stringify(formValues));
    if (this.fileToUpload != null) {
      this.myFiles.forEach((f) => fmdata.append('attachment', f));
    }
    this.loader.start();
    this.shipmasterService.addattachment(fmdata)
      .subscribe(res => {
        if (res.message == "data added") {
          this.swal.success('Added successfully.'); 
          this.loader.stop();
          this.clearattachmentfrm();
          this.loadattachment(this.flag);
          this.fileInput.nativeElement.value = null;
        }
        else if (res.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.loader.stop();
          this.clearattachmentfrm();
          this.loadattachment(this.flag);
          this.fileInput.nativeElement.value = null;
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
         this.loader.stop();
        }
        }
      });
      this.loader.stop();
  }

  clearattachmentfrm() {
    this.myFiles = []; this.listOfFiles = [];
    this.attachmentfrm.controls.attachmentTypeId.setValue('');
    this.attachmentfrm.controls.description.setValue('');
    (document.getElementById('collapse3') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse3') as HTMLElement).classList.remove("show");
  }
  fillattachmenttype() {
    this.typemasterService.getAttachmentTypes(0)
      .subscribe(response => {
        if (response.status) {

          // var attachmentTypeRequired='';
          // if (this.RiskAssessmentToggle == true) {
          //   attachmentTypeRequired = 'RISK ASSESMENT' + ',';
          // }
          // if (this.SafetyToggle == true) {
          //   attachmentTypeRequired += 'SAFETY CHECKLIST' + ',';
          // }
          // if (this.CompanyApprovalToggle == true) {
          //   attachmentTypeRequired += 'COMPANY APPROVAL' + ',';
          // }
          // if (this.TechFormToggle == true) {
          //   attachmentTypeRequired += 'TECH FORM' + ',';
          // }
          // if (this.ManagementOfChangeAttachment == true) {
          //   attachmentTypeRequired += 'MANAGEMENT OF CHANGE' + ',';
          // }
          // if (this.IsPhotoMandatoryToggle == true) {
          //   attachmentTypeRequired += 'PHOTOS' + ',';
          // }
          // if (attachmentTypeRequired != null && attachmentTypeRequired != undefined && attachmentTypeRequired != '') {
          //   this.attachmenttypelist = response.data.filter(x => attachmentTypeRequired.toLowerCase().split(',').includes(x.attachmentTypeName.toLowerCase()));
          // }
          // else
         this.attachmenttypelist = response.data.filter(x=>x.module.toLowerCase()=='pms');

        } else {
          this.attachmenttypelist = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  ShipMaintenanceAttachment(smId) {
    this.shipmasterService.getmattachment(0, 'Ship Maintenance Master', smId)
      .subscribe(response => {
        this.attachmentdownloaddataSource = response.data;
      });
  }
  downloadFile(fileType) {
    if (this.attachmentdownloaddataSource.length > 0) {
      if (this.attachmentdownloaddataSource.filter(file => file.attachmentTypeName == fileType)[0] != null || this.attachmentdownloaddataSource.filter(file => file.attachmentTypeName == fileType)[0] != undefined) {
        var path = this.attachmentdownloaddataSource.filter(file => file.attachmentTypeName == fileType)[0].filePath;
        if (path != null || path != undefined) {
          var newLink =  encodeURI(environment.url+'Upload/ShipMaster/' + path)
          let link = document.createElement('a');
          // link.setAttribute('type', 'hidden');
          link.href = newLink;
          link.target = '_blank'
          document.body.appendChild(link);
          link.click();
          link.remove();
        }
        else {
          this.swal.error("File not found");
        }
      }
      else {
        this.swal.error("File not found");
      }
    }
    else {
      this.swal.error("File not found");
    }
  }

  FileSelect(event) {
    if (event.target.files.length > 0) {
      const file = event.target.files[0];
      this.fileToUpload = file;
      this.FileName = file.name;
      for (var i = 0; i <= event.target.files.length - 1; i++) {
        this.myFiles.push(event.target.files[i]);
        var selectedFile = event.target.files[i];
        if (this.listOfFiles.indexOf(selectedFile.name) === -1) {
          this.fileList.push(selectedFile);
          this.listOfFiles.push(selectedFile);
        }
      }
    } else {
      this.FileName = "Choose file";
    }
  }
  removeSelectedFile(index) {
    // Delete the item from fileNames list
    this.listOfFiles.splice(index, 1);
    // delete file from FileList
    this.fileList.splice(index, 1);
  }

  Updatesttachment(id) {
    (document.getElementById('collapse3') as HTMLElement).classList.remove("collapse");
    (document.getElementById('collapse3') as HTMLElement).classList.add("show");
    this.shipmasterService.GetattachmentById(id)
      .subscribe((response) => {
        if (response.status) {
          this.attachmentfrm.patchValue(response.data);
          this.fileUrl = response.data.filePath;
          this.pkey = response.data.shipAttachmentId;
        }
      },
        (error) => {

        });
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

  checkOverDue(next, est, start, end, nonRoutineValue,compDate) {
let completionDate = new Date(compDate);

    if (start != null) {

      var daysBefore;
      var daysAfter;
      var nonBefore;
      var nonRout;
      var getStartPeriod = start.split('(');
      var getEndPeriod = end.split('(');
      if (nonRoutineValue != null)
        nonRout = nonRoutineValue.split('(');

      if (next != null && est != null) {
        if (next > est) {

          if (getStartPeriod.length > 1) daysBefore = Math.round(getStartPeriod[1].split(')')[0] / 24);
          else daysBefore = Math.round(getStartPeriod[0] / 24);

          if (getEndPeriod.length > 1) daysAfter = Math.round(getEndPeriod[1].split(')')[0] / 24);
          else daysAfter = Math.round(getEndPeriod[0] / 24);

          if (new Date(moment(new Date(est)).add(daysAfter, 'd').toString()) < completionDate)
            this.status = 'OverDue';
          else this.status = 'Normal';

          if (nonRoutineValue != null) {
            if (nonRout.length > 1) nonBefore = Math.round(nonRout[1].split(')')[0] / 24);
            else nonBefore = Math.round(nonRout[0] / 24);


            if (new Date(moment(new Date(est)).add(-nonBefore, 'd').toString()) >= completionDate)
              this.status = 'Non-Routine';
          }

        }
        else {

          daysBefore = getStartPeriod[0];
          daysAfter = getEndPeriod[0];

          if (new Date(moment(new Date(next)).add(daysAfter, 'd').toString()) < completionDate) this.status = 'OverDue';
          else this.status = '';

          if (nonRoutineValue != null) {
            nonBefore = Math.round(nonRout[0] / 24);

            if (new Date(moment(new Date(next)).add(-nonBefore, 'd').toString()) >= completionDate)
              this.status = 'Non-Routine';
          }
        }
      }
      else if (next != null && est == null) {

        daysBefore = getStartPeriod[0];
        daysAfter = getEndPeriod[0];

        if (new Date(moment(new Date(next)).add(daysAfter, 'd').toString()) < completionDate) this.status = 'OverDue';
        else this.status = '';

        if (nonRoutineValue != null) {
          nonBefore = Math.round(nonRout[0] / 24);
          if (new Date(moment(new Date(next)).add(-nonBefore, 'd').toString()) >= completionDate)
            this.status = 'Non-Routine';
        }

      }
      else if (next == null && est != null) {

        if (getStartPeriod.length > 1) daysBefore = Math.round(getStartPeriod[1].split(')')[0] / 24);
        else daysBefore = Math.round(getStartPeriod[0] / 24);

        if (getEndPeriod.length > 1) daysAfter = Math.round(getEndPeriod[1].split(')')[0] / 24);
        else daysAfter = Math.round(getEndPeriod[0] / 24);

        if (new Date(moment(new Date(est)).add(daysAfter, 'd').toString()) < completionDate) this.status = 'OverDue';
        else this.status = '';

        if (nonRoutineValue != null) {
          if (nonRout.length > 1) nonBefore = Math.round(nonRout[1].split(')')[0] / 24);
          else nonBefore = Math.round(nonRout[0] / 24);

          if (new Date(moment(new Date(est)).add(-nonBefore, 'd').toString()) >= completionDate)
            this.status = 'Non-Routine';
        }

      }
    }

  }
  //#endregion
 
  loadCounterName(shipCompId) {
    this.shipmasterService.GetCounterName(0, shipCompId)
      .subscribe((response) => {
        if (response.status) {
          this.isCounterBased = response.data.length;
        } else {
          this.isCounterBased = 0;
        }
      },
        (error) => {
          console.log(error);
        })
  }
  
  loadDueDate(ShipComponentJobLinkId) {
    this.shipmasterService.GetDuedate(0, ShipComponentJobLinkId)
      .subscribe((response) => {
        this.dueDateData = response.data;
         this.checkDue(this.dueDateData[0].nextScheduleDate,this.dueDateData[0].estScheduleDate,this.dueDateData[0].windowStart,this.dueDateData[0].windowEnd);
      }
      )
  }

  loadCounterData(counterId) {
    this.shipmasterService.GetCounterData(0, counterId)
      .subscribe((response) => {
        this.conterData = response.data;
        if (this.workOrderForm.get('completionDate')?.value) {
          this.checkCounterRange(this.workOrderForm.get('completionDate')?.value);
        }
      }
      )
  }

  checkDue(nextScheduleDate, estScheduleDate, windowStart, windowEnd) {
    const today = new Date();
    const dateOnly = today.toLocaleDateString('en-CA');
    var next=(nextScheduleDate==null?null: new Date(nextScheduleDate).toLocaleDateString('en-CA'));
    var est=(estScheduleDate==null?null:new Date(estScheduleDate).toLocaleDateString('en-CA'));
  
      if (windowStart != null) {
        var dateBefore;
        var dateAfter
  
        if (next != null && est != null) {
          if (next > est) {
            dateBefore = moment(new Date(est)).add(-windowStart, 'd');
            dateAfter = moment(new Date(est)).add(windowEnd, 'd');
            if (new Date(dateAfter) >= new Date(dateOnly) && new Date(dateBefore) <= new Date(dateOnly))
              return new Array('Due', dateBefore.format('DD.MMM.YYYY') + ' - ' + dateAfter.format('DD.MMM.YYYY'));
            else if (new Date(dateAfter) < new Date(dateOnly)) return new Array('OverDue', dateBefore.format('DD.MMM.YYYY') + ' - ' + dateAfter.format('DD.MMM.YYYY'));
  
            else return new Array('Not Due', dateBefore.format('DD.MMM.YYYY') + ' - ' + dateAfter.format('DD.MMM.YYYY'));
          }
          else {
            dateBefore = moment(new Date(next)).add(-windowStart, 'd');
            dateAfter = moment(new Date(next)).add(windowEnd, 'd');
  
            if (new Date(dateAfter) >= new Date(dateOnly) && new Date(dateBefore) <= new Date(dateOnly)) return new Array('Due', dateBefore.format('DD.MMM.YYYY') + ' - ' + dateAfter.format('DD.MMM.YYYY'));
            else if (new Date(dateAfter) < new Date(dateOnly)) return new Array('OverDue', dateBefore.format('DD.MMM.YYYY') + ' - ' + dateAfter.format('DD.MMM.YYYY'));
            else return new Array('Not Due', dateBefore.format('DD.MMM.YYYY') + ' - ' + dateAfter.format('DD.MMM.YYYY'));
          }
        }
        else if (next != null && est == null) {
          dateBefore = moment(new Date(next)).add(-windowStart, 'd');
          dateAfter = moment(new Date(next)).add(windowEnd, 'd');
          this.dateBefore = dateBefore;
          this.dateAfter = dateAfter;
  
          if (new Date(dateAfter) >= new Date(dateOnly) && new Date(dateBefore) <= new Date(dateOnly))
            return new Array('Due', dateBefore.format('DD.MMM.YYYY') + ' - ' + dateAfter.format('DD.MMM.YYYY'));
          else if (new Date(dateAfter) < new Date(dateOnly)) {
            return new Array('OverDue', dateBefore.format('DD.MMM.YYYY') + ' - ' + dateAfter.format('DD.MMM.YYYY'));
  
          }
          else {
            return new Array('Not Due', dateBefore.format('DD.MMM.YYYY') + ' - ' + dateAfter.format('DD.MMM.YYYY'));
          }
        }
        else if (next == null && est != null) {
          dateBefore = moment(new Date(est)).add(-windowStart, 'd');
          dateAfter = moment(new Date(est)).add(windowEnd, 'd');
          this.dateBefore = dateBefore;
          this.dateAfter = dateAfter;
  
          if (new Date(dateAfter) >= new Date(dateOnly) && new Date(dateBefore) <= new Date(dateOnly)) return new Array('Due', dateBefore.format('DD.MMM.YYYY') + ' - ' + dateAfter.format('DD.MMM.YYYY'));
          else if (new Date(dateAfter) < new Date(dateOnly)) return new Array('OverDue', dateBefore.format('DD.MMM.YYYY') + ' - ' + dateAfter.format('DD.MMM.YYYY'));
  
          else return new Array('Not Due', dateBefore.format('DD.MMM.YYYY') + ' - ' + dateAfter.format('DD.MMM.YYYY'));
        }
      }
    }

  checkCompletion(compDate) {
    if (this.alternateFrequencyTypeHourly !== 'Hourly') {
    return;
  }
    const completionDate = new Date(compDate);
    if (completionDate >= this.dateBefore && completionDate <= this.dateAfter) {
      this.showReason = false;
      this.workOrderForm.patchValue({
        maintenanceType: '',
        // currentCounterValue:''
      });
      this.filteredCause = this.cause;
    }
    else {
      this.showReason = true;
      this.loadType();
    }
  }

//   checkCounterRange(completionDate: string) {
//   const compDate = new Date(completionDate);

//   for (let i = 0; i < this.conterData.length - 1; i++) {
//     const start = new Date(this.conterData[i].counterUpdateDate);
//     const end = new Date(this.conterData[i + 1].counterUpdateDate);
//     if (compDate >= start && compDate <= end) {
//       this.minCounter = this.conterData[i].currentCounter;
//       this.maxCounter = this.conterData[i + 1].currentCounter;
//       break;
//     }
//   }
// }
checkCounterRange(completionDate: string) {
  if (!completionDate || !this.conterData || this.conterData.length === 0) {
    return;
  }

  const compDate = new Date(completionDate);
  compDate.setHours(0, 0, 0, 0);

  for (let i = 0; i < this.conterData.length - 1; i++) {
    const start = new Date(this.conterData[i].counterUpdateDate);
    const end = new Date(this.conterData[i + 1].counterUpdateDate);
    
    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);
    
    if (compDate >= start && compDate <= end) {
      this.minCounter = this.conterData[i].currentCounter;
      this.maxCounter = this.conterData[i + 1].currentCounter;
      return; 
    }
  }
  
  if (this.conterData.length > 0) {
    const firstDate = new Date(this.conterData[0].counterUpdateDate);
    firstDate.setHours(0, 0, 0, 0);
    
    if (compDate < firstDate) {
      this.minCounter = 0;
      this.maxCounter = this.conterData[0].currentCounter;
    }
  }
}

checkCounterValue(value: number): boolean { 
  const counter = Number(value);
  if (counter < this.minCounter || counter > this.maxCounter) {
    return false;
  }
  return true;
}

  loadCurrentCounterValue(counterId) {
    this.shipmasterService.GetCurrentCounter(0, counterId)
      .subscribe((response) => {

        if (response.data && response.data.length > 0) {
          const counterData = response.data[0];
          const counterDate = new Date(counterData.counterUpdateDate);
          const today = new Date();

          if (
            counterDate.getFullYear() === today.getFullYear() &&
            counterDate.getMonth() === today.getMonth() &&
            counterDate.getDate() === today.getDate()
          ) {
            this.CounterValue = counterData.currentCounter;
            this.showCounterMessage = true;
            this.workOrderForm.patchValue({
              currentCounterValue: counterData.currentCounter
            });
            // this.workOrderForm.get('currentCounterValue')?.disable();

          } else {
            this.showCounterMessage = false;
            this.CounterValue = '';
            this.workOrderForm.patchValue({
              currentCounterValue: ''
            });
            // this.workOrderForm.get('currentCounterValue')?.disable();
          }

        } else {
          this.showCounterMessage = false;
          this.CounterValue = '';
          this.workOrderForm.patchValue({
            currentCounterValue: ''
          });
          // this.workOrderForm.get('currentCounterValue')?.disable();
        }
      });
  }


   //#region  Add Spares


   openAddSpareModal() {
    this.spfm.keyword.setValue('');
    this.loadComponentSpare(this.shipCompoId);
    $("#openModalSpares").modal('show');
    // event.target.checked == false;
   // $("#checkId").prop("checked", false);

    $(".check").click(function() {
      $(".checkId").prop("checked", false);
    });
    if($(".checkId").prop("checked", false)){
    $(".rob").prop('disabled', true);
    $(".consumed").prop('disabled', true);
    $(".DrawingNumber").prop('disabled', true);
    $(".PartNo").prop('disabled', true);
    $('.rob').val('');
    $('.consumed').val('');
    $('.DrawingNumber').val('');
    $('.PartNo').val('');
  }
}
  closeModalSpare() {
    $("#openModalSpares").modal('hide');
    //this.getdatabymaintenance(this.ShipComponentJobLinkId);
  }

  loadComponentSpare(shipCompId) {

    this.spfm.shipCompoId.setValue(shipCompId);
    this.spfm.workOrderId.setValue(this.WorkOrderId);
    this.spfm.pageNumber.setValue(this.currentPage);
    this.spfm.pageSize.setValue(this.pageSize);
    this.shipmasterService.GetWorkOrderSparesList(this.searchFormSpareParts.value)
      .subscribe((response) => {
        this.dataSpareSource = response.data;
        this.totalRecords = response.total;
      },
        (error) => {
          console.log(error);
        })
  }
  onPageChange(event: any) {
    this.currentPage = event.page;
    this.loadComponentSpare(this.shipCompoId); // Load data for the selected page
  }
  clearSearchInput() {
    this.spfm.keyword.setValue('');
    this.applyFilter()
  }
  applyFilter() {
    // this.page = 1;
     this.currentPage = 0;
    this.loadComponentSpare(this.shipCompoId);
    // this.onPageChange(event);
  }
  SubmitWorkOrderSpares() {
    var flag;
    var WId = this.WorkOrderId;
   
    
    let WorkOrderSparesJson: any[] = [];
    $("#tblAddSpares tr").each(function () {
      var shipSpareId = $(this).find("b:first").html();
      this.abcdef = $('#consumed' + shipSpareId).val();
      this.abcdefg = $('#rob' + shipSpareId).val();
      if (shipSpareId > 0) {

        var chkBox = $(this).find("input:checkbox")[0];
        if (chkBox == undefined) {
          return;
        }
        else if (chkBox.checked == false) {
          return;
        }
        else {
          if ($('#rob' + shipSpareId).val() != null && $('#rob' + shipSpareId).val() != undefined && $('#rob' + shipSpareId).val() == '') {
            flag = 'rob Missing';
            return;
          }

          if ($('#consumed' + shipSpareId).val() != null && $('#consumed' + shipSpareId).val() != undefined && $('#consumed' + shipSpareId).val() == '') {
            flag = 'consumed Missing';
            return;
          }
if($('#consumed' + shipSpareId).val()<0){
  flag = 'nagetive consumed';
  return;
}
if($('#rob' + shipSpareId).val()<0){
  flag = 'nagetive rob';
  return;
}

          WorkOrderSparesJson.push({
            shipSpareId: shipSpareId,
            workOrderId: WId,
            rob: $('#rob' + shipSpareId).val(),
            consumed: $('#consumed' + shipSpareId).val(),
             vesselId: this.VesselId,
            // drawingNumber: $('#DrawingNumber' + shipSpareId).val(),
            // partNo: $('#PartNo' + shipSpareId).val(),
          })
        }
      }
    })

    if (flag == 'rob Missing') {
      this.swal.error('ROB is missing. Please enter ROB.');
      flag = '';
    }
    if (flag == 'nagetive consumed') {
      this.swal.error('Please enter consumed value greater than 0.');
      flag = '';
    }
    else if (flag == 'consumed Missing') {
      this.swal.error('Consumed is missing. Please enter Consumed.');
      flag = '';
    }
    else if (flag == 'nagetive rob') {
      this.swal.error('Please enter ROB value greater than 0.');
      flag = '';
    }
    else if (WorkOrderSparesJson.length <= 0)
      this.swal.error("Please select spare consumed.")

    else {
      if(this.abcdef <=0 || this.abcdefg <=0){
        this.swal.error("The nagetive value is not allowed.please check the data.");
        return;
      }

       this.loader.start();
      const formData = new FormData();
      formData.append('data', JSON.stringify(WorkOrderSparesJson));
      this.shipmasterService.WorkOrderSpareSubmit(formData).subscribe(data => {
        if (data.message) {
          this.swal.success('Spares Added Successfully.');
          this.loader.stop();
          this.closeModalSpare();
          this.LoadWorkOrderSpares(this.spareflag);
          this.loadComponentSpare(this.shipCompoId);
        }

        else {
          (error) => {
         this.loader.stop();
        }
        }
      });
      this.loader.stop();
    }
  }

  LoadWorkOrderSpares(status: number) {
    if (status == 1) {
      this.spareDeletetooltip = 'UnArchive';
      if ((document.querySelector('.fa-trash') as HTMLElement) != null) {
        (document.querySelector('.fa-trash') as HTMLElement).classList.add("fa-trash-restore", "text-primary");
        (document.querySelector('.fa-trash') as HTMLElement).classList.remove("fa-trash", "text-danger");
      }
    }
    else {
      this.spareDeletetooltip = 'Archive';
      if ((document.querySelector('.fa-trash-restore') as HTMLElement) != null) {
        (document.querySelector('.fa-trash-restore') as HTMLElement).classList.add("fa-trash", "text-danger");
        (document.querySelector('.fa-trash-restore') as HTMLElement).classList.remove("fa-trash-restore", "text-primary");
      }
    }
    this.shipmasterService.GetWorkOrderSpares(status, this.WorkOrderId)
      .subscribe(response => {
        this.spareflag = status;
        this.workSparesdataSource = response.data;
      })
  }


  //Enable & Disable fields onthe basis of checkbox selection
  enableFields(event: any, shipSpareId: any) {
    // this.DataSpareSourceCheck = true;
    if (event.target.checked == true) {
      $("#rob" + shipSpareId).removeAttr('disabled');
      $("#consumed" + shipSpareId).removeAttr('disabled');
      $("#DrawingNumber" + shipSpareId).removeAttr('disabled');
      $("#PartNo" + shipSpareId).removeAttr('disabled');
    }
    else {
      $("#rob" + shipSpareId).prop("disabled", true);
      $("#consumed" + shipSpareId).prop("disabled", true);
      $("#DrawingNumber" + shipSpareId).prop("disabled", true);
      $("#PartNo" + shipSpareId).prop("disabled", true);
    }
  }

  DeleteData() {
    var message = ""
    var title = "";

    if (this.spareflag == 1) {
      message = "Un-archived successfully.";
      title = "you want to un-archive data."
    }
    else {
      message = "Archived successfully.";
      title = "you want to archive data."
    }
    const numSelected = this.workSparesdataSource.filter((val) => this.spareSelection?.includes(val));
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
          this.shipmasterService.deleteSparePartsConsumption(numSelected).subscribe(result => {
            this.spareSelection=[];
            this.swal.success(message);
            this.LoadWorkOrderSpares(this.spareflag);
          })
        }
      })
    } else {
      this.swal.info('Select at least one row')
    }
  }
  //#endregion

  SetProcData()
  {
    if (this.safetyProcedure != null && this.safetyProcedure != '') {
      if (this.ProcedureData != null && this.ProcedureData != undefined) 
        {
        var description=this.ProcedureData?.filter(x => this.safetyProcedure?.includes(x.procedureId.toString())).map(x => x.description).join(',');
        if(description!= null && description != undefined)
      this.SafetyProcedureData = description.split('/*');
    else
    this.SafetyProcedureData=description;
    }
  }
    if (this.operationalProcedure != null && this.operationalProcedure != '') {      
      // this.OperationalProcedureData = this.ShipOperationalData.filter(x => this.operationalProcedure.includes(x.shipProcedureId.toString())).map(x => x.description).join(',').split('/*');
     if( this.ShipOperationalData?.description != null && this.ShipOperationalData?.description != undefined)
      this.OperationalProcedureData = this.ShipOperationalData?.description.split('/*');
    else
    this.OperationalProcedureData = this.ShipOperationalData?.description;
    }

    // if (this.documentReference != null && this.documentReference != '') {    
    //   this.DocumentReferenceData = this.ReferenceData.filter(x => this.documentReference.includes(x.referenceId.toString())).map(x => x.description).join(',');

    // }
    // if (this.procedureReference != null && this.procedureReference != '') {     
    //   this.ProcedureReferenceData = this.ShipReferenceData.filter(x => this.procedureReference.includes(x.shipReferenceId.toString())).map(x => x.description).join(',');

    // }
  }

  onROBConsumed(ROB,SpareId)
  {
if(ROB>0)
{
  var consumedSpares=$("#consumed" + SpareId).val();
  if(ROB>=consumedSpares)
  {   
    $("#rob" + SpareId).val(ROB-consumedSpares);
  }
  else
  {
    this.swal.error('Consumed spare quantity cannot be greater than current ROB. Please check.')
    $("#rob" + SpareId).val('');
      $("#consumed" + SpareId).val('');
  }
  }
  }

}
