import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DialogService } from 'primeng/dynamicdialog';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { Keys } from '../../Shared/localKeys';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import * as moment from 'moment';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { environment } from 'src/environments/environment';
import { NgxUiLoaderService } from 'ngx-ui-loader';
declare let Swal, $: any;
@Component({
  selector: 'app-certificate-detail',
  templateUrl: './certificate-detail.component.html',
  styleUrls: ['./certificate-detail.component.css'],
  providers: [DialogService]
})
export class CertificateDetailComponent implements OnInit {
  certificateForm: FormGroup; VesselCertificateId: any; certificateReadOnlyForm: FormGroup; renewCertificateForm: FormGroup;IsOnboard: boolean = false;isInOffice: boolean = false;
  HasAnnual: boolean = false; HasIntermediate: boolean = false; fileToUpload: File;
  CertificateName: any; IsEquipment: boolean = false; selected: any[]; @ViewChild('attachments') fileInput: ElementRef; RenewalType: boolean = false; HasIntermediateType: boolean = false; HasAnnualType: boolean = false;
  VesselId: any; myFiles: string[] = []; fileList: File[] = []; attachmentfrm: FormGroup;InterimType: boolean = false;ShorttermType: boolean = false;
  FileName: string = "Choose file"; listOfFiles: any[] = []; newExpiryDate: any;
  splitFileName: string[]; Definitive: boolean = false; Interim: boolean = false; VesselName: any;
  CertificateNumber: any; currentDate: any; Initial: boolean = false;
  dataSourceRenewalHistory: any[]; dataSourceAnnual: any[]; dataSourceIntermediate: any[];
  files: any; CertificateHistory: FormGroup; dataSourceRenewal: any[];
  FlagStateId: any; flags: any;portData: any[];flagData: any[];
  urlSafe: SafeResourceUrl;issuedBys: any[];  selectedIndex: any;
  IsFlagStateSpecific: boolean = false; IsPortSpecific: boolean = false; PatchIsEquipment: boolean = false;
  IsCertificate: boolean = false;IsSurvey: boolean = false; 
  flagName: any;
  locationName: any='';Shortterm: boolean = false;
  shipComponentName: any;
  VesselCertificateHistoryId: any;
  interimExists: boolean;ShowAddButton: boolean=false;
  definitiveExists: boolean;
  annuallExists: boolean;
  interExists: boolean;
  ShorttermExists: boolean;
  TypeName: string;
  topRow: any;
  topType: any;
  topTypes: any[];
  topTypess: any;
  getlatestActionType: any;
  historyEditActionType: any;
  IssueType: any;
  remarkstoShow: any;
  urlToOpen: any="";
  urlToEdit: string | null;
  IssueDate: any;
  targetLoc: string;
  IsCertificateLocked:boolean=false;AtachmentIsDeleted:boolean=false;IsRenewed:boolean=false;
  ShipAttachmentId: any;
  constructor(public sanitizer: DomSanitizer, private fb: FormBuilder, public dialog: DialogService, private swal: SwalToastService,private router: Router, private shipmasterService: ShipmasterService, private route: ActivatedRoute, private unitMaterService: UnitmasterService, private ngxUiLoaderService: NgxUiLoaderService,
) { }
  ngOnDestroy() {
    $('#certificateExplorer').removeClass('active');
  }

  ngOnInit(): void {
    this.targetLoc = environment.location;
    $('#certificateExplorer').addClass('active');
    this.VesselCertificateId =atob(this.route.snapshot.paramMap.get('id')!);
    this.urlToOpen=null;
    const userSession = localStorage.getItem(Keys.token);
   
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    }

    this.currentDate = moment(new Date()).format('YYYY-MM-DD');
    this.certificateForm = this.fb.group({
      vesselCertificateId: [''],
      certificateId: [''],
      vesselId: [''],
      certificateGroupLinkId: [''],
      certificateScheduleId: [''],
      certificateNumber: [''],
      issueDate: [''],
      expiryDate: [''],
      lastAnnual: [''],
      nextAnnual: [''],
      lastIntermediate: [''],
      nextIntermediate: [''],
      isOnboard: [''],
      isInOffice: [''],
      initial: [''],
      shipComponentId: [''],
      shipComponentName: [''],
      renewalPeriod: [''],
      renewalExpiryDate: [''],
      editExpiryDate: [''],
      editLastAnnual: [''],
      hasAnnualPeriod: [''],
      type: [''],
      hasIntermediatePeriod: [''],
      initialExpiryDate: [''],
      initialIssueDate: [''],
      renewalRemarks: [''],
      annualRemarks: [''],
      intermediateRemarks: [''],
      actionType: [''],
      interim: [''],
      interimStart: [''],
      interimEnd: [''],
      issuedById: [''],
      shorttermStart: [''],
      shorttermEnd: [''],
      flagStateId: [''],
      locationName:[''],
      portId:[''],
    });
    this.certificateReadOnlyForm = this.fb.group({
      vesselCertificateId: [''],
      certificateNumber: [''],
      issueDate: [''],
      expiryDate: [''],
      lastAnnual: [''],
      nextAnnual: [''],
      lastIntermediate: [''],
      nextIntermediate: [''],
      initial: [''],
      isOnboard: [''],
      isInOffice: [''],
      initialExpiryDate: [''],
      initialIssueDate: [''],
      interim: [''],
      isFlagStateSpecific: [''],
      isPortSpecific: [''],
      isEquipment: [''],
      isCertificate: [''],
      isSurvey: [''],
    });
    this.attachmentfrm = this.fb.group({
      shipAttachmentId: [0],
      attachmentTypeId: [0],
      tableName: ['tblVesselCertificate'],
      tablePkeyId: [''],
      pageName: ['Vessel Certificate'],
      description: [''],
      attachment: [''],
      vesselId: ['']
    });

    this.renewCertificateForm = this.fb.group({
      vesselCertificateId: [this.VesselCertificateId],
      vesselId: [''],
      vesselCertificateHistoryId:[''],
      certificateNumber: ['', [Validators.required]],
      issueDate: [''],
      expiryDate: [''],
      actionType: ['', [Validators.required]],
      attachment: [''],
      remarks: [''],
      flagStateId: [''],
      portId: [''],
      locationName: [''],
      shipComponentName: [''],
      shipComponentId: [''],
    });

    this.CertificateHistory = this.fb.group({
      vesselCertificateHistoryId: [0],
      certificateNumber: [''],
      vesselId: [''],
      actionType: [''],
      expiryDate: [''],
      issueDate: [''],
      remarks: [''],
      vesselCertificateId: [this.VesselCertificateId],
      type: [''],
      flagStateId: [''],
      portId: [''],
      locationName: [''],
      shipComponentName:[''],
      shipComponentId:[''],
      isRenewed:[''],
    });
    this.targetLoc = environment.location;
    this.loadFlagData();
    this.UpdateCertificateData(this.VesselCertificateId);
    this.loadRenewalHistory();
    this.loadIssuedBy();
  }
  get fm() { return this.certificateForm.controls };
  get afm() { return this.attachmentfrm.controls };
  get rfm() { return this.renewCertificateForm.controls };
  get chfm() { return this.CertificateHistory.controls };
  get crfm() { return this.certificateReadOnlyForm.controls };

  UpdateCertificateData(id) {
    this.shipmasterService.GetCertificateId(id)
      .subscribe((response) => {
        if (response.status) {
          this.certificateForm.patchValue(response.data);
          this.certificateReadOnlyForm.patchValue(response.data);
          if(response.data.vessel?.isCertificateLocked  ==true) {
          this.IsCertificateLocked =true;
          }else{
            this.IsCertificateLocked =false;
          }
          //   if(response.data.initial!=null){
          //   this.Initial = response.data.initial;
          // }
          if (response.data.issueDate != null && response.data.issueDate != undefined)
            this.certificateReadOnlyForm.controls.issueDate.setValue(response.data.issueDate.split("T")[0]);
          if (response.data.expiryDate != null && response.data.expiryDate != undefined)
            this.certificateReadOnlyForm.controls.expiryDate.setValue(response.data.expiryDate.split("T")[0]);
          if (response.data.lastAnnual != null && response.data.lastAnnual != undefined)
            this.certificateReadOnlyForm.controls.lastAnnual.setValue(response.data.lastAnnual.split("T")[0]);
          if (response.data.nextAnnual != null && response.data.nextAnnual != undefined)
            this.certificateReadOnlyForm.controls.nextAnnual.setValue(response.data.nextAnnual.split("T")[0]);
          if (response.data.issueDate != null && response.data.issueDate != undefined)
            this.certificateForm.controls.issueDate.setValue(response.data.issueDate.split("T")[0]);
          if (response.data.expiryDate != null && response.data.expiryDate != undefined)
            this.certificateForm.controls.expiryDate.setValue(response.data.expiryDate.split("T")[0]);
          if (response.data.lastAnnual != null && response.data.lastAnnual != undefined)
            this.certificateForm.controls.lastAnnual.setValue(response.data.lastAnnual.split("T")[0]);
          if (response.data.nextAnnual != null && response.data.nextAnnual != undefined)
            this.certificateForm.controls.nextAnnual.setValue(response.data.nextAnnual.split("T")[0]);
          if (response.data.initialIssueDate != null && response.data.initialIssueDate != undefined) {
            this.certificateForm.controls.initialIssueDate.setValue(response.data.initialIssueDate.split("T")[0]);
          }
          if (response.data.initialExpiryDate != null && response.data.initialExpiryDate != undefined) {
            this.certificateForm.controls.initialExpiryDate.setValue(response.data.initialExpiryDate.split("T")[0]);
          }
          if (response.data.initialIssueDate != null && response.data.initialIssueDate != undefined) {
            this.certificateReadOnlyForm.controls.initialIssueDate.setValue(response.data.initialIssueDate.split("T")[0]);
          }
          if (response.data.initialExpiryDate != null && response.data.initialExpiryDate != undefined) {
            this.certificateReadOnlyForm.controls.initialExpiryDate.setValue(response.data.initialExpiryDate.split("T")[0]);
          }
          if (response.data.lastIntermediate != null && response.data.lastIntermediate != undefined)
            this.certificateReadOnlyForm.controls.lastIntermediate.setValue(response.data.lastIntermediate.split("T")[0]);
          if (response.data.nextIntermediate != null && response.data.nextIntermediate != undefined)
            this.certificateReadOnlyForm.controls.nextIntermediate.setValue(response.data.nextIntermediate.split("T")[0]);
          if (response.data.lastIntermediate != null && response.data.lastIntermediate != undefined)
            this.certificateForm.controls.lastIntermediate.setValue(response.data.lastIntermediate.split("T")[0]);
          if (response.data.nextIntermediate != null && response.data.nextIntermediate != undefined)
            this.certificateForm.controls.nextIntermediate.setValue(response.data.nextIntermediate.split("T")[0]);
          if (response.data.certificateSchedule?.renewalPeriod != null)
            this.certificateForm.controls.renewalPeriod.setValue(response.data.certificateSchedule.renewalPeriod);
          if (response.data.certificateSchedule?.hasAnnualPeriod != null)
            this.certificateForm.controls.hasAnnualPeriod.setValue(response.data.certificateSchedule.hasAnnualPeriod);
          if (response.data.certificateSchedule?.hasIntermediatePeriod != null)
            this.certificateForm.controls.hasIntermediatePeriod.setValue(response.data.certificateSchedule.hasIntermediatePeriod);
          if (response.data.certificateSchedule?.shortterm != null){
            this.certificateForm.controls.shorttermStart.setValue(response.data.certificateSchedule.shorttermStart);
            this.certificateForm.controls.shorttermEnd.setValue(response.data.certificateSchedule.shorttermEnd);
          }
          if (response.data.shipComponentId != null) {
            this.fm.shipComponentName.setValue(response.data.shipComponentMaster?.shipComponentName);
            this.shipComponentName = response.data.shipComponentMaster?.shipComponentName;
          }
          if (response.data.certificateNumber != null) {
            this.CertificateNumber = response.data.certificateNumber;
          }
          if (response.data.vesselId != null) {
            this.VesselName = response.data.vessel?.vesselName;
          }

          this.rfm.certificateNumber.setValue(response.data.certificateNumber);
          this.VesselId = response.data.vesselId;

          if (response.data.issueDate == null) this.interimExists = false; else this.interimExists = true;
          if (response.data.issueDate == null) this.definitiveExists = false; else this.definitiveExists = true;
          
          if (response.data.lastAnnual == null) this.annuallExists = false; else this.annuallExists = true;
          if (response.data.lastIntermediate == null) this.interExists = false; else this.interExists = true;
          if (response.data.issueDate == null) this.ShorttermExists = false; else this.ShorttermExists = true;
         
          this.IssueType = response.data.type; 
         
          
          if (response.data.certificateSchedule?.interim == true && response.data.issueDate==null) {
            this.Initial = true;          
          }
          else {
            this.Initial = false;
          }

          if (response.data.certificateSchedule?.hasAnnual == true) {
            this.HasAnnual = true;
            this.TypeName = 'Annual';
          }
          else {
            this.HasAnnual = false;
          }
          if (response.data.certificateSchedule?.shortterm == true) {
            this.Shortterm = true;
            this.TypeName = 'Short Term';
          }
          else {
            this.Shortterm = false;
          }
          if (response.data.certificateSchedule?.hasIntermediate == true) {
            this.HasIntermediate = true;
            this.TypeName = 'Intermediate';
          }
          else {
            this.HasIntermediate = false;
          }
          if (response.data.certificateSchedule?.isEquipment == true) {
            this.IsEquipment = true;
          }
          else {
            this.IsEquipment = false;
          }
          if (response.data.certificateSchedule?.renewal == true) {
            this.Definitive = true;
            this.TypeName = 'Renewal';
          }
          else {
            this.Definitive = false;
          }


          if (response.data.certificateSchedule?.interim == true) {
            this.Interim = true;
            this.certificateReadOnlyForm.controls.interim.setValue(response.data.certificateSchedule?.interim);
          }
          else {
            this.Interim = false;
          }
          if (response.data.certificateSchedule?.isFlagStateSpecific == true) {
            this.IsFlagStateSpecific = true;
            // this.FlagStateId = response.data.certificateSchedule?.flagStateId;
            //this.getFlagStateName(response.data.certificateSchedule?.flagStateId)
            this.certificateReadOnlyForm.controls.isFlagStateSpecific.setValue(response.data.certificateSchedule?.isFlagStateSpecific);
          }
          else {
            this.IsFlagStateSpecific = false;
          }
          if (response.data.certificateSchedule?.isSurvey == true) {
            this.IsSurvey = true;
            // this.FlagStateId = response.data.certificateSchedule?.flagStateId;
            //this.getFlagStateName(response.data.certificateSchedule?.flagStateId)
            this.certificateReadOnlyForm.controls.isSurvey.setValue(response.data.certificateSchedule?.isSurvey);
          }
          else {
            this.IsSurvey = false;
          }
          if (response.data.certificateSchedule?.isPortSpecific == true) {
            this.IsPortSpecific = true;
            this.certificateReadOnlyForm.controls.isPortSpecific.setValue(response.data.certificateSchedule?.isPortSpecific);

            //this.getPortName(response.data.certificateSchedule?.portId)
          }
          else {
            this.IsPortSpecific = false;
          }
          if (response.data.certificateSchedule?.isEquipment == true) {
            this.PatchIsEquipment = true;
            this.certificateReadOnlyForm.controls.isEquipment.setValue(response.data.certificateSchedule?.isEquipment);
          }
          else {
            this.PatchIsEquipment = false;
          }
          if (response.data.certificateSchedule?.isCertificate == true) {
            this.IsCertificate = true;
            this.certificateReadOnlyForm.controls.isCertificate.setValue(response.data.certificateSchedule?.isCertificate);
          }
          else {
            this.IsCertificate = false;
          }
         

          this.CertificateName = response.data.certificateSchedule?.certificateName;
          if ((this.interimExists == true  ||  this.Initial==false) && (this.definitiveExists == true || this.Definitive==false) && (this.annuallExists == true || this.HasAnnual==false) && (this.interExists == true || this.HasIntermediate==false)) {
            this.ShowAddButton = false;
          }
          else{
            this.ShowAddButton = true;
          }
        }
      },
        (error) => {

        });
  }
  CertificateCheckboxChange(value){
// alert(this.isInOffice)
// alert(this.IsOnboard)
if(this.IsOnboard==true && value=='IsOnboard'){
  this.fm.isOnboard.setValue(true);
  this.fm.isInOffice.setValue(false);
  this.isInOffice=false;
}
else{

}
//alert(this.isInOffice)
if(this.isInOffice==true && value=='isInOffice'){
  this.fm.isInOffice.setValue(true);
  this.fm.isOnboard.setValue(false);
  this.IsOnboard=false;
}
else{

}
  }

loadIssuedBy(){
  this.shipmasterService.getIssuedBy(0)
  .subscribe((response) => {
    if (response.status) {
      this.issuedBys = response.data;
    } else {
      this.issuedBys = [];
    }
  },
    (error) => {
      console.log(error);
    })
}

  loadFlagData() {
    this.shipmasterService.getFlagStates(0)
      .subscribe((response) => {
        if (response.status) {
          this.flags = response.data;
        } else {
          this.flags = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  getFlagStateName(id) {
    if (id != null && id != undefined) {
      var flagName = this.flags.filter(x => x.flagStateId == id);
      this.flagName = flagName[0]?.flagStateName;
    }
    else
      return '';
  }
  getPortName(id) {
    if (id != null && id != undefined) {
      this.unitMaterService.getCodeListbyids(id)
        .subscribe((response) => {
          if (response.message!='Delete') 
            {
              this.locationName= response.message;
           return;
            }
            else if(response.message=='Delete')
            {
              this.locationName ="";
            }
        },
          (error) => {
            console.log(error);
          })
    }
    else
      return '';
  }
  CalculateDates() {
    if(this.rfm.actionType.value=='Annual'){
      this.HasAnnualType = true;
    }
    //if (this.fm.renewalPeriod.value != null && this.Definitive == true && this.rfm.actionType.value=='Definitive') {
      if (this.fm.renewalPeriod.value != null && this.rfm.actionType.value=='Definitive') {
      this.rfm.issueDate.setValue(this.rfm.issueDate.value);
      this.newExpiryDate = new Date(this.rfm.issueDate.value);
      var newDate = new Date(this.newExpiryDate.setMonth(this.newExpiryDate.getMonth() + this.fm.renewalPeriod.value));
      this.newExpiryDate = moment(new Date(newDate)).format("YYYY-MM-DD");
      this.rfm.expiryDate.setValue(this.newExpiryDate);
    }
   // if (this.fm.hasAnnualPeriod.value != null && this.HasAnnualType == true && this.rfm.actionType.value=='Annual') {
    if (this.fm.hasAnnualPeriod.value != null && this.rfm.actionType.value=='Annual') {
      this.rfm.issueDate.setValue(this.rfm.issueDate.value);
      this.newExpiryDate = new Date(this.rfm.issueDate.value);
      var newDate = new Date(this.newExpiryDate.setMonth(this.newExpiryDate.getMonth() + this.fm.hasAnnualPeriod.value));
      this.newExpiryDate = moment(new Date(newDate)).format("YYYY-MM-DD");
      this.rfm.expiryDate.setValue(this.newExpiryDate);
    }
    // if (this.fm.hasIntermediatePeriod.value != null && this.HasIntermediateType == true && this.rfm.actionType.value=='Intermediate') {
      if (this.fm.hasIntermediatePeriod.value != null && this.rfm.actionType.value=='Intermediate') {
      this.rfm.issueDate.setValue(this.rfm.issueDate.value);
      this.newExpiryDate = new Date(this.rfm.issueDate.value);
      var newDate = new Date(this.newExpiryDate.setMonth(this.newExpiryDate.getMonth() + this.fm.hasIntermediatePeriod.value));
      this.newExpiryDate = moment(new Date(newDate)).format("YYYY-MM-DD");
      this.rfm.expiryDate.setValue(this.newExpiryDate);
    }
    //if ((this.fm.shorttermStart.value != null || this.fm.shorttermEnd.value != null )&& this.ShorttermType == true) {
    //   if ((this.fm.shorttermStart.value != null || this.fm.shorttermEnd.value != null )&& this.rfm.actionType.value=='Short Term') {
    //   this.rfm.issueDate.setValue(this.rfm.issueDate.value);
    //   this.newExpiryDate = new Date(this.rfm.issueDate.value);
    //   var newDate = new Date(this.newExpiryDate.setMonth(this.newExpiryDate.getMonth() - (this.fm.shorttermStart.value +this.fm.shorttermEnd.value)));
    //   this.newExpiryDate = moment(new Date(newDate)).format("YYYY-MM-DD");
    //   this.rfm.expiryDate.setValue(this.newExpiryDate);
    // }
  }
  CalculateAddDates(){
    if (this.fm.renewalPeriod.value != null && this.RenewalType == true) {
      this.fm.issueDate.setValue(this.fm.issueDate.value);
      this.newExpiryDate = new Date(this.fm.issueDate.value);
      var newDate = new Date(this.newExpiryDate.setMonth(this.newExpiryDate.getMonth() + this.fm.renewalPeriod.value));
      this.newExpiryDate = moment(new Date(newDate)).format("YYYY-MM-DD");
      this.fm.expiryDate.setValue(this.newExpiryDate);
    }
    // if ((this.fm.interimStart.value != null || this.fm.interimEnd.value != null )&& this.InterimType == true) {
    //   this.fm.issueDate.setValue(this.fm.issueDate.value);
    //   this.newExpiryDate = new Date(this.fm.issueDate.value);
    //   var newDate = new Date(this.newExpiryDate.setMonth(this.newExpiryDate.getMonth() - this.fm.interimStart.value +this.fm.interimEnd.value));
    //   this.newExpiryDate = moment(new Date(newDate)).format("YYYY-MM-DD");
    //   this.fm.expiryDate.setValue(this.newExpiryDate);
    // }
    // if ((this.fm.shorttermStart.value != null || this.fm.shorttermEnd.value != null )&& this.ShorttermType == true) {
    //   this.fm.issueDate.setValue(this.fm.issueDate.value);
    //   this.newExpiryDate = new Date(this.fm.issueDate.value);
    //   var newDate = new Date(this.newExpiryDate.setMonth(this.newExpiryDate.getMonth() - this.fm.shorttermStart.value +this.fm.shorttermEnd.value));
    //   this.newExpiryDate = moment(new Date(newDate)).format("YYYY-MM-DD");
    //   this.fm.expiryDate.setValue(this.newExpiryDate);
    // }
    if (this.fm.hasAnnualPeriod.value != null && this.HasAnnualType == true) {
      this.fm.lastAnnual.setValue(this.fm.lastAnnual.value);
      this.newExpiryDate = new Date(this.fm.lastAnnual.value);
      var newDate = new Date(this.newExpiryDate.setMonth(this.newExpiryDate.getMonth() + this.fm.hasAnnualPeriod.value));
      this.newExpiryDate = moment(new Date(newDate)).format("YYYY-MM-DD");
      this.fm.nextAnnual.setValue(this.newExpiryDate);
    }
    if (this.fm.hasIntermediatePeriod.value != null && this.HasIntermediateType == true) {
      this.fm.lastIntermediate.setValue(this.fm.lastIntermediate.value);
      this.newExpiryDate = new Date(this.fm.lastIntermediate.value);
      var newDate = new Date(this.newExpiryDate.setMonth(this.newExpiryDate.getMonth() + this.fm.hasIntermediatePeriod.value));
      this.newExpiryDate = moment(new Date(newDate)).format("YYYY-MM-DD");
      this.fm.nextIntermediate.setValue(this.newExpiryDate);
    }
  }
  onSubmit() {
    if(this.fm.actionType.value==''){
      this.swal.info('Please select the action type.');
      return;
    }
    if(this.IsFlagStateSpecific == true && this.fm.flagStateId.value==''){
      this.swal.info('Please select the flag.');
      return;
    }
    if(this.IsPortSpecific == true && this.fm.locationName.value==''){
      this.swal.info('Please select the port.');
      return;
    }
    if(this.IsEquipment == true && this.fm.shipComponentName.value==''){
      this.swal.info('Please select the ship component.');
      return;
    }
    if (this.IsCertificate==true &&(this.fm.certificateNumber.value == '' || this.fm.certificateNumber.value == null)) {
      this.swal.info('Please enter certificate number.');
      return;
    }

    if (this.fm.actionType.value == 'Interim' && (this.fm.issueDate.value == '' || this.fm.issueDate.value == null)) {
      this.swal.info('Please enter interim issue date.');
      return;
    }
    if (this.fm.actionType.value == 'Short Term' && (this.fm.issueDate.value == '' || this.fm.issueDate.value == null)) {
      this.swal.info('Please enter short term issue date.');
      return;
    }
  

    if (this.fm.actionType.value == 'Definitive' && (this.fm.issueDate.value == '' || this.fm.issueDate.value == null)) {
      this.swal.info('Please enter definitive issue date.');
      return;
    }
  

    if (this.fm.actionType.value == 'Annual' && (this.fm.lastAnnual.value == '' || this.fm.lastAnnual.value == null)) {
      this.swal.info('Please enter last annual date.');
      return;
    }
    
   
    if (this.fm.actionType.value == 'Intermediate' && (this.fm.lastIntermediate.value == '' || this.fm.lastIntermediate.value == null)) {
      this.swal.info('Please enter last intermediate date.');
      return;
    }
   
    this.ngxUiLoaderService.start();
    const formData = new FormData();
    this.fm.vesselId.setValue(this.VesselId);
    if (this.fileToUpload != null) {
      formData.append('file', this.fileToUpload, this.fileToUpload.name)
    }
   
    this.certificateForm.controls.vesselCertificateId.setValue(this.VesselCertificateId);
    formData.append('data', JSON.stringify(this.certificateForm.value));
    this.shipmasterService.AddVesselCertificate(formData)
      .subscribe(data => {
        if (data.message == "data added") {
          this.swal.success('Added successfully.');
           this.ngxUiLoaderService.stop();
          this.UpdateCertificateData(this.VesselCertificateId);
          this.CloseModal();
          this.loadRenewalHistory();
          this.fileToUpload= new File([],'');
        }

        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.ngxUiLoaderService.stop();
          this.UpdateCertificateData(this.VesselCertificateId);
          this.CloseModal();
          this.loadRenewalHistory();
          this.fileToUpload= new File([],'');
        }
        else if (data.message == "duplicateCode") {
          this.swal.info('Certificate Number already exist. Please enter a unique number for this certificate.');
        }
        else if (data.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
        }
        else if (data.message == "not found") {
          this.swal.info('Data exist not exist');
        }
        else {
        }
      });
      this.ngxUiLoaderService.stop();
    //}
  }
  handleFileInput(file: any) {
    this.files = file.target.files;
    this.fileToUpload = this.files.item(0);
  }
  openModal() {
    this.chfm.flagStateId.setValue('');
    this.selected = [];
    if (this.CertificateNumber != null) {
      $('#issueDate').attr("readonly", true);
      $('#expiryDate').attr("readonly", true);
      $('#lastAnnual').attr("readonly", true);
      $('#nextAnnual').attr("readonly", true);
      $('#lastIntermediate').attr("readonly", true);
      $('#nextIntermediate').attr("readonly", true);
    }
    
    if(this.IsCertificate!=true){
    this.fm.certificateNumber.setValue('');
  }
   this.fileToUpload= new File([],'');
    this.fm.actionType.setValue('');
    this.fm.issuedById.setValue('');
    this.fm.locationName.setValue('');
    this.fm.portId.setValue('');
    this.fm.shipComponentName.setValue('');
    this.UpdateCertificateData(this.VesselCertificateId);
    $("#openAddModal").modal('show');
  }
  CloseModal() {
    //this.certificateForm.reset();
    $("#openAddModal").modal('hide');
  }
  searchComponents($event: any) {
    this.shipmasterService.loadComponentautodata($event.query, this.VesselId).subscribe(
      (response) => {
        this.selected = response;
      }
    );
  }

  getEngPosts(event) {
    this.fm.shipComponentId.setValue(event.shipComponentId);
    this.chfm.shipComponentId.setValue(event.shipComponentId);
    this.rfm.shipComponentId.setValue(event.shipComponentId);
    this.certificateForm.controls.shipComponentId.setValue(event.shipComponentId);
  }

  openEditModal() {
    this.rfm.actionType.setValue('');
    this.HasAnnualType = false;
    this.HasIntermediateType = false;
    this.RenewalType = false;
    this.rfm.certificateNumber.setValue(this.CertificateNumber);
    $("#openEditModal").modal('show');
  }
  CloseEditModal() {
    this.rfm.actionType.setValue('');
    $("#openEditModal").modal('hide');
  }

  TypeDropdown(drop) {
    if (drop == 'Annual') {
      this.rfm.actionType.setValue('Annual');
      this.HasAnnualType = true;
      this.fm.issueDate.setValue('');
      this.fm.expiryDate.setValue('');
      
    } else {
      this.HasAnnualType = false;
    }
    if (drop == 'Interim') {
      this.rfm.actionType.setValue('Interim');
      this.InterimType = true;
      this.fm.lastAnnual.setValue('');
      this.fm.nextAnnual.setValue('');
      this.fm.nextIntermediate.setValue('');
      this.fm.lastIntermediate.setValue('');
      
    } else {
      this.InterimType = false;
    }
    if (drop == 'Short Term') {
      this.rfm.actionType.setValue('Short Term');
      this.ShorttermType = true;
      this.fm.lastAnnual.setValue('');
      this.fm.nextAnnual.setValue('');
      this.fm.nextIntermediate.setValue('');
      this.fm.lastIntermediate.setValue('');
    } else {
      this.ShorttermType = false;
    }
    if (drop == 'Intermediate') {
      this.HasIntermediateType = true;
      this.rfm.actionType.setValue('Intermediate');
      this.fm.issueDate.setValue('');
      this.fm.expiryDate.setValue('');
    } else {
      this.HasIntermediateType = false;
    }
    if (drop == 'Definitive') {
      this.RenewalType = true;
      this.rfm.actionType.setValue('Definitive');
      this.fm.lastAnnual.setValue('');
      this.fm.nextAnnual.setValue('');
      this.fm.nextIntermediate.setValue('');
      this.fm.lastIntermediate.setValue('');
    } else {
      this.RenewalType = false;
    }
    //this.CalculateDates();
  }
  getEditModalData(actionType,vesselCertificateHistoryId) {
    //this.rfm.actionType.setValue('');
    this.rfm.issueDate.setValue('');
    this.rfm.expiryDate.setValue('');
    this.fileToUpload==null;
    this.HasAnnualType = false;
		this.HasIntermediateType = false;
		this.RenewalType = false;
    // this.rfm.portId.setValue('');
    // this.rfm.locationName.setValue('');
    this.historyEditActionType = actionType;
    this.VesselCertificateHistoryId=vesselCertificateHistoryId;
    if(actionType=='Annual'){
      this.rfm.actionType.setValue('Annual');
    }
    if(actionType=='Intermediate'){
      this.rfm.actionType.setValue('Intermediate');
    }
    this.getRenewaldata(vesselCertificateHistoryId)
    $("#openEditModal").modal('show');
  }
  onSubmitHistory() {
    if (this.IsCertificate==true && this.chfm.certificateNumber.value == "") {
      this.swal.info('Please enter certificate number');
      return;
    }
    if(this.IsFlagStateSpecific == true && this.chfm.flagStateId.value==''){
      this.swal.info('Please select the flag.');
      return;
    }
    if(this.IsPortSpecific == true && this.chfm.locationName.value==''){
      this.swal.info('Please select the port.');
      return;
    }
    if(this.IsEquipment == true && this.chfm.shipComponentName.value==''){
      this.swal.info('Please select the ship component.');
      return;
    }
    if ( this.chfm.expiryDate.value !=null && this.chfm.expiryDate.value !='' &&  this.chfm.issueDate.value > this.chfm.expiryDate.value) {
      this.swal.info('Please enter expiry date greater then issue date.');
      return;
    }
    this.ngxUiLoaderService.start();
    const fmdata = new FormData();
    this.chfm.vesselId.setValue(this.VesselId);
    this.chfm.isRenewed.setValue(this.IsRenewed);
    this.chfm.vesselCertificateId.setValue(this.VesselCertificateId);
    if (this.fileToUpload != null)
      fmdata.append('file', this.fileToUpload, this.fileToUpload.name);
    fmdata.append('data', JSON.stringify(this.CertificateHistory.value));
    this.shipmasterService.EditCertificateHistory(fmdata, this.VesselCertificateHistoryId)
      .subscribe(data => {
        if (data.message == "data added") {
          this.locationName='';
          this.fileInput.nativeElement.value = "";
          this.fileToUpload= new File([],'');
          this.swal.success('Updated successfully.');
          this.ngxUiLoaderService.stop();
          this.CloseHistoryModal();   
          this.UpdateCertificateData(this.VesselCertificateId);
          this.loadRenewalHistory();
          this.viewPDF(null,null,null);
        }
        else if (data.message == "updated") {
          this.locationName='';
          this.swal.success('Data has been updated successfully.');
          this.ngxUiLoaderService.stop();
          this.CloseHistoryModal();        
          this.UpdateCertificateData(this.VesselCertificateId);
          this.loadRenewalHistory();
          this.viewPDF(null,null,null);
        }
        else if (data.message == "duplicateCode") {
          this.swal.info('Certificate Number already exist. Please enter a unique number for this certificate.');
        }
        else if (data.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
        }
        else if (data.message == "not found") {
          this.swal.info('Data exist not exist');
        }
        else {
        }
      });
      this.ngxUiLoaderService.stop();

  }
  getEditModalHistory(id) {
    this.VesselCertificateHistoryId = id;
    this.fileToUpload==null;
    this.chfm.flagStateId.setValue('');
    this.shipmasterService.getRenewalHistoryById(id)
      .subscribe((response) => {
        if (response.status) {
          this.CertificateHistory.patchValue(response.data);
          this.ShipAttachmentId = response.data.shipAttachmentId;
          this.IsRenewed = response.data.isRenewed;
          this.urlToEdit=(response.data.atachmentURL==null?null:(environment.url + response.data.atachmentURL));   
          this.AtachmentIsDeleted = response.data.atachmentIsDeleted;
          if (response.data.issueDate != null && response.data.issueDate != undefined)
            this.CertificateHistory.controls.issueDate.setValue(response.data.issueDate.split("T")[0]);
          if (response.data.expiryDate != null && response.data.expiryDate != undefined)
            this.CertificateHistory.controls.expiryDate.setValue(response.data.expiryDate.split("T")[0]);
          if (response.data.actionType == 'Intermediate') {
            this.HasIntermediateType = true;
          }
          else {
            this.HasIntermediateType = false;
          }
          if (response.data.actionType == 'Definitive') {
            this.RenewalType = true;
          }
          else {
            this.RenewalType = false;
          }
          if (response.data.actionType == 'Annual') {
            this.HasAnnualType = true;
          }
          else {
            this.HasAnnualType = false;
          }
          if (response.data.actionType == 'Short Term') {
            this.ShorttermType = true;
          }
          else {
            this.ShorttermType = false;
          }
          if (response.data.actionType == 'Interim') {
            this.InterimType = true;
          }
          else {
            this.InterimType = false;
          }
          // if(response.data.flagStateId !=null || response.data.flagStateId >0){
          //   this.CertificateHistory.controls.flagStateId.setValue(response.data.flagStateId)
          // }
          if(response.data.portId !=null || response.data.portId >0){
            this.CertificateHistory.controls.locationName.setValue(response.data.locationName)
          }
          if(response.data.shipComponentId !=null || response.data.shipComponentId >0){
            this.CertificateHistory.controls.shipComponentName.setValue(response.data.shipComponentName)
          }

          $("#openEditHistoryModal").modal('show');
        }
      },
        (error) => {

        });
  }
  CloseHistoryModal() {
    this.rfm.actionType.setValue('');
    this.urlToEdit='';
    $("#openEditHistoryModal").modal('hide');
    this.loadRenewalHistory(); 
  }

  getRenewaldata(vesselCertificateHistoryId) {
    this.shipmasterService.getRenewaldataById(vesselCertificateHistoryId)
      .subscribe((response) => {
        if (response.status) {
          this.IssueDate = response.data.issueDate;
           this.renewCertificateForm.patchValue(response.data);
          // this.pkey = response.data.attachmentTypeId;
          this.rfm.actionType.setValue('');
          this.rfm.issueDate.setValue(null);
          this.rfm.expiryDate.setValue(null);
          if(response.data.portId !=null || response.data.portId >0){
            this.renewCertificateForm.controls.locationName.setValue(response.data.codeList.locationName)
          }
          if(response.data.shipComponentId !=null || response.data.shipComponentId >0){
            this.renewCertificateForm.controls.shipComponentName.setValue(response.data.shipComponent.shipComponentName)
          }
        }
      },
        (error) => {

        });
  }


  onSubmitRenewal() {
    if (this.IsCertificate==true && this.rfm.certificateNumber.value == "") {
      this.swal.info('Please enter certificate number');
      return;
    }
    if(this.IsFlagStateSpecific == true && this.rfm.flagStateId.value==''){
      this.swal.info('Please select the flag.');
      return;
    }
    if(this.IsPortSpecific == true && this.rfm.locationName.value==''){
      this.swal.info('Please select the port.');
      return;
    }
    if(this.IsEquipment == true && this.rfm.shipComponentName.value==''){
      this.swal.info('Please select the ship component.');
      return;
    }
    if (this.rfm.issueDate.value=='' || this.rfm.issueDate.value==null) {
      this.swal.info('Please enter issue date.');
      return;
    }
    if (this.rfm.expiryDate.value=='' || this.rfm.expiryDate.value==null) {
      this.swal.info('Please enter expiry date.');
      return;
    }

    if (this.rfm.expiryDate.value!=null && this.rfm.expiryDate.value!='' &&  this.rfm.issueDate.value > this.rfm.expiryDate.value) {
      this.swal.info('Please enter expiry date greater than issue date.');
      return;
    }
    
    if (this.IssueDate.split("T")[0]>this.rfm.issueDate.value) {
      this.swal.info('Please enter renewal date greater than previous issue date.');
      return;
    }

    this.ngxUiLoaderService.start();
    // if (this.fileToUpload != null) {
    const fmdata = new FormData();
    this.rfm.vesselId.setValue(this.VesselId);
    this.rfm.vesselCertificateHistoryId.setValue(this.VesselCertificateHistoryId);
    this.rfm.vesselCertificateId.setValue(this.VesselCertificateId);
    if (this.fileToUpload != null)
      fmdata.append('file', this.fileToUpload, this.fileToUpload.name);
    fmdata.append('data', JSON.stringify(this.renewCertificateForm.value));
    this.shipmasterService.RenewalCertificate(fmdata)
      .subscribe(data => {
        if (data.message == "data added") {
          this.swal.success('Added successfully.');
          this.ngxUiLoaderService.stop();
          this.UpdateCertificateData(this.VesselCertificateId);
          this.CloseEditModal();
          this.loadRenewalHistory();
          this.rfm.actionType.setValue('');
          this.viewPDF(null,null,null);
        }
        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.ngxUiLoaderService.stop();
          this.UpdateCertificateData(this.VesselCertificateId);
          this.CloseEditModal();
          this.loadRenewalHistory();
          this.rfm.actionType.setValue('');
          this.viewPDF(null,null,null);
        }
        else if (data.message == "duplicateCode") {
          this.swal.info('Certificate Number already exist. Please enter a unique number for this certificate.');
        }
        else if (data.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
        }
        else if (data.message == "not found") {
          this.swal.info('Data exist not exist');
        }
        else {
        }
      });
      this.ngxUiLoaderService.stop();
    // } else {
    //   this.swal.error('Firstly please add attachment ');
    //   return;
    // }
  }
  //#region  Renewal History

  loadRenewalHistory() {
    this.locationName="";
    this.flagName="";

    this.shipmasterService.getRenewalHistory(this.VesselCertificateId)
      .subscribe(response => {
        if (response.status) {
          var currentdata=response.data;
          this.portData = currentdata.filter(x=>x.locationName!=null && x.isEditable==true);
          this.flagData = currentdata.filter(x=>x.flagStateName!=null && x.isEditable==true);
          this.dataSourceRenewalHistory = response.data;  
          if(this.IsFlagStateSpecific){
            
          var defnitFlag=currentdata.filter(c=>(c.actionType=="Definitive" || c.actionType=="Interim" || c.actionType=="Short Term")  && c.isEditable==true && c.flagStateName!=null);


          var annualFlag=currentdata.filter(c=>c.actionType=="Annual"  && c.isEditable==true && c.flagStateName!=null);

          var IntFlag=currentdata.filter(c=>c.actionType=="Intermediate"  && c.isEditable==true && c.flagStateName!=null);

          if(defnitFlag.length>0)
            this.flagName+=defnitFlag[0].actionType+":"+defnitFlag[0].flagStateName+",";

          if(annualFlag.length>0)
          this.flagName+=annualFlag[0].actionType+":"+annualFlag[0].flagStateName+",";

          if(IntFlag.length>0)
            this.flagName+=IntFlag[0].actionType+":"+IntFlag[0].flagStateName+",";

          }

          if(this.IsPortSpecific){




            var defnitPort=currentdata.filter(c=>(c.actionType=="Definitive" || c.actionType=="Interim" || c.actionType=="Short Term")  && c.isEditable==true && c.locationName!=null);
  
            var annualPort=currentdata.filter(c=>c.actionType=="Annual"  && c.isEditable==true && c.locationName!=null);
  
            var IntPort=currentdata.filter(c=>c.actionType=="Intermediate"  && c.isEditable==true && c.locationName!=null);
  
            if(defnitPort.length>0)
              //console.log(annualPort)
              this.locationName+=defnitPort[0].actionType+":"+defnitPort[0].locationName+",";
  
            if(annualPort.length>0)
            this.locationName+=annualPort[0].actionType+":"+annualPort[0].locationName+",";
  
            if(IntPort.length>0)
              this.locationName+=IntPort[0].actionType+":"+IntPort[0].locationName+",";
  
            }

        }
        else {
          this.dataSourceRenewalHistory = [];
        }
      });
  }
 
  removeRenewalHistory(id) {
    var message = ""
    var title = "";
    message = "Archived successfully.";
        title = "you want to remove certificate."
        if (id > 0) {
          Swal.fire({
            title: 'Are you sure?',
            text: title,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Yes',
            cancelButtonText: 'No'
          }).then((result) => {
            if (result.value) {
              this.shipmasterService.removeRenewalHistory(id)
              .subscribe(data => {
                if (data.message == "data added") {
                  this.swal.success('Removed successfully.');
                  this.loadRenewalHistory();
                  this.UpdateCertificateData(this.VesselCertificateId);
                  this.viewPDF(null, null,null);
                }
                else {
        
                }
            })
        }
      });
  }
}
viewPDF(url, remarks,id) { 
  this.selectedIndex = id;
    this.urlToOpen=url==null?null:(environment.url + url); 
    this.remarkstoShow=remarks;
    this.urlSafe = this.sanitizer.bypassSecurityTrustResourceUrl(environment.url + url);
  }
  //#endregion
  deleteAttachment(id)
  {
    var message = ""
    var title = "";
    message = "Archived successfully.";
        title = "you want to remove attachment."
        if (id > 0) {
          Swal.fire({
            title: 'Are you sure?',
            text: title,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Yes',
            cancelButtonText: 'No'
          }).then((result) => {
            if (result.value) {
              this.shipmasterService.removeCertAttachment(id)
              .subscribe(data => {
                if (data.message == "success") {
                  this.urlToEdit=null;     
                  this.fileToUpload= new File([],'');             
                  this.swal.success('Removed successfully.');
                   
                }
                else {
        
                }
            })
        }
      });
  }
  }
  searchPorts($event: any) {
    this.shipmasterService.loadPortsautodata($event.query,).subscribe(
      (response) => {
        this.selected = response;
        response.map(item => ({
                  locationId: item.locationId,
                  locationName: item.locationName,
                }));
      }
    );
  }
  getEngPostss(event) {
    this.fm.portId.setValue(event.locationId);
    this.fm.locationName.setValue(event.locationName);
    this.chfm.locationName.setValue(event.locationName);
    this.chfm.portId.setValue(event.locationId);
    this.rfm.portId.setValue(event.locationId);
    this.rfm.locationName.setValue(event.locationName);
  }
getLink(Id)
{
  return `${btoa(Id)}`; 
}
}
