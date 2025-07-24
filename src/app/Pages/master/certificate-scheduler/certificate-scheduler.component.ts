import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DialogService } from 'primeng/dynamicdialog';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { Keys } from '../../Shared/localKeys';
import { Router } from '@angular/router';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { RightsModel } from '../../Models/page-rights';
import { configurationEnum, moduleEnum, pmsOverviewEnum } from '../../Shared/rights-enum';
import { NgxUiLoaderService } from 'ngx-ui-loader';

declare let Swal, $: any;
@Component({
  selector: 'app-certificate-scheduler',
  templateUrl: './certificate-scheduler.component.html',
  styleUrls: ['./certificate-scheduler.component.css'],
  providers: [DialogService]
})
export class CertificateSchedulerComponent implements OnInit{
  index: any = null;filteredCountries: any[];   LocationPortList: any[] = [];
  ConvenientPortsList: { locationId: number, fullName: string }[] = [];
  lastIndex = -1;positions:any;selectedLocationPort: { locationId: number, fullName: string }[] = [];
  notificationForm:FormGroup;notifications:any[];notificationRows: number = 200;
  certificateGroupForm:FormGroup;searchForm:FormGroup;certificateGroupDataSource:any[]; PageTotalCertificateGroup: number;flag; pkey: number = 0;flagCertificateGroup;selectedIndex: any;selected: any[];VesselCertificateForm:FormGroup;
  rows: number = 200; pageNumber: number = 0; page: number = 1; selectionCertificateGroup:any[];
  certificateLinkForm:FormGroup;dataSourceFilterCertificates:any[]; selectionFilterCertificates:any[];
  dataSourceGroups:any[];dataSourcelinkedCertificates:any[];linkedVessels:any[];
  HasIntermediateData:boolean=false;vessels:any[];selectionVessels:any[];CertificateScheduleData:boolean=false;
  IsFlagStateSpecific:boolean=false; showDrop:any;IsPortSpecific:boolean=false;InterimData:boolean=false;
  GroupId: any;certificateScheduleForm:FormGroup; RenewalPeriodData:boolean=false;HasAnnualData:boolean=false;ShorttermData:boolean=false;
  selectedGroup: any;flags:any[];certificateSchedules:any[];disablehasIntermediateInputs:boolean=false;disablehasAnnualInputs:boolean=false;IsEquipment:boolean=false;IsCertificate:boolean=false;IsSurvey:boolean=false;
  CertificateScheduleId: any;LinkedVesselPageTotal: number=0;MonthlyDrop:boolean=false;WeeklyDrop:boolean=false;
  CertificateGroupLinkId: any;rights: RightsModel;totalVessels: number=0;
  linkedVesselRows: number = 200;linkedVesselFlag;ShowDateInput:boolean=false;
  linkedVesselPageNumber: number = 0;selectApplies: string[] = [];IsAlert:boolean=false;selectWhenDays: string[] = [];
  filterCertificateTotal:number=0;selectedApplies: string[] = [];IsEmail:boolean=false;selectedWhenDays: string[] = [];I
  dropdownAppliesSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };selectedWhenWeeks: string[] = [];
  dropdownwhenDaysSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };selectWhenWeeks: string[] = [];
  dropdownwhenWeeksSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
  CertificateName: any;
  days: any = [
    { dayId: 1, day: '1'},
    { dayId: 2, day: '2'},
    { dayId: 3, day: '3'},
    { dayId: 4, day: '4'},
    { dayId: 5, day: '5'},
    { dayId: 6, day: '6'},
    { dayId: 7, day: '7'},
    { dayId: 8, day: '8'},
    { dayId: 9, day: '9'},
    { dayId: 10, day: '10'},
    { dayId: 11, day: '11'},
    { dayId: 12, day: '12'},
    { dayId: 13, day: '13'},
    { dayId: 14, day: '14'},
    { dayId: 15, day: '15'},
    { dayId: 16, day: '16'},
    { dayId: 17, day: '17'},
    { dayId: 18, day: '18'},
    { dayId: 19, day: '19'},
    { dayId: 20, day: '20'},
    { dayId: 21, day: '21'},
    { dayId: 22, day: '22'},
    { dayId: 23, day: '23'},
    { dayId: 24, day: '24'},
    { dayId: 25, day: '25'},
    { dayId: 26, day: '26'},
    { dayId: 27, day: '27'},
    { dayId: 28, day: '28'},
    { dayId: 29, day: '29'},
    { dayId: 30, day: '30'},

  ];
  weeks:any = [
    { dayId: 1, day: 'Monday'},
    { dayId: 2, day: 'Tuesday' },
    { dayId: 3, day: 'Wednesday' },
    { dayId: 4, day: 'Thursday' },
    { dayId: 5, day: 'Friday' },
    { dayId: 6, day: 'Saturday' },
    { dayId: 7, day: 'Sunday' },
  ];
  constructor(private fb: FormBuilder, private swal: SwalToastService,public dialog: DialogService,private router: Router, private shipmasterService: ShipmasterService,private userManagementService: UserManagementService, private loader: NgxUiLoaderService,) { }

  ngOnInit(): void {
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined)
    {
     this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    }   
    this.IsAlert=true;
    this.IsEmail=true;
    this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      excel: [''],
      certificateGroupLinkId: [''],
    });
    this.certificateGroupForm = this.fb.group({
      certificateGroupId: [0],
      groupName: ['', [Validators.required]]
    });
    this.certificateLinkForm = this.fb.group({
      certificateGroupLinkId: [0],
      certificateId: ['', [Validators.required]],
      certificateGroupId: ['', [Validators.required]],
      certificateIds:['']
    });
    this.notificationForm = this.fb.group({
      certificateAlertId: [0],
      certificateGroupLinkId: [0],
      isAlert: [''],
      isActive:[''],
      isEmail:[''],
      site:[''],
      appliesTo:[''],
      startBefore:['', [Validators.required]],
      triggerWhen:[''],
      emailFrequency:[''],
      until:['', [Validators.required]],
      whenDays:[''],
      untilDays:[''],
      whenWeek:[''],
      certificateName:[''],
    });
    
    this.certificateScheduleForm = this.fb.group({
      certificateScheduleId: [0],
      certificateId: ['', [Validators.required]],
      certificateName: ['', [Validators.required]],
      certificateGroupLinkId:[''],
      flagStateId:[''],
      isPortSpecific:[''],
      portId:[''],
      isEquipment:[''],
      isCertificate:[''],
      renewal:[''],
      renewalPeriod:[''],
      renewalStart:[''],
      renewalEnd:[''],
      hasAnnual:[''],
      hasAnnualPeriod:[''],
      hasAnnualStart:[''],
      hasAnnualEnd:[''],
      hasIntermediate:[''],
      hasIntermediatePeriod:[''],
      hasIntermediateStart:[''],
      hasIntermediateEnd:[''],
      isFlagStateDrop:[''],
      isFlagStateSpecific:[''],
      locationName:[''],
      interim:[''],
      interimStart:[''],
      interimEnd:[''],
      shortterm:[''],
      shorttermStart:[''],
      shorttermEnd:[''],
      isSurvey:[''],
    });
    this.VesselCertificateForm = this.fb.group({
      vesselCertificateId: [0],
      certificateId:[0],
         vesselId:[0],
         certificateGroupLinkId:[0],
         certificateScheduleId:[0],
         certificateNumber:[''],
         issueDate:[''],
         expiryDate:[''],
         lastAnnual:[''],
         nextAnnual:[''],
         lastIntermediate:[''],
         nextIntermediate:[''],
         isOnboard:[''],
         isInOffice:[''],
         initial:[''],
         shipComponentId:[''],
         vesselIds:[''],
    });
    this.dropdownAppliesSetting = {
      singleSelection: false,
      idField: 'userPositionId',
      textField: 'positionName',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
      allowSearchFilter: true
    };
    this.dropdownwhenDaysSetting = {
      singleSelection: false,
      idField: 'dayId',
      textField: 'day',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
      allowSearchFilter: true
    };    
    this.dropdownwhenWeeksSetting = {
      singleSelection: false,
      idField: 'dayId',
      textField: 'day',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
      allowSearchFilter: true
    };
    
this.loadRights();
this.loadLinkedCertificates(0);
this.loadFlagData();

$("#renewalMonth1").attr("disabled", true);
$("#renewalMonth2").attr("disabled", true);
$("#renewalMonth3").attr("disabled", true);
$("#renewalMonth4").attr("disabled", true);
$("#renewalMonth5").attr("disabled", true);
$("#renewalMonth6").attr("disabled", true);
this.ResetCertificateScheduleForm();
this.disableInputs();
this.loadPortList();
  }

  get cgfm() { return this.certificateGroupForm.controls };
  get sfm() { return this.searchForm.controls };
  get clfm() { return this.certificateLinkForm.controls };
  get csfm() { return this.certificateScheduleForm.controls };
  get vcfm() { return this.VesselCertificateForm.controls };
  get nfm() { return this.notificationForm.controls };

  // getYears() {
  //   this.weeks = [
  //     { dayId: 1, day: 'Monday'},
  //     { dayId: 2, day: 'Tuesday' },
  //     { dayId: 3, day: 'Wednesday' },
  //     { dayId: 4, day: 'Thursday' },
  //     { dayId: 5, day: 'Friday' },
  //     { dayId: 6, day: 'Saturday' },
  //     { dayId: 7, day: 'Sunday' },
  //   ];
  //  return this.weeks;
  // }


  loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS,configurationEnum.certificateScheduler).subscribe((response) => {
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
  loadCertificateGroups(status: number){
    if(this.sfm.keyword.value!=null || this.sfm.keyword.value!=''){
    this.selectionCertificateGroup=[];
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('False');
    this.shipmasterService.getCertificateGroupsPagination(this.searchForm.value)
      .subscribe(response => {
        this.flagCertificateGroup = status;
        this.certificateGroupDataSource=response.data;
        this.PageTotalCertificateGroup = response.total;
        this.clear();
      });
    }
    else{
      this.loadLinkedCertificates(0);
    }
  }
  openGroupModal(){
    $("#addGroupsModal").modal('show');
    this.sfm.status.setValue(0);
    this.loadCertificateGroups(0);
    
  }
loadGroups(){
  this.shipmasterService.getCertificateGroups(0)
  .subscribe((response) => {
    if (response.status) {
      this.dataSourceGroups = response.data;
    } else {
      this.dataSourceGroups = [];
    }
  },
    (error) => {
      console.log(error);
    })
}

  onPageChangeCertificateGroup(event: any) {
    if (event == undefined) {

    }
    else {
    this.rows =  event.rows;
    this.pageNumber =  event.page;
    this.loadCertificateGroups(this.flagCertificateGroup);
    }
}

onSubmit(form: any) {
   this.loader.start();
  this.shipmasterService.addCertificateGroups(form.value)
    .subscribe(data => {
      if (data.message == "data added") {
        this.swal.success('Added successfully.');
         this.loader.stop();
        this.clear();
        this.loadCertificateGroups(0);
        this.loadLinkedCertificates(0);
      }
      else if (data.message == "updated") {
        this.swal.success('Data has been updated successfully.');
         this.loader.stop();
        this.clear();
        this.loadCertificateGroups(0);
        this.loadLinkedCertificates(0);
      }
      else if (data.message == "duplicate") {
        this.swal.info('Data already exist. Please enter new data');
         this.loader.stop();
        this.loadCertificateGroups(0);
      }
      else if (data.message == "not found") {
        this.swal.info('Data exist not exist');
         this.loader.stop();
        this.loadCertificateGroups(0);
      }
      else {
      }
    });
     this.loader.stop();
}
clear() {
  this.certificateGroupForm.reset();
  this.certificateGroupForm.controls.certificateGroupId.setValue(0);
  (document.getElementById('abc') as HTMLElement).focus();
}
closeModalGroup(){
  $("#addGroupsModal").modal('hide');
  (document.getElementById('collapse3') as HTMLElement).classList.add("collapse");
  (document.getElementById('collapse3') as HTMLElement).classList.remove("show");
}
close() {
  this.certificateGroupForm.reset();
  this.certificateGroupForm.controls.certificateGroupId.setValue(0);
  (document.getElementById('collapse3') as HTMLElement).classList.add("collapse");
  (document.getElementById('collapse3') as HTMLElement).classList.remove("show");
}
Updatedata(id) {
  (document.getElementById('collapse3') as HTMLElement).classList.remove("collapse");
  (document.getElementById('collapse3') as HTMLElement).classList.add("show");
  this.shipmasterService.getCertificateGroupById(id)
    .subscribe((response) => {
      if (response.status) {
        $("html, body").animate({ scrollTop: 0  }, "fast");
        this.certificateGroupForm.patchValue(response.data);
        this.pkey = response.data.certificateGroupId;
        this.loadLinkedCertificates(0);

      }
    },
      (error) => {

      });
}
UnArchiveData(){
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
  // const numSelected = this.selection.selected;
  const numSelected = this.certificateGroupDataSource.filter((val) => this.selectionCertificateGroup?.includes(val));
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
        this.shipmasterService.UnarchiveCertificateGroup(numSelected).subscribe(result => {
          this.selectionCertificateGroup=[];
          this.swal.success(message);
          this.loadCertificateGroups(this.flagCertificateGroup);
          this.loadLinkedCertificates(0);
        })

      }
    })

  } else {
    this.swal.info('Select at least one row')
  }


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
  const numSelected = this.certificateGroupDataSource.filter((val) => this.selectionCertificateGroup?.includes(val));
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
        this.shipmasterService.archiveCertificateGroup(numSelected).subscribe(result => {
          if (result.message!='Delete') 
            {
               this.swal.error('Warning: '+result.message+' already linked with certificate.You cannot archive this group.');
               this.selectionCertificateGroup=[];
               this.loadCertificateGroups(this.flagCertificateGroup);
               this.loadLinkedCertificates(0);
           return;
            }
            else if(result.message=='Delete')
              {
                this.swal.success(message);
               this.selectionCertificateGroup=[];
               this.loadCertificateGroups(this.flagCertificateGroup);
          this.loadLinkedCertificates(0);
              }

          // this.selectionCertificateGroup=[];
          // this.swal.success(message);
          // this.loadCertificateGroups(this.flagCertificateGroup);
          // this.loadLinkedCertificates(0);
        })

      }
    })

  } else {
    this.swal.info('Select at least one row')
  }
}
applyFilter() {
  this.page = 1; this.pageNumber = 0;
  this.loadLinkedCertificates(0);
  // this.onPageChange(event);
}

clearSearchInput() {
  this.sfm.keyword.setValue('');
  this.applyFilter()
}

//#region  Certificate Linking

CloseCertificateLinkingParts() {
  //this.spareLinkForm.reset();
  //this.slfm.componentSpareId.setValue(0);
  //this.selectionAss=[];
  // this.spareParts=[];   
  this.selectionFilterCertificates=[];
  this.clfm.certificateGroupId.setValue('');
  $("#certificateLinkingModal").modal('hide');
 
}

openCertificateLinkingModal(){
  $("#certificateLinkingModal").modal('show');
  this.loadGroups();
  this.loadCertificateLinking();
}

onCertificateLinkAdd(){
  const numSelected = this.dataSourceFilterCertificates.filter((val) => this.selectionFilterCertificates?.includes(val));
  if (numSelected.length <= 0) {
    this.swal.error('There is no certificate selected');
    return;
  }
  const formData = new FormData();
if(this.GroupId>0){
  this.certificateLinkForm.controls.certificateGroupId.setValue(this.GroupId);
}
else{
  this.swal.error('Please select the group');
  return;
}
this.certificateLinkForm.controls.certificateIds.setValue(numSelected.map(x => x.certificateId
).join(','));
formData.append('data', JSON.stringify(this.certificateLinkForm.value));
this.shipmasterService.AddGroupCertificateLinking(formData)
.subscribe(data => {
  if (data.message == "data added") {
    this.swal.success('Added successfully.');
    this.clear();
    //this.closeModal();
    this.CloseCertificateLinkingParts();
    this.loadLinkedCertificates(0);
  }
  else if (data.message == "updated") {
    this.swal.success('Data has been updated successfully.');
    this.clear();
    //this.closeModal();
    this.CloseCertificateLinkingParts();
    this.loadLinkedCertificates(0);
  }
  else if (data.message == "duplicate") {
    this.swal.info('Data already exist. Please enter new data');
    this.CloseCertificateLinkingParts();
  }
  else if (data.message == "not found") {
    this.swal.info('Data exist not exist');
    this.CloseCertificateLinkingParts();
  }
  else {

  }
});
}
onSelectGroup(group){
  this.GroupId = group;
}
loadCertificateLinking(){
  this.shipmasterService.getLinkingCertificates(0)
  .subscribe((response) => {
    if (response.status) {
      this.dataSourceFilterCertificates = response.data;
      this.filterCertificateTotal = response.total;
    } else {
      this.dataSourceFilterCertificates = [];
    }
  },
    (error) => {
      console.log(error);
    })
}

loadLinkedCertificates(groupId){
  this.shipmasterService.getLinkingCertificatesById(groupId,this.sfm.keyword.value?this.sfm.keyword.value:'null')
  .subscribe((response) => {
    if (response.status) {
      this.dataSourcelinkedCertificates = response.data;
    } else {
      this.dataSourcelinkedCertificates = [];
    }
  },
    (error) => {
      console.log(error);
    })
}
DelinkGroupCertificate(certificateGroupLinkId){
  this.shipmasterService.DelinkGroupCertificate(certificateGroupLinkId)
  .subscribe(data => {
    if (data.message == "data added") {
      this.swal.success('Delink successfully.');
      this.loadLinkedCertificates(0);
      this.ResetCertificateScheduleForm();
      this.csfm.CertificateName.setValue('');
      this.linkedVessels = [];
    }
    else if (data.message == "linked Vessel") {
      this.swal.info('This certificate is already linked with vessels. You cannot delink/delete this certificate.');
      this.clear();
      // this.loadLinkedCertificates(0);
      // this.ResetCertificateScheduleForm();
    }
    else if (data.message == "updated") {
      this.swal.success('Data has been updated successfully.');
      this.clear();
      this.loadLinkedCertificates(0);
      this.ResetCertificateScheduleForm();
      this.linkedVessels = [];
    }
    else if (data.message == "duplicate") {
      this.swal.info('Cerificate scheduler details not added.');
      this.CloseCertificateLinkingParts();
      this.ResetCertificateScheduleForm();
    }
    else if (data.message == "not found") {
      this.swal.info('Data exist not exist');
      this.CloseCertificateLinkingParts();
      this.ResetCertificateScheduleForm();
    }
    else {
  
    }
  });


}


//#endregion


//#region Certificate Schedule

fillScheduleData(certificateGroupLinkId){
  this.certificateScheduleForm.reset();
  //this.ResetCertificateScheduleForm();
  this.shipmasterService.getScheduleData(certificateGroupLinkId)
  .subscribe((response) => {
    if (response.status) {
      this.csfm.certificateId.setValue(response.data.certificateId);
      this.csfm.certificateName.setValue(response.data.certificateName);
      this.csfm.certificateGroupLinkId.setValue(certificateGroupLinkId);
      this.IsFlagStateSpecific=false;
      this.IsPortSpecific=false;
      this.RenewalPeriodData=false;
      this.HasAnnualData=false;
      this.HasIntermediateData=false;
    } else {
    }
  },
    (error) => {
      console.log(error);
    })
}

onSubmitCertificateSchedule(form: any){

if(this.csfm.certificateScheduleId.value==null){
  this.csfm.certificateScheduleId.setValue(0);
}
if(this.RenewalPeriodData==true && (this.csfm.renewalPeriod.value=='' || this.csfm.renewalStart.value==''|| this.csfm.renewalEnd.value=='')){
  this.swal.info('Please enter the Renewal Detail');
  return;
}
if(this.HasAnnualData==true && (this.csfm.hasAnnualPeriod.value=='' || this.csfm.hasAnnualStart.value==''|| this.csfm.hasAnnualEnd.value=='')){
  this.swal.info('Please enter the Annual Detail');
  return;
}
if(this.HasIntermediateData==true && (this.csfm.hasIntermediatePeriod.value=='' || this.csfm.hasIntermediateStart.value==''|| this.csfm.hasIntermediateEnd.value=='')){
  this.swal.info('Please enter the Intermediate Detail');
  return;
}
if(this.InterimData==true && (this.csfm.interimStart.value=='' || this.csfm.interimEnd.value=='')){
  this.swal.info('Please enter the Interim Detail');
  return;
}
if(this.ShorttermData==true && (this.csfm.shorttermStart.value=='' || this.csfm.shorttermEnd.value=='')){
  this.swal.info('Please enter the Shortterm Detail');
  return;
}
this.loader.start();
form.value.portId = this.selectedLocationPort.filter(item => item.locationId).map(item => item.locationId).join(',')

  this.shipmasterService.addCertificateSchedule(form.value)
  .subscribe(data => {
    if (data.message == "data added") {
      this.swal.success('Added successfully.');
      this.loader.stop();
      this.CertificateScheduleId = data.certificateScheduleId;
      this.clear();
      this.loadLinkedVesselData(this.CertificateGroupLinkId,this.linkedVesselFlag);
    }
    else if (data.message == "updated") {
      this.swal.success('Data has been updated successfully.');
      this.loader.stop();
      this.CertificateScheduleId = data.certificateScheduleId;
      this.clear();
      this.loadLinkedVesselData(this.CertificateGroupLinkId,this.linkedVesselFlag);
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
RenewalBoxChange(){
  if(this.RenewalPeriodData==false){
    $("#renewalPeriod").attr("readOnly", true);
    $("#renewalStart").attr("readOnly", true);
    $("#renewalEnd").attr("readOnly", true);
  }
  else{
    $("#renewalPeriod").attr("readOnly", false);
  $("#renewalStart").attr("readOnly", false);
  $("#renewalEnd").attr("readOnly", false);
  }
  
}

InterimBoxChange(){
  if(this.InterimData==false){
    $("#interimStart").attr("readOnly", true);
    $("#interimEnd").attr("readOnly", true);
  }
  else{
  $("#interimStart").attr("readOnly", false);
  $("#interimEnd").attr("readOnly", false);
  }
  
}
shorttermBoxChange(){
  if(this.ShorttermData==false){
    $("#shorttermStart").attr("readOnly", true);
    $("#shorttermEnd").attr("readOnly", true);
  }
  else{
  $("#shorttermStart").attr("readOnly", false);
  $("#shorttermEnd").attr("readOnly", false);
  }
  
}
HasAnnualBoxChange(){
  if(this.HasAnnualData==false){
    $("#hasAnnualPeriod").attr("readOnly", true);
    $("#hasAnnualStart").attr("readOnly", true);
    $("#hasAnnualEnd").attr("readOnly", true);
 }
 else{
   $("#hasAnnualPeriod").attr("readOnly", false);
$("#hasAnnualStart").attr("readOnly", false);
$("#hasAnnualEnd").attr("readOnly", false);
 }
}
HasIntermediateBoxChange(){
  if(this.HasIntermediateData==false){
    $("#hasIntermediatePeriod").attr("readOnly", true);
  $("#hasIntermediateStart").attr("readOnly", true);
  $("#hasIntermediateEnd").attr("readOnly", true);
 }
 else{
  $("#hasIntermediatePeriod").attr("readOnly", false);
$("#hasIntermediateStart").attr("readOnly", false);
$("#hasIntermediateEnd").attr("readOnly", false);
 }
}
loadCertificateSchedule(certificateGroupLinkId){  
  this.CertificateScheduleId =null;
  this.CertificateGroupLinkId=null;

  this.selectedIndex = certificateGroupLinkId;
  this.shipmasterService.getCertificateSchedule(certificateGroupLinkId)
  .subscribe((response) => {
    if (response.status) {
      // if(response.data.portId!=null){
      //   this.csfm.locationName.setValue(response.data.codeList?.locationName +'-'+response.data.codeList?.countryMaster?.countryName);
      // }
      //debugger
      this.ConvenientPortsList = [];
      if (response.data.portId != '' && response.data.portId != null) {
        const objProcR = response.data.portId.split(',');
        this.ConvenientPortsList = objProcR.map(item => {
          return this.LocationPortList.find(x => x.locationId == item);
        });
        const merge4 = this.ConvenientPortsList.flat(1);
        this.ConvenientPortsList = merge4;
        // this.csfm.locationName.setValue(this.ConvenientPortsList[0].fullName);
        // console.log(this.ConvenientPortsList)
      }

      response.data.portId = this.ConvenientPortsList;   
    
      this.CertificateScheduleData = true;
      this.certificateScheduleForm.patchValue(response.data);
      this.csfm.certificateId.setValue(response.data.certificateId);
      this.csfm.certificateName.setValue(response.data.certificateName);
      this.CertificateName = response.data.certificateName;
      this.csfm.certificateGroupLinkId.setValue(certificateGroupLinkId);
      this.CertificateScheduleId = response.data.certificateScheduleId;
      this.CertificateGroupLinkId = certificateGroupLinkId;
      this.certificateScheduleForm.controls.portId.patchValue(this.ConvenientPortsList);
      
      
      this.loadLinkedVesselData(certificateGroupLinkId,0);
      this.loadNotificationData();
      this.loadUserPositions();
      this.certificateScheduleForm.controls.portId.patchValue(this.ConvenientPortsList);
      if(response.data.hasIntermediate==true){
        this.HasIntermediateData = true;       
      }
      else{
        this.HasIntermediateData = false;        
      }
      if(response.data.hasAnnual==true){
        this.HasAnnualData = true;       
      }
      else{
        this.HasAnnualData = false;      
      }
      if(response.data.renewal==true){
        this.RenewalPeriodData = true;       
      }
      else{
        this.RenewalPeriodData = false;        
      }
      if(response.data.interim==true){
        this.InterimData = true;       
      }
      else{
        this.InterimData = false;        
      }
      if(response.data.shortterm==true){
        this.ShorttermData = true;       
      }
      else{
        this.ShorttermData = false;        
      }
      this.disableInputs();
    //this.certificateScheduleForm.controls.isPortSpecific.patchValue(true);
    this.certificateScheduleForm.controls.portId.patchValue(this.ConvenientPortsList);
    }
    else{
      this.IsFlagStateSpecific=false;
      this.IsPortSpecific=false;
      this.RenewalPeriodData=false;
      this.HasAnnualData=false;
      this.HasIntermediateData=false;
      this.CertificateScheduleData = false;
      this.ShorttermData= false;
      this.CertificateGroupLinkId = certificateGroupLinkId;
      $("#renewalPeriod").attr("readOnly", true);
      $("#renewalStart").attr("readOnly", true);
      $("#renewalEnd").attr("readOnly", true);
      $("#hasAnnualPeriod").attr("readOnly", true);
    $("#hasAnnualStart").attr("readOnly", true);
    $("#hasAnnualEnd").attr("readOnly", true);
    $("#hasIntermediatePeriod").attr("readOnly", true);
    $("#hasIntermediateStart").attr("readOnly", true);
    $("#hasIntermediateEnd").attr("readOnly", true);
    $("#shorttermStart").attr("readOnly", true);
    $("#shorttermEnd").attr("readOnly", true);
      this.fillScheduleData(this.CertificateGroupLinkId);
      this.loadLinkedVesselData(this.CertificateGroupLinkId,this.linkedVesselFlag);
      this.loadNotificationData();
      this.loadUserPositions();
     // this.getYears();
    } 
  },
    (error) => {
      console.log(error);
    })
}
ResetCertificateScheduleForm(){
  //this.loadCertificateSchedule(this.CertificateGroupLinkId);
  if(this.CertificateScheduleData = false){
  this.certificateScheduleForm.reset();
  this.IsFlagStateSpecific=false;
      this.IsPortSpecific=false;
      this.RenewalPeriodData=false;
      this.HasAnnualData=false;
      this.HasIntermediateData=false;
      this.IsSurvey=false;
      $("#renewalPeriod").attr("readOnly", true);
      $("#renewalStart").attr("readOnly", true);
      $("#renewalEnd").attr("readOnly", true);
      $("#hasAnnualPeriod").attr("readOnly", true);
    $("#hasAnnualStart").attr("readOnly", true);
    $("#hasAnnualEnd").attr("readOnly", true);
    $("#hasIntermediatePeriod").attr("readOnly", true);
    $("#hasIntermediateStart").attr("readOnly", true);
    $("#hasIntermediateEnd").attr("readOnly", true);
}
else{
  this.loadCertificateSchedule(this.CertificateGroupLinkId)
}
// this.csfm.certificateScheduleId.setValue(0);
// this.csfm.flagStateId.setValue('');
// this.csfm.isPortSpecific.setValue('');
// this.csfm.portId.setValue('');
// this.csfm.isEquipment.setValue('');
// this.csfm.isCertificate.setValue('');
// // this.csfm.renewal.setValue('');
// this.csfm.renewalPeriod.setValue('');
// this.csfm.renewalStart.setValue('');
// this.csfm.renewalEnd.setValue('');
// // this.csfm.hasAnnual.setValue('');
// this.csfm.hasAnnualPeriod.setValue('');
// this.csfm.hasAnnualStart.setValue('');
// this.csfm.hasAnnualEnd.setValue('');
// // this.csfm.hasIntermediate.setValue('');
// this.csfm.hasIntermediatePeriod.setValue('');
// this.csfm.hasIntermediateStart.setValue('');
// this.csfm.hasIntermediateEnd.setValue('');
// this.csfm.isFlagStateDrop.setValue('');
// this.csfm.isFlagStateSpecific.setValue('');
this.disableInputs();
}
IsFlagStateSpecificDrop(){
if(this.IsFlagStateSpecific==true){
  this.IsPortSpecific=false;
  this.IsEquipment=false;
  this.IsCertificate=false;
  this.IsSurvey=false;
  this.csfm.isCertificate.setValue('');
  this.csfm.isPortSpecific.setValue('');
  this.csfm.locationName.setValue('');
  this.csfm.isEquipment.setValue('');
}
else{
}
}
IsPortSpecificDrop(){
  if(this.IsPortSpecific==true){
    this.IsFlagStateSpecific=false;
    this.IsEquipment=false;
    this.IsCertificate=false;
    this.IsSurvey=false;
    this.csfm.isCertificate.setValue('');
    this.csfm.isFlagStateSpecific.setValue('');
    this.csfm.flagStateId.setValue('');
    this.csfm.isEquipment.setValue('');
    
  }
  else{
    
  }
}
IsEquipmentDrop(){
  if(this.IsEquipment==true){
    this.IsFlagStateSpecific=false;
    this.IsPortSpecific=false;
    this.IsFlagStateSpecific=false;
    this.IsCertificate=false;
    this.IsSurvey=false;
    this.csfm.isCertificate.setValue('');
    this.csfm.isFlagStateSpecific.setValue('');
    this.csfm.flagStateId.setValue('');
    this.csfm.isPortSpecific.setValue('');
    this.csfm.locationName.setValue('');
  }
  else{
    
  }
}
IsCertificateDrop(){
  if(this.IsCertificate==true){
    this.IsEquipment=false;
    this.IsFlagStateSpecific=false;
    this.IsPortSpecific=false;
    this.IsSurvey=false;
    this.csfm.isFlagStateSpecific.setValue('');
    this.csfm.flagStateId.setValue('');
    this.csfm.isPortSpecific.setValue('');
    this.csfm.locationName.setValue('');
  }
  else{
    
  }
}
IsSurveyDrop(){
  if(this.IsSurvey==true){
    this.IsEquipment=false;
    this.IsFlagStateSpecific=false;
    this.IsPortSpecific=false;
    this.IsCertificate=false;
    this.csfm.isFlagStateSpecific.setValue('');
    this.csfm.flagStateId.setValue('');
    this.csfm.isPortSpecific.setValue('');
    this.csfm.locationName.setValue('');
  }
  else{
    
  }
}
loadFlagData(){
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

getEngPosts(event) {
  this.csfm.portId.setValue(event.locationId);
  this.csfm.locationName.setValue(event.locationName);
}


disableInputs(){
  if( this.HasIntermediateData == false){
    $("#hasIntermediatePeriod").attr("readOnly", true);
    $("#hasIntermediateStart").attr("readOnly", true);
    $("#hasIntermediateEnd").attr("readOnly", true);
  }
 
  if(this.HasAnnualData==false){
    $("#hasAnnualPeriod").attr("readOnly", true);
        $("#hasAnnualStart").attr("readOnly", true);
        $("#hasAnnualEnd").attr("readOnly", true);
  }
  if(this.RenewalPeriodData == false){
    $("#renewalPeriod").attr("readOnly", true);
    $("#renewalStart").attr("readOnly", true);
    $("#renewalEnd").attr("readOnly", true);
  }
  if(this.InterimData == false){
    $("#interimStart").attr("readOnly", true);
    $("#interimEnd").attr("readOnly", true);
  }

  if( this.InterimData == true){
    $("#interimStart").attr("readOnly", false);
    $("#interimEnd").attr("readOnly", false);
  }
  if(this.ShorttermData == false){
    $("#shorttermStart").attr("readOnly", true);
    $("#shorttermEnd").attr("readOnly", true);
  }

  if( this.ShorttermData == true){
    $("#shorttermStart").attr("readOnly", false);
    $("#shorttermEnd").attr("readOnly", false);
  }
  if( this.HasIntermediateData == true){
    $("#hasIntermediatePeriod").attr("readOnly", false);
    $("#hasIntermediateStart").attr("readOnly", false);
    $("#hasIntermediateEnd").attr("readOnly", false);
  }
 if(this.HasAnnualData==true){
    $("#hasAnnualPeriod").attr("readOnly", false);
        $("#hasAnnualStart").attr("readOnly", false);
        $("#hasAnnualEnd").attr("readOnly", false);
  }
  if(this.RenewalPeriodData == true){
    $("#renewalPeriod").attr("readOnly", false);
    $("#renewalStart").attr("readOnly", false);
    $("#renewalEnd").attr("readOnly", false);
  }

}
//#endregion

//#region  Link Vessel
loadVessel(){
  this.shipmasterService.getVesselsforCertificateLink(this.CertificateGroupLinkId)
      .subscribe((response) => {
        if (response.status) {
          this.vessels = response.data;
          this.totalVessels = response.total;
        } else {
          this.vessels = [];
          this.totalVessels = 0;
        }
      },
        (error) => {
          console.log(error);
        })
}

openLinkVesselPopup(){
if(this.CertificateScheduleId>0){
  this.loadVessel();
  $("#linkVesselModal").modal('show');
}
else{
  this.swal.info('Please configure certificate scheduler before linking to vessels.');
  return;
}
  
}

onVesselLinkAdd(){
  const formData = new FormData();
  const numSelected = this.vessels.filter((val) => this.selectionVessels?.includes(val));
this.vcfm.certificateId.setValue(this.csfm.certificateId.value);
this.vcfm.certificateGroupLinkId.setValue(this.csfm.certificateGroupLinkId.value);
this.vcfm.certificateScheduleId.setValue(this.CertificateScheduleId);
  this.VesselCertificateForm.controls.vesselIds.setValue(numSelected.map(x => x.vesselId
  ).join(','));
  formData.append('data', JSON.stringify(this.VesselCertificateForm.value));
  if (numSelected.length > 0) {
    this.shipmasterService.LinkVesselCertificate(formData)
    .subscribe(data => {
      if (data.message == "data added") {
          this.swal.success('Added successfully.');
          this.clear();
          //this.closeModal();
          this.CloseVesselLinkModal();
          this.loadLinkedCertificates(0);
        }
        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.clear();
          //this.closeModal();
          this.CloseVesselLinkModal();
          this.loadLinkedCertificates(0);
        }
        else if (data.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
          this.CloseVesselLinkModal();
        }
        else if (data.message == "not found") {
          this.swal.info('Data exist not exist');
          this.CloseVesselLinkModal();
        }
        else {
      
        }
      });
//       this.shipmasterService.LinkVesselCertificate(numSelected).subscribe(result => {
//         this.selectionVessels=[];
//         this.swal.success('Linked Vessels Successfully');
//         this.CloseVesselLinkModal();
//       })
  }else {
  this.swal.info('Select at least one row')
}
}
CloseVesselLinkModal() {
  this.selectionVessels=[];
   this.vcfm.vesselCertificateId.setValue(0);
   this.loadLinkedVesselData(this.CertificateGroupLinkId,this.linkedVesselFlag);
  $("#linkVesselModal").modal('hide');
 
}


loadLinkedVesselData(certificateGroupLinkId,status: number) {
  this.sfm.pageNumber.setValue(this.linkedVesselPageNumber);
  this.sfm.pageSize.setValue(this.linkedVesselRows);
  this.sfm.certificateGroupLinkId.setValue(certificateGroupLinkId);
  this.shipmasterService.getCertificateLinkedVessels(this.searchForm.value)
    .subscribe(response => {
      if (response.status) {
      this.linkedVesselFlag = status;
      this.linkedVessels = response.data;
      this.LinkedVesselPageTotal = response.total;
      } else {
        this.linkedVessels = [];
        this.LinkedVesselPageTotal = 0;
      }
    });
}
onPageChange(event: any) {
  if (event == undefined) {

  }
  else {


    this.linkedVesselRows = event.rows;
    this.linkedVesselPageNumber = event.page;
    this.loadLinkedVesselData(this.CertificateGroupLinkId,this.linkedVesselFlag);
  }   
}
ArchiveLinkedVessels(vesselCertificateId){
  this.shipmasterService.ArchiveLinkedVessels(vesselCertificateId)
  .subscribe(data => {
    if (data.message == "data added") {
      this.swal.success('Delink successfully.');
      this.loadLinkedVesselData(this.CertificateGroupLinkId,this.linkedVesselFlag);
    }
});
}
UnArchiveLinkedVessels(vesselCertificateId){
  this.shipmasterService.UnArchiveLinkedVessels(vesselCertificateId)
  .subscribe(data => {
    if (data.message == "data added") {
      this.swal.success('Vessel Linked successfully.');
      this.loadLinkedVesselData(this.CertificateGroupLinkId,this.linkedVesselFlag);
    }
});
}
//#endregion

//#region Notification

openNotificationModal(){
  if(this.CertificateGroupLinkId>0){
    this.notificationForm.reset();
    this.selectedApplies=[];
    this.selectApplies=[];
    this.nfm.triggerWhen.setValue('');
    this.nfm.until.setValue('');
    this.MonthlyDrop = false;
    this.WeeklyDrop = false;
    this.ShowDateInput = false;
  $("#openAddNotificationModal").modal('show');
}
else{
  this.swal.info('Please select Certificate.');
}
}
CloseNotificationModal(){
  $("#openAddNotificationModal").modal('hide');
}

loadUserPositions(){
  this.userManagementService.getUserPostions(0)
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

setClass() {
  if (this.selectedApplies.length > 0 ) { return 'validField' }
  else { return 'invalidField' }
}
setClassWhenDays() {
  if (this.selectedWhenDays.length > 0) { return 'validField' }
  else { return 'invalidField' }
}
setClassWhenMonth() {
  if (this.selectedWhenWeeks.length > 0) { return 'validField' }
  else { return 'invalidField' }
}

onAppliesSelect(event: any) {
  let isSelect = event.userPositionId;
  if (isSelect) {
    this.selectedApplies.push(event.userPositionId);
  }
}
onAppliesSelectAll(event: any) {
  if (event)
    this.selectedApplies = event.map((x: { userPositionId: any; }) => x.userPositionId);
}
onAppliesDeSelect(event: any) {
  let rindex = this.selectedApplies.findIndex(userPositionId => userPositionId == event.userPositionId);
  if (rindex != -1) {
    this.selectedApplies.splice(rindex, 1)
  }
}
onAppliesDeSelectAll(event: any) {
  this.selectedApplies.length = 0;
}

onWhenDaysSelect(event: any) {
  let isSelect = event.dayId;
  if (isSelect) {
    this.selectedWhenDays.push(event.dayId);
  }
}
onWhenDaysSelectAll(event: any) {
  if (event)
    this.selectedWhenDays = event.map((x: { dayId: any; }) => x.dayId);
}
onWhenDaysDeSelect(event: any) {
  let rindex = this.selectedWhenDays.findIndex(dayId => dayId == event.dayId);
  if (rindex != -1) {
    this.selectedWhenDays.splice(rindex, 1)
  }
}
onWhenDaysDeSelectAll(event: any) {
  this.selectedWhenDays.length = 0;
}

onWhenWeeksSelect(event: any) {
  let isSelect = event.dayId;
  if (isSelect) {
    this.selectedWhenWeeks.push(event.dayId);
  }
}
onWhenWeeksSelectAll(event: any) {
  if (event)
    this.selectedWhenWeeks = event.map((x: { dayId: any; }) => x.dayId);
}
onWhenWeeksDeSelect(event: any) {
  let rindex = this.selectedWhenWeeks.findIndex(dayId => dayId == event.dayId);
  if (rindex != -1) {
    this.selectedWhenWeeks.splice(rindex, 1)
  }
}
onWhenWeeksDeSelectAll(event: any) {
  this.selectedWhenWeeks.length = 0;
}
onsubmitNotification(){
  if(this.nfm.certificateAlertId.value==null){
    this.nfm.certificateAlertId.setValue(0);
  }
  this.nfm.certificateName.setValue(this.CertificateName);
  
  this.nfm.certificateGroupLinkId.setValue(this.CertificateGroupLinkId);
  let formValues = this.notificationForm.value;
  formValues.appliesTo = this.selectedApplies.join(',');
  formValues.whenDays = this.selectedWhenDays.join(',');
  formValues.whenWeek = this.selectedWhenWeeks.join(',');
  this.loader.start();
  const fmdata = new FormData();
  fmdata.append('data', JSON.stringify(formValues));  
   this.shipmasterService.AddCertificateNotification(fmdata)
   .subscribe(data => {
   // this.componentName = this.fm.jobName.value;
    if (data.message == "data added") {
      // this.ShipMaintenanceId = data.componentId;
      this.swal.success('Added successfully.');
      this.loader.stop();
      //  this.ComponentId = data.componentId;
      this.CloseNotificationModal();
      this.CloseEditNotificationModal();
    }  
    else if (data.message == "updated") {
      this.swal.success('Data has been updated successfully.');
      this.loader.stop();
      //  this.ComponentId = data.componentId;
      this.CloseNotificationModal();
      this.CloseEditNotificationModal();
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
    }
  });
  this.loader.stop();

}

changeWhenDropdown(){
  if(this.nfm.triggerWhen.value=='Weekly'){
    this.WeeklyDrop = true;
    this.MonthlyDrop = false;
    this.nfm.whenDays.setValue('');
    this.selectWhenDays =[];
    this.selectedWhenDays=[];
  }
  if(this.nfm.triggerWhen.value=='Monthly'){
      this.MonthlyDrop = true;
      this.WeeklyDrop = false;
      this.nfm.whenWeek.setValue('');
      this.selectWhenWeeks=[];
      this.selectedWhenWeeks=[];
  }
  if(this.nfm.triggerWhen.value=='Daily'){
    this.MonthlyDrop = false;
    this.WeeklyDrop = false;
    this.nfm.whenDays.setValue('');
    this.nfm.whenWeek.setValue('');
      this.selectWhenWeeks=[];
      this.selectWhenDays =[];
      this.selectedWhenDays=[];
      this.selectedWhenWeeks=[];
}
}

changeUntilDropdown(){
  if(this.nfm.until.value=='After Due Date'){
    this.ShowDateInput = true;
  }else{
    this.ShowDateInput = false;
  }
  
}

loadNotificationData(){
  this.sfm.pageNumber.setValue(this.pageNumber);
  this.sfm.pageSize.setValue(this.rows);
  this.sfm.certificateGroupLinkId.setValue(this.CertificateGroupLinkId);
  this.shipmasterService.loadNotifications(this.searchForm.value)
  .subscribe((response) => {
    if (response.status) {
      this.notifications = response.data;
    } else {
      this.notifications = [];
    }
  },
    (error) => {
      console.log(error);
    })


}
EditNotification(id){
  var position: any;
  var whenDays: any;
  var whenWeek: any;
  //this.getYears();
  $("#openEditNotificationModal").modal('show');
  this.shipmasterService.getNotificationById(id)
        .subscribe((response) => {
          if (response.status) {
            if (response.data.appliesTo != '' && response.data.appliesTo != null)
              position = response.data.appliesTo;
            else
            position = null;
            if (response.data.whenDays != '' && response.data.whenDays != null)
              whenDays = response.data.whenDays;
            else
            whenDays = null;
            if (response.data.whenWeek != '' && response.data.whenWeek != null)
              whenWeek = response.data.whenWeek;
            else
            whenWeek = null;
            this.notificationForm.patchValue(response.data);
            if(response.data.isEmail!= null && response.data.isEmail==true){
              $('#Alert').attr("readonly", true);
              this.nfm.isAlert.setValue(false);
            }
            if(response.data.isAlert!= null && response.data.isAlert==true)
            {
              $('#Email').attr("readonly", true);
              this.nfm.isEmail.setValue(false);
            }
            if(response.data.triggerWhen!= null && response.data.triggerWhen=='Weekly')
              {
                this.WeeklyDrop = true;
              }else{
                this.WeeklyDrop = false;
              }
              if(response.data.triggerWhen!= null && response.data.triggerWhen=='Monthly')
                {
                  this.MonthlyDrop  = true;
                }else{
                  this.MonthlyDrop = false;
                }
                if(response.data.until!= null && response.data.until=='After Due Date')
                  {
                    this.ShowDateInput = true;
                  }else{
                    this.ShowDateInput = false;
                  }
                  //#region Applies Dropdown
           this.selectApplies = [];
            var objPosition = [];
            if (position != '' && position != null) {
            objPosition = position.split(',')
            this.selectedApplies = position.split(',');
            objPosition.forEach((item) => {
              this.selectApplies.push(this.positions.filter(x => x.userPositionId == item));
            })
            const merge1 = this.selectApplies.flat(1);
            this.selectApplies = merge1;
            //console.log(this.selectApplies)
          }
          //#endregion

          //#region  when Days
          this.selectWhenDays = [];
          var objWhenDays = [];
          if (whenDays != '' && whenDays != null) {
            objWhenDays = whenDays.split(',')
          this.selectedWhenDays = whenDays.split(',');
          objWhenDays.forEach((item) => {
            this.selectWhenDays.push(this.days.filter(x => x.dayId == item));
          })
          const merge1 = this.selectWhenDays.flat(1);
          this.selectWhenDays = merge1;
        }
          //#endregion

//#region  when Week
this.selectWhenWeeks = [];
          var objWhenWeeks = [];
          if (whenWeek != '' && whenWeek != null) {
            objWhenWeeks = whenWeek.split(',')
          this.selectedWhenWeeks = whenWeek.split(',');
          objWhenWeeks.forEach((item) => {
           this.selectWhenWeeks.push(this.weeks.filter(x => x.dayId == item));
          })
          const merge1 = this.selectWhenWeeks.flat(1);
          this.selectWhenWeeks = merge1;
        }


//#endregion
            this.pkey = response.data.certificateAlertId;
  
          }
        },
          (error) => {
  
          });
}
CloseEditNotificationModal(){
  this.loadNotificationData();
  $("#openEditNotificationModal").modal('hide');
}

DeleteNotification(id){
  Swal.fire({
    title: 'Are you sure?',
    text: 'Do you want to remove this notification.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Yes',
    cancelButtonText: 'No'
  }).then((result) => {
    if (result.value) {
      this.shipmasterService.RemoveNotification(id)
        .subscribe((response) => {
          if (response.status) {
            this.swal.success('Notification is deleted successfully.');
            this.loadNotificationData();
          }
          else
            this.swal.error('Error in data.');
        });
    }
  });
}
changeCheckbox(value){
  if(value=='Alert'){
    this.nfm.isEmail.setValue(false);
    this.nfm.isAlert.setValue(true);
    // this.IsAlert =true;
    // this.IsEmail =false;
    $('#Email').attr("readonly", true);
  }
  else{
    this.nfm.isAlert.setValue(false);
  }
  if(value=='Email'){
    // this.IsEmail =true;
    // this.IsAlert =false;
    this.nfm.isAlert.setValue(false);
    this.nfm.isEmail.setValue(true);
    $('#Alert').attr("readonly", true);
  }
  else{
    this.nfm.isEmail.setValue(false);
  }
}
//#endregion
filterCountry(event) { 
    let filtered: any[] = []; 
    let query = event.query; 
    for (let i = 0; i < this.LocationPortList.length; i++) { 
        let country = this.LocationPortList[i]; 
        if (country.fullName.toLowerCase() 
            .indexOf(query.toLowerCase()) == 0) { 
            filtered.push(country); 
            //this.selectedLocationPort.push(country.locationId);
        } 
    } 
    this.filteredCountries = filtered; 
  }
  loadPortList() {
    this.shipmasterService.GetPortList(0)
      .subscribe(response => {
        this.LocationPortList = response.data.map(item => ({
          locationId: item.locationId,
          fullName: `${item.locationName} - ${item.countryName}`,
        }));

      });
  }
}
