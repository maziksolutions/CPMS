import { HttpClient } from '@angular/common/http';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { formatDate } from 'date-fns';
import { AuthStatusService } from 'src/app/services/guards/auth-status.service';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { environment } from 'src/environments/environment';
import { DialogService } from 'primeng/dynamicdialog';
import * as moment from 'moment';
import { moduleEnum, pmsOverviewEnum } from '../../Shared/rights-enum';
import { files, RightsModel } from '../../Models/page-rights';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { PurchaseMasterService } from 'src/app/services/purchase-master.service';
import { RequisitionService } from 'src/app/services/requisition.service';
declare let Swal, $: any;
@Component({
  selector: 'app-add-defect-management',
  templateUrl: './add-defect-management.component.html',
  styleUrls: ['./add-defect-management.component.css'],
  providers: [DialogService]
})
export class AddDefectManagementComponent implements OnInit {
  @ViewChild('Commentattachments') fileInputComment: ElementRef;
  @ViewChild('attachments') fileInput: ElementRef;
  targetDate: any; submitIdentifiedDate: any; isMultiSelectDisable: boolean;
  currentDate: any; CommentEditButton: boolean = false; rights: RightsModel;
  listOfFiles: any[] = []; listOfCommentFiles: any[] = []; defectStatus: any;
  defectForm: FormGroup; commentsForm: FormGroup; categories: any;
  defects: any; IsCommentAttachments: boolean = false; users: any; defectNumber: any;
  filterddefects: any; closeDefectForm: FormGroup;
  desiginationRoles: any; DefectNumber: any; defectNumberData: any[]; attachmentdataSource: any[]; attachmentCommentdataSource: any[];
  fileToUpload: File; commentFileToUpload: File; fileUrl; VesselId: any; DefectId: any; VesselSelect: boolean = false;
  targetLoc: string; selected: any[]; selectedCompoCode: string; defect: boolean = false; fileList: File[] = [];
  commentFileList: File[] = []; vessels: any[]; rows: number = 20; rowsRemarks: number = 20;
  defectTT: boolean; dataSourceComments: any[]; dataSourceMyComments: any[];
  UserRoleId: any; selectionattachment: any[]; selectionCommentattachment: any[]; attachmentfrm: FormGroup;
  userId: any; flagAttach: number; flagCommentAttach: number; userData: any[]; myFiles: string[] = [];
  DefectRemarkId: any; atttachmentTotal: any; atttachmentCommentTotal: number = 0; pkey: number = 0; commentMyFiles: string[] = [];
  RemarksDate: any; attachmenttypelist: any; FileName: string = "Choose file";
  DefectRemarksId: any; commentAttachmentfrm: FormGroup; CommentFileName: string = "Choose file";
  CommentUserId: any; attachmentAllCommentsdataSource: any[];
  hash: any; pageNumber: number = 0; pageNumberRemarks: number = 0;
  atttachmentTotalCommentsdata: number = 0;
  flagAttachComments: number; fileListDefectPostpone: files[] = [];
  severities: any; jobPostponeForm: FormGroup;
  DefectStatus: any; dataDefectPostponeApprove: any[];
  RectifiedDate: any; ActionToRectify: any;
  IsDeleted: any; fileListDefectPostponeApproval: files[] = [];
  targetVesselId: any; defectReasons: any;
  patchVesselId: any; fileDefectId: any; secondApproverId: any;
  checkCommentsData: any; userRole: any[];
  UserByRoleId: any;
  OpenStatus: string; shipComponentName: any;
  isPostponeDefect: any;
  reasons: any[];
  sepValid: boolean = false; orderTypeId: any = '0'; requisitionNo: any; isAddReqButton: boolean = false;
  isCritical: any; requisitionList: any[] = []; reqListData: any[] = []; filteredOrderTypes: any[] = [];
  isSignificant: boolean; shipCompId: number = 0; roleId: number = 0; workflow: number; defectData: any; linkReqDialog: boolean = false;
  maxTargetDate: any; addRequisitionModal: boolean = false; projectNameCodeId: string | null = null; projectNameAndcode: any[] = [];
  buttonList: { id: number, name: string }[] = [
    // { id: 1, name: 'Spare Requisition' },
    // { id: 2, name: 'Store Requisition' },
    { id: 1, name: 'Service Requisition' },
  ]
  defectClassification: any;
isIdentifiedDisabled:boolean=false;isTargetDisabled:boolean=false;
  isSEP: string;
  constructor(private fb: FormBuilder, private authStatusService: AuthStatusService, private typeService: TypemasterService,
    private route: ActivatedRoute, private router: Router, private userManagementService: UserManagementService,
    private shipmasterService: ShipmasterService, private swal: SwalToastService, private loader: NgxUiLoaderService,
    private unitservice: UnitmasterService, private purService: PurchaseMasterService,
    private vesselManagementService: VesselManagementService, private reqService: RequisitionService) { }

  ngOnDestroy() {
    $('#defect').removeClass('active');
  }
  ngAfterViewInit() {
    setTimeout(() => {
      $('#defect').addClass('active');
    }, 500)
  }
  ngOnInit(): void {
    this.userId = this.authStatusService.userId();
    this.targetLoc = environment.location;
    this.workflow = environment.workflow;
    this.targetVesselId = environment.vesselId;
    this.DefectId = atob(this.route.snapshot.paramMap.get('id')!);
    this.isSEP = atob(this.route.snapshot.paramMap.get('isSEP')!);
    this.VesselId = atob(this.route.snapshot.paramMap.get('vesselId')!);
    this.currentDate = moment(new Date()).format('YYYY-MM-DDTHH:mm');
    //localStorage.setItem('Def', 'True');
    if (localStorage.getItem('DefPost') == 'True') {
      localStorage.setItem('DefPost', 'True');
    }
    else {
      localStorage.setItem('Def', 'True');
    }
    //localStorage.getItem('Def')

    this.defectForm = this.fb.group({
      defectId: [0],
      vesselId: ['', [Validators.required]],
      defectNumber: [''],
      others: ['', [Validators.required]],
      identifiedDate: ['', [Validators.required]],
      targetDate: ['', [Validators.required]],
      rectifiedDate: [''],
      jobAssignedType: [''],
      defectCategoryId: ['', [Validators.required]],
      defectTypeId: ['', [Validators.required]],
      otherTypes: ['', [Validators.required]],
      userRoleId: ['', [Validators.required]],
      shoreAssistenceRequired: [''],
      orderNumber: [''],
      orderCreatedDate: [''],
      defectDescription: [''],
      actionToRectify: [''],
      actionToPrevent: [''],
      shipComponentId: [''],
      shipComponentName: ['', [Validators.required]],
      site: [''],
      defectClassificationId: ['', [Validators.required]],
      otherSeverities: [''],
      type: [''],
      reasonId: ['', [Validators.required]],
      isCritical: [''],
      isSignificant: [''],
    });
    this.commentsForm = this.fb.group({
      defectRemarkId: [0],
      vesselId: [this.VesselId],
      defectId: [''],
      remarks: [''],
      site: [''],
      remarksDate: [''],
      userRoleId: [''],
      userId: [''],
    });
    this.closeDefectForm = this.fb.group({
      defectId: [],
      defectRemarkId: [],
      remarks: [''],
      rectifiedDate: [''],
      remarksDate: [''],
      site: [''],
    });
    this.attachmentfrm = this.fb.group({
      shipAttachmentId: [0],
      attachmentTypeId: ['', [Validators.required]],
      tableName: ['tblDefect'],
      tablePkeyId: [this.DefectId],
      pageName: ['Defect Management'],
      attachment: [''],
      description: ['', [Validators.required]],
      vesselId: [this.VesselId]
    });
    this.commentAttachmentfrm = this.fb.group({
      shipAttachmentId: [0],
      attachmentTypeId: ['', [Validators.required]],
      tableName: ['tblDefectRemarks'],
      tablePkeyId: [''],
      pageName: ['Defect Remarks'],
      attachment: [''],
      description: ['', [Validators.required]],
      vesselId: [this.VesselId]
    })
    this.jobPostponeForm = this.fb.group({
      JobPostponeId: [''],
      JobForecastId: [''],
      PostponeRequest: [''],
      RequestDate: [''],
      VesselId: [''],
      ShipMaintenanceId: [''],
      ShipComponentJobLinkId: [''],
      Frequency: [''],
      CurrentDuedate: [''],
      PostponeTill: [''],
      PostponeFrequency: [''],
      PostponeDate: [''],
      PostponeReason: [''],
      PostponeRemarks: [''],
      RiskAssessment: [''],
    });
    this.loadRights();
    this.loadCategory();
    this.loadDefectType();
    this.loadDefectSeverity();
    this.loadVessels();
    this.loadDesiginationRoles('Shore');
    this.loadUsers();
    this.loadUser();
    this.loadReasonMasterofDefect();
    this.loadSepValidation();
    this.loadReason();
    this.loadUserRoleMap()

    if (this.targetLoc == 'Vessel') {
      this.defectForm.controls.vesselId.setValue(this.targetVesselId);
    }
    if (parseInt(this.DefectId) > 0) {
      // this.cancelEditComponent();
      this.defectForm.controls.others.disable();
      this.defectForm.controls.otherTypes.disable();
      this.defectForm.controls.otherSeverities.disable();
      this.UpdateDefectData(this.DefectId);
      this.loadRequisitions(this.DefectId);
    }
    else {
      this.defectForm.controls.others.disable();
      this.defectForm.controls.otherTypes.disable();
      this.defectForm.controls.otherSeverities.disable();
      this.editComponent();
    }
  }
  get dfm() { return this.defectForm.controls };
  get cfm() { return this.commentsForm.controls };
  get clfm() { return this.closeDefectForm.controls };

  get afm() { return this.attachmentfrm.controls };
  get cafm() { return this.commentAttachmentfrm.controls };

  cancelEditComponent() {
    this.CommentEditButton = false;
    this.isMultiSelectDisable = true;
    $("input").attr("disabled", true);
    $(".disable-class").attr("disabled", false);

    $("#btnSubmit").attr("disabled", false);
    $("#compAttach").attr("disabled", false);
    // $("select").attr("disabled", true);
    $('#compLoadAttach').prop('disabled', false);
    $("textarea").attr("disabled", true);
    $("#btnSubmit").attr("disabled", false);
    $("#btnEdit").attr("disabled", false);
    $("#btnBack").attr("disabled", false);
    // $("#headerVessel").prop("disabled", false);
    // $("#headerFleet").prop("disabled", false);
    // $("#remarks").prop("disabled", false);
    $("#rectifiedDate").prop("disabled", false);

    $("#btnEdit").show();
    $("#btnSubmit").hide();
    $("#btnBack").attr("disabled", false);
    $("#AttachmentType").prop("disabled", false);
    $("#description").attr("disabled", false);
    $("#simpleAttach").prop("disabled", false);
    $("#simpleAttachType").prop("disabled", false);
    $("#fileSelectSimple").attr("disabled", false);
    $("#descriptionSimple").attr("disabled", false);
    $("#remarks").attr("disabled", false);
    $("#remarks12").attr("disabled", false);
    $("#remarks123").attr("disabled", false);
    $("#attachToggle").attr("disabled", false);
    $("#btnSend").attr("disabled", false);
    $("#remarks").attr("disabled", false);

    if (this.targetLoc == "Vessel")
      $("#significant").attr("disabled", true);

    this.CheckCategory();
    this.CheckDefectType();
    //this.CheckDefectSeverity();
  }

  editComponent() {
    this.CommentEditButton = true;
    this.isMultiSelectDisable = false;
    $("input").attr("disabled", false);
    $(".disable-class").attr("disabled", false);
    $("select").attr("disabled", false);
    $("textarea").attr("disabled", false);
    $("#btnSubmit").attr("dirty", false);
    $("#btnEdit").attr("disabled", false);

    $("#btnSubmit").show();
    $("#btnEdit").hide();
    // this.CheckStatus();
    $("#btnBack").attr("disabled", false);
    $("#btnSend").attr("disabled", false);
    $("#remarks").attr("disabled", false);

if(this.isIdentifiedDisabled==true){
 $("#identified").attr("disabled", true);
}
if(this.isTargetDisabled==true){
$("#target").attr("disabled", true);
}
    if (this.DefectId > 0) {
      $("#vesselIdd").attr("disabled", true);
    }
    // if (this.JobEditForm.controls.asRequired.value == true) {
    //   this.JobEditForm.controls.frequencyType.disable();
    //   this.JobEditForm.controls.frequencyType.reset();
    //   this.JobEditForm.controls.frequency.disable();
    //   this.JobEditForm.controls.frequency.reset();
    //   this.JobEditForm.controls.alternateFrequencyType.disable();
    //   this.JobEditForm.controls.alternateFrequencyType.reset();
    //   this.JobEditForm.controls.alternateFrequency.disable();
    //   this.JobEditForm.controls.alternateFrequency.reset();
    // }
    //  this.CheckDefectSeverity();
    //    this.CheckDefectType();
    //   this.CheckCategory();

    if (this.targetLoc == "Vessel")
      $("#significant").attr("disabled", true);
  }

  fillTargetDate() { 
    if (this.dfm.identifiedDate.value != null && this.dfm.identifiedDate.value != undefined) {
      this.targetDate = new Date(this.dfm.identifiedDate.value);
      this.defectClassification = this.severities.filter(x => x.defectClassificationId == this.dfm.defectClassificationId.value);

      if (this.defectClassification[0]?.defectClassification.includes('Drydock')) {
        const identifiedDate = new Date(this.dfm.identifiedDate.value);
        this.maxTargetDate = new Date(identifiedDate); // create a copy
        this.maxTargetDate.setDate(this.maxTargetDate.getDate() + 1826);
        this.targetDate.setDate(new Date(this.targetDate.getDate() + 365));
        this.dfm.targetDate.setValue(moment(new Date(this.targetDate)).format("YYYY-MM-DD"));
      }

      else if (this.defectClassification[0]?.defectClassification.includes('Guarantee Claim')) {
        const identifiedDate = new Date(this.dfm.identifiedDate.value);
        this.maxTargetDate = new Date(identifiedDate); // create a copy
        this.maxTargetDate.setDate(this.maxTargetDate.getDate() + 180);
        this.targetDate.setDate(new Date(this.targetDate.getDate() + 180));
        this.dfm.targetDate.setValue(moment(new Date(this.targetDate)).format("YYYY-MM-DD"));
      }

      else if (this.isCritical == true || this.isSignificant == true) {
        if (this.dfm.targetDate.value != null && this.dfm.targetDate.value != undefined && new Date(this.targetDate.setDate(new Date(this.targetDate.getDate() + 30))) > new Date(this.dfm.targetDate.value)) {
          this.maxTargetDate = this.targetDate;
        }
        else {
          this.maxTargetDate = this.targetDate;
          this.dfm.targetDate.setValue(moment(new Date(this.targetDate)).format("YYYY-MM-DD"));
        }
      }
      else {
        this.targetDate.setDate(new Date(this.targetDate.getDate() + 90));
        this.maxTargetDate = this.targetDate;
        this.dfm.targetDate.setValue(moment(new Date(this.targetDate)).format("YYYY-MM-DD"));
      }
    }
  }
  loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, pmsOverviewEnum.maintenanceForecast).subscribe((response) => {
      if (response.status) {
        this.rights = response.data;
      } else {
        this.rights = new RightsModel();
        this.rights.addRight = this.rights.postponeApproval = this.rights.postponeRequest = this.rights.ammendRight = this.rights.deleteRight = this.rights.importRight = this.rights.hideDefect = this.rights.showHiddenDefect = this.rights.viewRight = this.rights.editDefectComment = false;
      }
      if (!this.rights.viewRight) {
        alert('you have no view right')
        this.router.navigate(['welcome']);
      }
    }, (error) => {
      console.log(error);
    })
  }
  loadUserRole(userRoleId, id) {
    this.userManagementService.getUserByRoleId(userRoleId)
      .subscribe((response) => {
        if (response.status) {
          this.userRole = response.data;
          this.UserByRoleId = response.data.userId;
          if (this.UserByRoleId > 0) {
            // this.OpenStatus = 'Open';
            this.UpdateStatus(id);
          }
          else {
            this.OpenStatus = '';
          }
        } else {
          this.userRole = [];
        }
      },
        (error) => {
          console.log(error);
        })
    //this.userId
  }
  // getUserRole
  UpdateDefectData(id) {
    this.shipmasterService.GetDefectDataId(id)
      .subscribe((response) => {
        if (response.status) {
          this.defectData = response.data;
          this.shipCompId = response.data.shipComponentId;
          this.defectForm.patchValue(response.data);
          if(response.data.defectId>0 && response.data.identifiedDate!=null){
            $("#identified").attr("disabled", true);
            this.isIdentifiedDisabled=true;
          }
          if(response.data.defectId>0 && response.data.targetDate!=null){
            $("#target").attr("disabled", true);
            this.isTargetDisabled=true;
          }
          this.isPostponeDefect = response.data.isPostpone;
          this.defectNumber = response.data.defectNumber;
          this.defectStatus = response.data.defectStatus;
          if (response.data.jobAssignedType == 'Vessel' || this.targetLoc == 'Vessel') {
            this.VesselSelect == true;
          } else {
            this.VesselSelect == false;
          }
          this.checkValue();
          if (response.data.shipComponentId != null) {
            this.shipComponentName = response.data.shipComponentMaster.shipComponentName;
          }
          this.cancelEditComponent();
          if (response.data.identifiedDate != null) {
            this.dfm.identifiedDate.setValue(response.data.identifiedDate.split('T')[0], 'dd-MM-yyyy');
          }
          if (response.data.actionToRectify != '' || response.data.actionToRectify != null) {
            this.ActionToRectify = response.data.actionToRectify;
          }
          if (response.data.targetDate != null && response.data.targetDate != 'null') {
            this.dfm.targetDate.setValue(response.data.targetDate.split('T')[0], 'dd-MM-yyyy');
            this.targetDate = response.data.targetDate.split('T')[0], 'dd-MM-yyyy';
          }

          if (response.data.rectifiedDate != null) {
            this.dfm.rectifiedDate.setValue(response.data.rectifiedDate.split('T')[0], 'dd-MM-yyyy');
            this.RectifiedDate = response.data.rectifiedDate.split('T')[0], 'dd-MM-yyyy';
          }
          if (response.data.shipComponentId != null) {
            this.dfm.shipComponentName.setValue(response.data.shipComponentMaster?.shipComponentName);
          }
          else {
            this.dfm.shipComponentName.setValue('Others');
          }

          if (response.data.isCritical == true) {
            this.isCritical = true;
          }
          else {
            this.isCritical = false;
          }
          this.dfm.defectCategoryId.setValue(response.data.defectCategoryId);
          this.IsDeleted = response.data.isDeleted;
          this.DefectStatus = response.data.defectStatus;
          this.UserRoleId = response.data.userRoleId;
          this.patchVesselId = response.data.vesselId;
          //   if(response.data.defectStatus=='New'){
          //   this.loadUserRole(this.UserRoleId,id);
          // }
          this.CheckCategory();
          this.CheckDefectType();
          //this.CheckDefectSeverity();
          this.loadComments();
          // this.dfm.JobAssignedTo.setValue(response.data.JobAssignedTo)

        }
      },
        (error) => {

        });
  }
  UpdateStatus(id) {
    this.shipmasterService.DefectStatusOpen(id)
      .subscribe((response) => {
        this.DefectStatus = response.data;
      });
  }
  loadCategory() {
    this.typeService.GetcategoryList(0)
      .subscribe((response) => {
        if (response.status) {
          this.categories = response.data.filter(x => x.categoryType == 'Defect');
        } else {
          this.categories = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }


  loadDefectSeverity() {
    this.unitservice.getDefectSeverities(0)
      .subscribe((response) => {
        if (response.status) {
          this.severities = response.data;
        } else {
          this.severities = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  loadReason() {
    this.typeService.getReasonMasters(0)
      .subscribe((response) => {
        if (response.status) {
          this.reasons = response.data.filter(x => x.reasonType == 'Defect');
        } else {
          this.reasons = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  loadVessels() {
    this.vesselManagementService.getVessels(0)
      .subscribe((response) => {
        if (response.status) {
          if (this.targetLoc == 'Vessel') this.vessels = response.data.filter(x => x.vesselId == this.targetVesselId);
          else this.vessels = response.data;
        } else {
          this.vessels = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  checkValue() {
    if (this.dfm.jobAssignedType.value == 'Office') {
      this.loadDesiginationRoles('Shore');
    }
    else
      this.loadDesiginationRoles('Vessel');
  }
  loadDesiginationRoles(type) {
    if (this.VesselSelect == false) {
      this.userManagementService.getDesignationRoleBySite(0, type)
        .subscribe((response) => {
          if (response.status) {
            this.desiginationRoles = response.data;
          } else {
            this.desiginationRoles = [];
          }
        },
          (error) => {
            console.log(error);
          })
    }

    if (this.VesselSelect == true || this.targetLoc == 'Vessel') {
      this.userManagementService.getDesignationRoleBySite(0, type)
        .subscribe((response) => {
          if (response.status) {
            this.desiginationRoles = response.data;
          } else {
            this.desiginationRoles = [];
          }
        },
          (error) => {
            console.log(error);
          })
    }
  }

  getDefectNumber(defectId) {
    this.defectTT = true;
    this.shipmasterService.getDefectNumber(defectId, 0)
      .subscribe((response) => {
        this.defectNumberData = response;
        this.dfm.defectNumber.setValue(response[0].defectNumber);
        this.UserRoleId = response[0].userRoleId;
        this.DefectStatus = response[0].defectStatus;
        this.IsDeleted = response[0].isDeleted;
      },
        (error) => {
          console.log(error);
        })
  }

  onSubmit() {

    if (this.defectForm.invalid) {
      this.swal.error("Please enter all mandatory fields.")
      return;
    }

    if (this.dfm.identifiedDate.value > new Date()) {
      this.swal.error("Please enter valid identification date. It cannot be in future")
      return;
    }

    this.submitIdentifiedDate = new Date(this.dfm.identifiedDate.value)
    this.submitIdentifiedDate.setDate(new Date(this.submitIdentifiedDate.getDate() + 90))
    this.submitIdentifiedDate = moment(new Date(this.submitIdentifiedDate)).format("YYYY-MM-DD");

    //alert(this.dfm.identifiedDate.value.setDate(new Date(this.dfm.identifiedDate.value.getDate()+90)))
    // if (this.dfm.targetDate.value > this.submitIdentifiedDate && this.isPostponeDefect == null) {
    //   this.swal.error('Target date cannot be greater than 90 days from defect identification date.')
    //   return;
    // }
    // alert(this.dfm.targetDate.value)
    // alert(this.dfm.identifiedDate.value)
    if (this.dfm.targetDate.value < this.dfm.identifiedDate.value) {
      this.swal.error('Target date cannot be greater than Identified Date.')
      return;
    }
    if (this.targetLoc == 'Vessel') {
      this.defectForm.controls.site.setValue('Vessel');
    }
    else {
      this.defectForm.controls.site.setValue('Office');
    }
    // if(this.targetLoc=='Office'){
    //   this.defectForm.controls.jobAssignedType.setValue(false);
    // }
    const formData = new FormData();
    if (this.DefectId > 0) {
      this.defectForm.controls.defectId.setValue(this.DefectId);
      this.defectForm.controls.vesselId.setValue(this.patchVesselId);
    }
    this.defectForm.controls.type.setValue('Defect');

    this.defectForm.controls.isCritical.setValue(this.isCritical);

    formData.append('data', JSON.stringify(this.defectForm.value));
    this.loader.start();
    this.shipmasterService.AddDefectData(formData)
      .subscribe(data => {
        if (data.message == "data added") {
          this.swal.success('Added successfully.');
          this.loader.stop();
          this.VesselId = this.defectForm.controls.vesselId.value;
          this.DefectId = data.defectId;
          this.cancelEditComponent();
          this.getDefectNumber(data.defectId);
          this.loadComments();
          this.UpdateDefectData(this.DefectId);
        }

        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.loader.stop();
          this.DefectId = data.defectId;
          this.cancelEditComponent();
          this.loadComments();
          this.CloseDefectModal();
          this.UpdateDefectData(this.DefectId);
        }
        else if (data.message == "duplicateCode") {
          this.swal.info('Component Code already exist. Please enter a unique Code for this vessel.');
          this.loader.stop();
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


  // searchComponents($event: any) {
  //   if (this.dfm.vesselId.value == '') {
  //     this.swal.error('Please select vessel');
  //     return;
  //   }

  //   this.shipmasterService.loadComponentautodata($event.query, this.dfm.vesselId.value).subscribe(
  //     (response) => {
  //       this.selected = response;
  //     }
  //   );
  // }

  // getEngPosts(event) {
  //   this.dfm.shipComponentId.setValue(event.shipComponentId);
  //   this.defectForm.controls.shipComponentId.setValue(event.shipComponentId);
  //   // this.defectForm.controls.shipComponentName.setValue(ShipComponetName.shiComponentCode+'-'+ShipComponetName.shipComponentName);
  //   this.selectedCompoCode = event.shipComponentCode + '-' + event.shipComponentName;
  //   this.isCritical = event.isCritical;  
  //   if (event.isCritical) {
  //     this.fillTargetDate();
  //   }

  // }

  searchComponents($event: any) {
    if (this.dfm.vesselId.value == '') {
      this.swal.error('Please select vessel');
      return;
    }

    this.shipmasterService.loadComponentautodata($event.query, this.dfm.vesselId.value).subscribe(
      (response) => {
        // Remove existing 'NA' if somehow already present
        response = response.filter(item => item.shipComponentDetails !== 'Others');

        // Add 'NA' at the top
        response.unshift({
          shipComponentId: null,
          shipComponentCode: 'Others',
          shipComponentName: 'Others',
          shipComponentDetails: 'Others',
          isCritical: false
        });

        this.selected = response;
      }
    );
  }


  getEngPosts(event) {
    if (event.shipComponentDetails === 'Others') {
      this.dfm.shipComponentId.setValue(null);
      this.defectForm.controls.shipComponentId.setValue(null);
      this.selectedCompoCode = 'Others';
      this.isCritical = false;
      return;
    }

    this.dfm.shipComponentId.setValue(event.shipComponentId);
    this.defectForm.controls.shipComponentId.setValue(event.shipComponentId);
    this.selectedCompoCode = event.shipComponentCode + '-' + event.shipComponentName;
    this.isCritical = event.isCritical;

    if (event.isCritical) {
      this.fillTargetDate();
    }
  }








  onSignificantChange(event: any): void {
    if (event.target.checked) {
      this.isSignificant = true;
      this.fillTargetDate()
    }
    else {
      this.isSignificant = false;
    }
  }

  onSubmitCloseDefect() {
    // const formData = new FormData();
    //  this.loader.start();
    this.clfm.defectId.setValue(this.DefectId);
    this.clfm.defectRemarkId.setValue(this.DefectRemarkId);
    this.clfm.rectifiedDate.setValue($('#rectifiedDate').val());
    if (this.clfm.rectifiedDate.value < this.dfm.identifiedDate.value) {
      this.swal.error('Please select Rectified date greater than Identified date');
      return;
    }

    if (this.targetLoc == 'Office') {
      this.clfm.site.setValue('Office');
    }
    else {
      this.clfm.site.setValue('Vessel');
    }
    this.loader.start();
    // formData.append('data', JSON.stringify(this.closeDefectForm.value));
    this.shipmasterService.AddCloseDefectSubmit(this.closeDefectForm.value)
      .subscribe(data => {
        if (data.message == "data added") {
          this.swal.success('submited successfully.');
          this.loader.stop();
          this.cfm.remarks.setValue('');
          this.UpdateDefectData(this.DefectId);
          this.CloseDefectModal();
          this.loadComments();
        }
      });
    this.loader.stop();
  }
  AcknowledgeAll() {
    this.shipmasterService.AcknowledgeAll(this.DefectId)
      .subscribe(data => {
        if (data.message == "data added") {
          this.swal.success('Acknowledge All successfully.');
          this.loadComments();
        }
        else if (data.message == "not found") {
          this.swal.info('Acknowledge All not found.');
          this.loadComments();
        }
      });

  }
  //#region  Comments
  onSubmitComments() {
    if (this.cfm.remarks.value == '') {
      this.swal.info('Please enter comment');
      return;
    }
    this.cfm.defectId.setValue(this.DefectId);
    const formData = new FormData();
    if (this.targetLoc == 'Office') {
      this.cfm.site.setValue('Office');
    }
    else {
      this.cfm.site.setValue('Vessel');
    }
    // alert(this.cfm.remarksDate.value)
    // return
    if (this.cfm.remarksDate.value > this.currentDate) {
      this.swal.info('Please enter remarks date less than  current date-time.');
      return;
    }
    this.cfm.vesselId.setValue(this.dfm.vesselId.value)
    this.cfm.userRoleId.setValue(this.UserRoleId);
    if (this.DefectRemarkId > 0) {
      this.commentsForm.controls.defectRemarkId.setValue(this.DefectRemarkId);
      //this.commentsForm.controls.remarksDate.setValue(this.RemarksDate);
    }
    formData.append('data', JSON.stringify(this.commentsForm.value));
    this.shipmasterService.AddDefectComments(formData)
      .subscribe(data => {
        if (data.message == "data added") {
          this.swal.success('Comment submited successfully.');
          this.cfm.remarks.setValue('');
          this.loadComments();
        }
        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.DefectRemarkId = 0;
          this.commentsForm.controls.defectRemarkId.setValue(0);
          this.cfm.remarks.setValue('');
          this.loadComments();
          $("#openEditCommentModal").modal('hide');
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

  }
  loadattachments() {
    if (this.IsCommentAttachments == false) {
      this.loadattachment(0);
    }
    else {
      this.loadAllCommentsattachment(0);
    }
  }
  CommentTabClick() {
    $('html,body').animate({
      scrollTop: $("#scroll").offset().top
    },
      'slow');
    $("#scroll").animate({ scrollTop: $('#scroll').prop("scrollHeight") }, 1000);


    this.fillattachmenttype();
    this.loadattachment(0);
    // this.loadAllCommentsattachment(0);
  }

  loadComments() {
    // if (localStorage.getItem('searchVessel')) {
    //   this.VesselId = localStorage.getItem('searchVessel');
    // }
    if (this.patchVesselId > 0) {
      this.dfm.vesselId.setValue(this.patchVesselId)
    }
    else {
      this.dfm.vesselId.setValue(this.dfm.vesselId.value)
    }
    this.shipmasterService.GetDefectComments(this.dfm.vesselId.value, this.DefectId)
      .subscribe(response => {
        if (response.status) {
          this.dataSourceComments = response.data;
          this.checkCommentsData = 'Data';
        }
        else {
          this.dataSourceComments = [];
          this.checkCommentsData = 'null';
        }
      });
  }
  OpenCloseDefectModal() {
    if (this.ActionToRectify == '' || this.ActionToRectify == null) {
      this.swal.info('Please fill the Action Taken to Rectify Defect input');
      return;
    }
    if (this.DefectId > 0 && this.checkCommentsData == 'null') {
      this.swal.info('Please enter the comment before close defect.');
      return;
    }

    if (this.isPostponeDefect == 4 || this.isPostponeDefect == 1) {

      var message = ""
      var title = "";

      message = "Postponement is canceled successfully.";
      title = "The process for postponing this defect is currently ongoing."

      Swal.fire({
        title: 'Do you want the postponement to be canceled?',
        text: title,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes',
        cancelButtonText: 'No'
      }).then((result) => {
        if (result.value) {
          this.shipmasterService.CancelDefectPostpone(this.DefectId).subscribe(result => {
            this.swal.success(message);
            // this.loadData(this.flag);
            $("#CloseDefectModal").modal('show');
            this.UpdateDefectData(this.DefectId);
            this.clfm.rectifiedDate.setValue(this.dfm.rectifiedDate.value.split('T')[0]);
            $('#remarks123').val('');
          })
        }
        else {
          this.swal.info('You cannot close this defect. A postpone request is currently in-progress. Please approve or reject it first.');
        }
      })
    } else {
      $("#CloseDefectModal").modal('show');
      this.clfm.rectifiedDate.setValue(this.dfm.rectifiedDate.value.split('T')[0]);
      $('#remarks123').val('');
    }

  }



  editComment(defectRemarkId, remarks, remarksDate) {
    if (this.DefectStatus == 'Closed') {
      $("#openEditCommentModal").modal('hide');
    } else {

      $("#openEditCommentModal").modal('show');

      this.cfm.remarks.setValue(remarks);
      // this.cfm.remarksDate.setValue(remarksDate);
      // this.cfm.remarksDate.setValue(this.cfm.remarksDate.value.split('T')[0]);


      const date = new Date(remarksDate);

      const yyyy = date.getFullYear();
      const mm = ('0' + (date.getMonth() + 1)).slice(-2);
      const dd = ('0' + date.getDate()).slice(-2);
      const hh = ('0' + date.getHours()).slice(-2);
      const min = ('0' + date.getMinutes()).slice(-2);

      const datetimeLocalFormat = `${yyyy}-${mm}-${dd}T${hh}:${min}`;

      this.cfm.remarksDate.setValue(datetimeLocalFormat);

      $('#remarks').val('');
      this.RemarksDate = formatDate(remarksDate, 'MM-dd-yyyy');
      this.DefectRemarkId = defectRemarkId;
    }
  }

  CloseComment() {
    $("#openEditCommentModal").modal('hide');
    this.cfm.remarks.setValue('');
  }
  CloseDefectModal() {
    $("#CloseDefectModal").modal('hide');
    this.cfm.remarks.setValue('');
  }
  //#endregion


  //#region  Attachment

  loadattachment(status: number) {
    this.selectionattachment = [];
    this.shipmasterService.getmattachment(status, 'Defect Management', this.DefectId)
      .subscribe(response => {
        this.flagAttach = status;
        this.attachmentdataSource = response.data;
        this.atttachmentTotal = response.total;
      });
    this.loadUser();
  }
  onPageChange(event: any) {
    if (event == undefined) {

    }
    else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loadattachment(this.flagAttach);
    }
  }
  loadUser() {
    this.userManagementService.getLineManagers(0)
      .subscribe(response => {
        // console.log(response.data)
        this.userData = response.data;
      });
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
            this.selectionattachment = [];
            this.swal.success(message);
            this.loadattachment(this.flagAttach);
          })
        }
      })
    } else {
      this.swal.info('Select at least one row');
    }
  }
  UnArchiveDataachment() {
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
            this.selectionattachment = [];
            this.swal.success(message);
            this.loadattachment(this.flagAttach);
          })

        }
      })

    } else {
      this.swal.info('Select at least one row')
    }
  }

  submitattachmentfrm(form: any) {
    if (this.myFiles.length === 0) {
      this.swal.error('Firstly please add attachment ');
      return;
    }
    let formValues = form.value;
    formValues.defectId = this.DefectId;
    formValues.tablePkeyId = this.DefectId;
    formValues.vesselId = this.defectForm.controls.vesselId.value;

    const fmdata = new FormData();
    fmdata.append('data', JSON.stringify(formValues));
    if (this.fileToUpload != null) {
      this.myFiles.forEach((f) => fmdata.append('attachment', f));
      //fmdata.append('attachment', this.myFiles);
    }
    this.shipmasterService.addattachment(fmdata)
      .subscribe(res => {
        if (res.message == "data added") {
          this.swal.success('Added successfully.');
          this.clearattachmentfrm();
          this.fileInput.nativeElement.value = null;
          this.loadattachment(0);
          this.myFiles.length === 0;
        }
        else if (res.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.clearattachmentfrm();
          this.fileInput.nativeElement.value = null;
          this.loadattachment(0);
          this.myFiles.length === 0;
        }
        else if (res.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
        }
        else if (res.message == "not found") {
          this.swal.info('Data exist not exist');
        }
        else {

        }
      });
  }
  clearattachmentfrm() {
    this.myFiles = [];
    this.myFiles.length === 0;
    this.fileList = [];
    this.fileList.length === 0;
    this.listOfFiles = [];
    this.listOfFiles.length === 0;
    this.attachmentfrm.controls.attachmentTypeId.setValue('');
    this.attachmentfrm.controls.description.setValue('');
    (document.getElementById('collapse3') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse3') as HTMLElement).classList.remove("show");
  }
  fillattachmenttype() {
    this.typeService.getAttachmentTypes(0)
      .subscribe(response => {
        if (response.status) {
          this.attachmenttypelist = response.data;
        } else {
          this.attachmenttypelist = [];
        }
      },
        (error) => {
          console.log(error);
        })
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
          this.listOfFiles.push(selectedFile);
          this.fileList.push(selectedFile);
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

  showAttachment(filePath) {
    if (filePath.indexOf(".") !== -1) {
      window.open(environment.url + filePath);
    }
    else {
      this.swal.info('No attachment found');
    }
    $('.tooltip').remove();
  }

  Updatesttachment(id) {
    if (this.DefectStatus != 'Closed') {
      (document.getElementById('collapse3') as HTMLElement).classList.remove("collapse");
      (document.getElementById('collapse3') as HTMLElement).classList.add("show");
      this.shipmasterService.GetattachmentById(id)
        .subscribe((response) => {
          if (response.status) {
            this.attachmentfrm.patchValue(response.data);
            this.fileUrl = response.data.filePath;
            this.pkey = response.data.shipAttachmentId;
            // this.FileName = response.data.filename;
          }
        },
          (error) => {

          });
    }
    else {
      return;
    }
  }

  //#endregion


  loadDefectType() {
    this.unitservice.getDefectTypes(0)
      .subscribe((response) => {
        if (response.status) {
          this.defects = response.data;
        } else {
          this.defects = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  CheckCategory() {
    var categoryId = this.defectForm.controls.defectCategoryId.value;
    this.filterddefects = this.defects?.filter(x => x.categoryId == categoryId);
    // this.defects.filter(x => x.categoryId == categoryId)
    // console.log(this.defects)
    if (categoryId > 0 && this.categories != null) {
      if (this.categories.filter(x => x.categoryId == categoryId)[0].otherRequired == true)
        this.defectForm.controls.others.enable();
      else {
        this.defectForm.controls.others.setValue('');
        this.defectForm.controls.others.disable();
      }
    }
  }

  CheckDefectType() {
    var defectTypeId = this.defectForm.controls.defectTypeId.value;
    if (defectTypeId > 0 && this.defects != null) {
      if (this.defects.filter(x => x.defectTypeId == defectTypeId)[0].otherRequired == true)
        this.defectForm.controls.otherTypes.enable();
      else {
        this.defectForm.controls.otherTypes.setValue('');
        this.defectForm.controls.otherTypes.disable();
      }
    }
  }


  // CheckDefectSeverity() {
  //   var defectClassificationId = this.defectForm.controls.defectClassificationId.value;
  //   if(defectClassificationId>0  && this.severities!=null)
  //     {
  //   if (this.severities.filter(x => x.defectClassificationId == defectClassificationId)[0].otherRequired == true)
  //     this.defectForm.controls.otherSeverities.enable();
  //   else {
  //     this.defectForm.controls.otherSeverities.setValue('');
  //     this.defectForm.controls.otherSeverities.disable();
  //   }
  // }
  // }


  CompareDates() {
    var identifiedDate = this.defectForm.controls.identifiedDate.value
    var targetDate = this.defectForm.controls.targetDate.value
    var rectifiedDate = this.defectForm.controls.rectifiedDate.value
    if (rectifiedDate != null && rectifiedDate != undefined) {
      if (new Date(identifiedDate).getTime() > new Date(targetDate).getTime()) {
        this.swal.error("Target date cannot be less than identified date. Please check.")
        return false;
      }
      else if (new Date(identifiedDate).getTime() > new Date(rectifiedDate).getTime()) {
        this.swal.error("Rectified date cannot be less than identified date. Please check.");
        return false;
      }
      else {
        return true;
      }
    }
    else if (new Date(identifiedDate).getTime() > new Date(targetDate).getTime()) {
      this.swal.error("Target date cannot be less than identified date. Please check.")
      return false;
    }
    else {
      return true;
    }
  }

  //#region Comments Attachment

  openAttachmentPopup(defectRemarkId, vesselId, userId) {
    if (this.DefectStatus == 'Closed') {
      $("#openAttachmentModal").modal('hide');
    } else {
      // if(this.userId==userId){
      this.CommentUserId = userId;
      $("#openAttachmentModal").modal('show');
      this.DefectRemarksId = defectRemarkId;
      this.VesselId = vesselId;
      (document.getElementById('collapse4') as HTMLElement).classList.add("collapse");
      (document.getElementById('collapse4') as HTMLElement).classList.remove("show");
      this.loadCommentAttachment(0);
    }
  }
  // else{
  //   this.swal.info('This is not your comment.')
  // }
  // }

  CloseAttachment() {
    $("#openAttachmentModal").modal('hide');
    this.selectionCommentattachment = [];
  }

  loadCommentAttachment(status: number) {
    this.selectionCommentattachment = [];
    this.shipmasterService.getmattachment(status, 'Defect Remarks', this.DefectRemarksId)
      .subscribe(response => {
        this.flagCommentAttach = status;
        this.attachmentCommentdataSource = response.data;
        this.atttachmentCommentTotal = response.total;
      });
    this.loadUser();
  }

  DeleteCommentAttachment() {
    if (this.userId == this.CommentUserId) {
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
      const numSelected = this.attachmentCommentdataSource.filter((val) => this.selectionCommentattachment?.includes(val));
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
              this.selectionCommentattachment = [];
              this.swal.success(message);
              this.loadCommentAttachment(this.flagAttach);
            })
          }
        })
      } else {
        this.swal.info('Select at least one row');
      }
    }
    else {
      this.swal.info('This is not your Comment.');
    }
  }
  UnArchiveCommentDataachment() {
    if (this.userId == this.CommentUserId) {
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

      const numSelected = this.attachmentCommentdataSource.filter((val) => this.selectionCommentattachment?.includes(val));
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
              this.selectionCommentattachment = [];
              this.swal.success(message);
              this.loadCommentAttachment(this.flagAttach);
            })

          }
        })

      } else {
        this.swal.info('Select at least one row')
      }
    }
    else {
      this.swal.info('This is not your Comment.');
    }
  }

  submitCommentAttachmentfrm(form: any) {
    if (this.commentMyFiles.length === 0) {
      this.swal.error('Firstly please add attachment ');
      return;
    }
    this.cafm.tablePkeyId.setValue(this.DefectRemarksId);
    let formValues = form.value;
    formValues.defectRemarkId = this.DefectRemarkId;
    const fmdata = new FormData();
    fmdata.append('data', JSON.stringify(formValues));
    if (this.commentFileToUpload != null) {
      this.commentMyFiles.forEach((f) => fmdata.append('attachment', f));
      //fmdata.append('attachment', this.myFiles);
    }
    this.shipmasterService.addattachment(fmdata)
      .subscribe(res => {
        if (res.message == "data added") {
          this.swal.success('Added successfully.');
          this.clearCommentAttachmentfrm();
          this.fileInputComment.nativeElement.value = null;
          this.loadCommentAttachment(0);
          this.commentMyFiles.length === 0;
        }
        else if (res.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.clearCommentAttachmentfrm();
          this.fileInputComment.nativeElement.value = null;
          this.loadCommentAttachment(0);
          this.commentMyFiles.length === 0;
        }
        else if (res.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
        }
        else if (res.message == "not found") {
          this.swal.info('Data exist not exist');
        }
        else {

        }
      });
  }

  clearCommentAttachmentfrm() {
    this.commentMyFiles = [];
    this.commentMyFiles.length === 0;
    this.commentFileList = [];
    this.commentFileList.length === 0;
    this.listOfCommentFiles = [];
    this.listOfCommentFiles.length === 0;
    this.commentAttachmentfrm.controls.attachmentTypeId.setValue('');
    this.commentAttachmentfrm.controls.description.setValue('');
    (document.getElementById('collapse4') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse4') as HTMLElement).classList.remove("show");
  }

  CommentFileSelect(event) {
    if (event.target.files.length > 0) {
      const file = event.target.files[0];
      this.commentFileToUpload = file;
      this.CommentFileName = file.name;
      for (var i = 0; i <= event.target.files.length - 1; i++) {
        this.commentMyFiles.push(event.target.files[i]);
        var selectedFile = event.target.files[i];
        if (this.listOfCommentFiles.indexOf(selectedFile.name) === -1) {
          this.listOfCommentFiles.push(selectedFile);
          this.commentFileList.push(selectedFile);
        }

      }
    } else {
      this.CommentFileName = "Choose file";
    }
  }
  removeCommentSelectedFile(index) {
    // Delete the item from fileNames list
    this.listOfCommentFiles.splice(index, 1);
    // delete file from FileList
    this.commentFileList.splice(index, 1);
  }

  showComponentAttachment(filePath) {
    if (filePath.indexOf(".") !== -1) {
      window.open(environment.url + filePath);
    }
    else {
      this.swal.info('No attachment found');
    }
    $('.tooltip').remove();
  }
  getUserName(userId) {
    var UserName = this.users.filter(x => x.userId == userId);
    return UserName[0]?.firstName + ' ' + UserName[0]?.lastName;
  }


  UpdateComponentAttachment(id) {
    if (this.userId == this.CommentUserId) {
      (document.getElementById('collapse4') as HTMLElement).classList.remove("collapse");
      (document.getElementById('collapse4') as HTMLElement).classList.add("show");
      this.shipmasterService.GetattachmentById(id)
        .subscribe((response) => {
          if (response.status) {
            this.commentAttachmentfrm.patchValue(response.data);
            this.fileUrl = response.data.filePath;
            this.pkey = response.data.shipAttachmentId;
            // this.FileName = response.data.filename;
          }
        },
          (error) => {

          });
    }
    else {
      (document.getElementById('collapse4') as HTMLElement).classList.add("collapse");
      (document.getElementById('collapse4') as HTMLElement).classList.remove("show");
      return;
    }
  }



  //#endregion

  //#region Comments All Attachments

  loadAllCommentsattachment(status: number) {
    this.selectionattachment = [];
    this.shipmasterService.loadAllCommentsattachment(status, 'Defect Remarks', this.DefectId)
      .subscribe(response => {
        this.flagAttachComments = status;
        this.attachmentAllCommentsdataSource = response.data;
        this.atttachmentTotalCommentsdata = response.total;
      });
  }

  onPageChangeRemarksAttach(event: any) {
    if (event == undefined) {

    }
    else {
      this.rowsRemarks = event.rows;
      this.pageNumberRemarks = event.page;
      this.loadAllCommentsattachment(this.flagAttachComments);
    }
  }
  //#endregion

  //#region  Defect postpone
  openModalPostponeDefect() {
    $(".abcd").attr("disabled", false);
    $(".defectAssigneTo").attr("disabled", false);
    $(".defectPostponeReason").attr("disabled", false);
    $(".defectPostponeRemarks").attr("disabled", false);
    $(".inputSelect").attr("disabled", false);
    $("#openModalDefectPostpone").modal('show');
    // this.fileListDefectPostpone= [];
  }


  defectpostPone() {
    let vesselId = this.VesselId;
    var flag;
    let defectPostpone: any[] = [];
    $("#tblDefectPostpone tr").each(function () {
      var defectId = $(this).find("label:first").attr('id');
      var tagetDate = $(this).find("b:first").html();
      if (defectId > 0) {
        if ($('#defectPostponeDate' + defectId).val() != null && $('#defectPostponeDate' + defectId).val() != undefined && $('#defectPostponeDate' + defectId).val() == '') {
          flag = 'PostponeDate Missing';
          return;
        }
        else if ($('#defectPostponeReason' + defectId).val() == 'Date' && ($('#defectPostponeReason' + defectId).val() == undefined || $('#defectPostponeReason' + defectId).val() == '')) {
          flag = 'Reason Missing';
          return;
        }
        else {

          if ($('#defectPostponeDate' + defectId).val() != undefined || $('#defectPostponeDate' + defectId).val() != null) {
            defectPostpone.push({
              defectId: defectId,
              vesselId: vesselId,
              oldTargetDate: tagetDate,
              postponeDate: $('#defectPostponeDate' + defectId).val(),
              firstApprover: $('#defectAssigneTo' + defectId).val(),
              reasonId: $('#defectPostponeReason' + defectId).val(),
              remarks: $('#defectPostponeRemarks' + defectId).val(),
            })
          }
        }
      }
    })
    if (flag == 'PostponeDate Missing') {
      this.swal.error('Postpone date is missing. Please enter postpone date.');
      flag = '';
    }
    else if (flag == 'Remarks Missing') {
      this.swal.error('Postpone remarks is missing. Please enter remarks');
      flag = '';
    }
    else if (flag == 'Reason Missing') {
      this.swal.error('Postpone reason is missing. Please select reason');
      flag = '';
    }
    else {
      if (defectPostpone.length > 0) {

        defectPostpone.forEach(element => {
          const formData = new FormData();
          formData.append('data', JSON.stringify(element));
          if (this.fileListDefectPostpone.filter(x => x.id == element.defectId).length > 0) {
            var file = this.fileListDefectPostpone.filter(x => x.id == element.defectId)[0].file;
            formData.append('file', file, file.name);
          }
          this.shipmasterService.defectPostpone(formData).subscribe(data => {
            if (data.message) {
              this.swal.success('defect postponed successfully.');
              this.closeModalDefectpostpone();
              this.UpdateDefectData(this.DefectId);
            }
          })
        });
      }
      else {
        this.swal.error('Please select valid defects to postpone.');
      }
    }
  }

  closeModalDefectpostpone() {
    // this.dpfm.defectPostponeId.setValue(0);
    // this.dpfm.defectId.setValue('');
    // this.dpfm.reasonId.setValue('');
    $("#openModalDefectPostpone").modal('hide');
    // this.selectionDefect = [];
    this.fileListDefectPostpone = [];
  }
  loadUsers() {
    this.userManagementService.getUser(0)
      .subscribe((response) => {
        if (response.status) {
          this.users = response.data;
        } else {
          this.users = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  loadReasonMasterofDefect() {
    this.typeService.getReasonForcastMasters(0)
      .subscribe((response) => {
        if (response.status) {
          this.defectReasons = response.data.filter(x => x.reasonType == 'Defect');
        } else {
          this.defectReasons = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  FileSelectDefectPostpone(event, defectId) {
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
          this.fileListDefectPostpone.push({
            id: defectId,
            file: selectedFile,
            fileName: ""
          });
        }
      }
    } else {
      this.FileName = "Choose file";
    }
  }
  //#endregion
  openPostPoneDefectsApprove() {

    this.shipmasterService.GetDefectPostponeListByDefectId(this.DefectId)
      .subscribe(response => {
        this.dataDefectPostponeApprove = response.data;
        this.secondApproverId = response.data[0].secondApproverId;
      });
    $("#openDefectPostPoneApprove").modal('show');
    //this.dataDefectPostponeApprove = this.selectionDefectPostpone;
  }
  ApproveDefectPostponeToSecond() {
    var flag;
    let defJson: any[] = [];
    $("#tblPostponeApproveDefect tr").each(function () {
      var defectPostponeId = $(this).find("label:first").attr('id');
      var defectId = $(this).find("span:first").html();
      var vesselId = $(this).find("b:first").html();
      if (defectPostponeId > 0) {

        if ($('#Remarks' + defectPostponeId).val() == '') {
          flag = 'Remarks Missing';
          return;
        }
        else {
          defJson.push({
            defectPostponeId: defectPostponeId,
            vesselId: vesselId,
            defectId: defectId,
            postponeStatus: $('#Action' + defectPostponeId).val(),
            approvalRemarks: $('#Remarks' + defectPostponeId).val(),
            secondApprover: $('#defectAssigneTo' + defectPostponeId).val(),

          })
        }
      }
    })
    if (flag == 'Remarks Missing') {
      this.swal.error('Remarks is missing. Please enter remarks');
      flag = '';
    }
    else {
      if (defJson.length > 0) {
        defJson.forEach(element => {
          const formData = new FormData();
          formData.append('data', JSON.stringify(element));
          if (this.fileListDefectPostponeApproval.filter(x => x.id == element.defectId).length > 0) {
            var file = this.fileListDefectPostponeApproval.filter(x => x.id == element.defectId)[0].file;
            formData.append('file', file, file.name);
          }
          this.shipmasterService.ApproveDefectPostpone(formData).subscribe(data => {
            if (data.message) {
              this.swal.success('Postpone status update successfully.')
              //this.selectionPost = [];
              this.closeDefectsPostponeApprove();
              this.UpdateDefectData(this.DefectId);
            }
          })
        });
      }
      else {
        this.swal.error('Please select valid defects to postpone approval.');
      }



    }
  }
  closeDefectsPostponeApprove() {
    this.dataDefectPostponeApprove = [];
    $("#openDefectPostPoneApprove").modal('hide');
  }
  FileSelectDefectPostponeApproval(event, defectId) {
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
          this.fileListDefectPostponeApproval.push({
            id: defectId,
            file: selectedFile,
            fileName: ""
          });
          this.fileDefectId = defectId;
        }
      }
    } else {
      this.FileName = "Choose file";
    }
  }
ChangeToDefect() {
  var message = ""
  var title = "";

  // if (this.flag == 1) {
  //   message = "Un-archived successfully.";
  //   title = "you want to un-archive data."
  // }
  // else {
  message = "Defect has been changed to SEP.";
  title = "Do you want to change this SEP as Defect.?"

    Swal.fire({
      title: 'Are you sure?',
      text: title,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'No'
    }).then((result) => {
      if (result.value) {
        this.shipmasterService.sepToDefect(this.DefectId).subscribe(result => {         
          this.swal.success(message);
          this.router.navigate(['/pmsOverview/defect/' + this.getLink(0)+'/' + this.getLink(this.isSEP.toString())]); 
        })
      }
    }) 

}

  ChangeToSEP() {
    var message = ""
    var title = "";

    // if (this.flag == 1) {
    //   message = "Un-archived successfully.";
    //   title = "you want to un-archive data."
    // }
    // else {
    message = "Defect has been changed to SEP.";
    title = "Do you want to change this defect as SEP.?"

    Swal.fire({
      title: 'Are you sure?',
      text: title,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'No'
    }).then((result) => {
      if (result.value) {
        this.shipmasterService.defectToSEP(this.DefectId).subscribe(result => {
          this.swal.success(message);
          this.router.navigate(['/pmsOverview/defect/' + this.getLink(0)+'/' + this.getLink(this.isSEP.toString())]);
        })
      }
    })

  }

  loadSepValidation() {
    if (localStorage.getItem('sepValid')) {
      this.sepValid = Boolean(localStorage.getItem('sepValid'));
    }
  }
  ReverseDefectStatus() {
    var message = ""
    var title = "";

    // if (this.flag == 1) {
    //   message = "Un-archived successfully.";
    //   title = "you want to un-archive data."
    // }
    // else {
    message = "Defect status has been changed.";
    title = "Do you want to change this defect status.?"

    Swal.fire({
      title: 'Are you sure?',
      text: title,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'No'
    }).then((result) => {
      if (result.value) {
        this.shipmasterService.ReverseDefectStatus(this.DefectId).subscribe(result => {
          this.swal.success(message);
          this.UpdateDefectData(this.DefectId);
          this.getDefectNumber(this.DefectId);
        })
      }
    })
  }
  getLink(Id) {
    return `${btoa(Id)}`;
  }

  //#region Add Requisition
  addLinkDef() {
    if (this.DefectId > 0) {
      const reqId = this.requisitionNo.requisitionId
      const reqNo = this.requisitionNo.documentHeader
      if (reqId > 0) {
        this.reqService.AddDefectLinkRequisition(this.DefectId, reqId).subscribe({
          next: (res) => {
            if (res.status === true) {
              this.swal.info(`Defect linked successfully with Requisition No ${reqNo}`)
            }
            this.loadRequisitions(this.DefectId)
            this.linkReqDialog = false;
          }
        })
      }
    }
  }
  closeLinkDialog() {
    this.orderTypeId = '0'
    this.requisitionNo = null;
    this.reqListData = [];
  }
  loadOrderTypes() {
    this.purService.getOrderTypes(0).subscribe({
      next: (res) => {
        if (res.status === true) {
          this.filteredOrderTypes = res.data.filter(i => i.defaultOrderType !== 'Dispatch');
        } else {
          this.filteredOrderTypes = []
        }
      }
    })
  }
  LoadheadorderType() {
    if (this.orderTypeId) {
      this.requisitionNo = null;
      this.reqListData = [];
      this.loadReqForLinking('', this.orderTypeId)
    } else {
      this.requisitionNo = null;
      this.reqListData = [];
    }
  }
  filterRequisitionDetails(event) {
    let query = event.query;
    if (this.orderTypeId && this.orderTypeId !== '0') {
      this.loadReqForLinking(query, this.orderTypeId)
    }
  }
  showRequisitions() {
    this.loadOrderTypes()
    this.linkReqDialog = true
  }
  loadReqForLinking(query, typeId) {
    if (this.DefectId > 0 && this.VesselId > 0) {
      const data = {
        defectId: this.DefectId,
        vesselId: this.VesselId,
        keyword: query,
        orderTypeId: typeId
      }
      this.reqService.getRequisitionByDefId(data).subscribe({
        next: (res) => {
          if (res.status === true) {
            this.reqListData = res.data
          } else {
            this.reqListData = []
          }
        }
      })
    }
  }
  loadRequisitions(id) {
    this.reqService.getRequisitionByDefectId(id).subscribe({
      next: (res) => {
        if (res.status === true) {
          res.data.forEach(i => {
            if (i.recDate)
              i.recDate = new Date(i.recDate)
            if (i.reqApproveDate)
              i.reqApproveDate = new Date(i.reqApproveDate)
          })

          this.requisitionList = res.data
        } else {
          this.requisitionList = []
        }
      }
    })
  }
  editRequisition(id) {
    if (this.targetLoc === 'Office') {
      const requisitionId = btoa(id);
      const baseUrl = environment.purl;
      const url = `${baseUrl}Requisition/RequisitionsNew/` + requisitionId;
      window.open(url, '_blank');
    } else {
      this.router.navigate(['/pmsOverview/RequisitionsNew', id]);
    }
  }
  loadUserRoleMap() {
    const site = this.targetLoc === 'Office' ? 'Shore' : 'Ship'
    this.shipmasterService.getUserRoleMap(site).subscribe({
      next: (res) => {
        const userIdNum = parseInt(this.userId);
        const user = res.find(i => i.userId === userIdNum);
        if (user) {
          this.roleId = user.roleId;
          this.isAddReqButton = true;
        } else {
          this.isAddReqButton = false;
        }
      },
      error: err => {
        this.swal.error(err)
      }
    })
  }
  LoadProjectnameAndcode() {
    this.purService.getProjectNCForReq(0).subscribe({
      next: (res) => {
        this.projectNameAndcode = res.data.filter(i => i.projectName !== 'Dispatch');
      }
    })
  }
  AddRequisition(item) {
    if (item === 'Service Requisition') {
      if (this.shipCompId > 0) {
        this.LoadProjectnameAndcode()
        this.addRequisitionModal = true
      } else {
        this.swal.error('Ship Component not available here.')
      }
    } else {
      this.swal.error('Please select only Service type requisition. Other requisition types are not available at this time.')
    }
  }
  closeDialog() {
    this.projectNameCodeId = null;
  }
  selectProjectCode() {
    if (this.DefectId) {
      const data = {
        originSite: this.targetLoc === 'Office' ? 'Office' : 'Vessel',
        vesselId: this.VesselId,
        projectNameCodeId: this.projectNameCodeId,
        type: 'Service',
        accountCodeList: this.defect !== null ? this.defectData.shipComponentMaster.accountCode : '',
        savedIds: this.defect !== null ? this.defectData.shipComponentMaster.componentId : '',
        roleId: this.roleId,
        userId: this.userId,
        workFlow: this.workflow,
        defectId: this.DefectId,
        orderReference: this.defect !== null ? this.defectData.shipComponentMaster.componentId : '',
      }
      this.reqService.addRequisitionByDefect(data).subscribe({
        next: (res) => {
          if (res.status === true) {
            if (this.targetLoc === 'Office') {
              const requisitionId = btoa(res.data);
              const baseUrl = environment.purl;
              const url = `${baseUrl}Requisition/RequisitionsNew/` + requisitionId;

              window.open(url, '_blank');
            } else {
              this.router.navigate(['/pmsOverview/RequisitionsNew', res.data]);
            }

            this.projectNameCodeId = null;
            this.addRequisitionModal = false;
          }
        }
      })
    } else {
      this.swal.error('Defect item not found...')
    }
  }
  //#endregion  
getMaxDate(item: any): string {
  if (!item || !item.targetDate) return '';
  let limitDate = new Date();

  if (item.isSignificant || item.isCritical) {
    if (item.identifiedDate) {
      limitDate = new Date(item.identifiedDate);
      limitDate.setDate(limitDate.getDate() + 60);
    } else {
      limitDate = new Date(item.targetDate);
      limitDate.setDate(limitDate.getDate() + 30);
    }
  } else {
    limitDate = new Date(item.targetDate);
    limitDate.setDate(limitDate.getDate() + 90);
  }
  const yyyy = limitDate.getFullYear();
  const mm = String(limitDate.getMonth() + 1).padStart(2, '0');
  const dd = String(limitDate.getDate()).padStart(2, '0');

  return `${yyyy}-${mm}-${dd}`;
}
}
