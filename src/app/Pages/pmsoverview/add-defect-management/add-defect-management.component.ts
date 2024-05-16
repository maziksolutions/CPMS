import { HttpClient } from '@angular/common/http';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { formatDate } from 'date-fns';
import { AuthStatusService } from 'src/app/services/guards/auth-status.service';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { environment } from 'src/environments/environment';
declare let  Swal,$: any;
@Component({
  selector: 'app-add-defect-management',
  templateUrl: './add-defect-management.component.html',
  styleUrls: ['./add-defect-management.component.css']
})
export class AddDefectManagementComponent implements OnInit{
  @ViewChild('attachments') fileInput: ElementRef; listOfFiles: any[] = [];
  defectForm: FormGroup;commentsForm: FormGroup;categories:any;desiginationRoles:any;DefectNumber:any; defectNumberData:any[];attachmentdataSource:any[]; fileToUpload: File; fileUrl;
  VesselId:any;  DefectId:any;VesselSelect: boolean = false;targetLoc: string;selected: any[];
  selectedCompoCode: string;defect: boolean = false;fileList: File[] = [];vessels:any[];
  defectTT: boolean;dataSourceComments:any[];dataSourceMyComments:any[];
  UserRoleId: any;selectionattachment:any[];attachmentfrm: FormGroup;
  userId: any;flagAttach: number;userData:any[];myFiles: string[] = [];
  DefectRemarkId: any;atttachmentTotal: any; pkey: number = 0;
  RemarksDate: any;attachmenttypelist: any;FileName: string = "Choose file";
  constructor(private fb: FormBuilder,private authStatusService: AuthStatusService,private typeService: TypemasterService, private route: ActivatedRoute,private router:Router, private http: HttpClient,private userManagementService: UserManagementService,private shipmasterService: ShipmasterService, private swal: SwalToastService,private vesselManagementService: VesselManagementService) { }

  ngOnInit(): void {
    this.userId = this.authStatusService.userId();
    this.targetLoc = environment.location;
  this.DefectId = this.route.snapshot.paramMap.get('id');
  this.VesselId = this.route.snapshot.paramMap.get('vesselId');
  this.defectForm = this.fb.group({
    defectId: [0],
    vesselId: [''],
    defectNumber: [''],
    others: [''],
    identifiedDate: [''],
    targetDate: [''],
    rectifiedDate: [''],
    jobAssignedType: [''],
    defectCategoryId: ['', [Validators.required]],
    userRoleId: [''],
    shoreAssistenceRequired: [''],
    orderNumber: [''],
    orderCreatedDate: [''],
    defectDescription: [''],
    actionToRectify: [''],
    actionToPrevent: [''],
    shipComponentId:[''],
    shipComponentName:[''],
    site:['']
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
  this.attachmentfrm = this.fb.group({
    shipAttachmentId: [0],
    attachmentTypeId: ['', [Validators.required]],
    tableName: ['tblDefect'],
    tablePkeyId: [this.DefectId],
    pageName: ['Defect Management'],
    attachment: [''],
    description: ['', [Validators.required]],
    vesselId: [this.VesselId]
  })
  this.loadCategory();
  this.loadVessels();
  this.loadDesiginationRoles('Shore');
  if (parseInt(this.DefectId) > 0) {
    this.cancelEditComponent();
     this.UpdateDefectData(this.DefectId);
  } else
    this.editComponent();     

}
get dfm() { return this.defectForm.controls };
get cfm() { return this.commentsForm.controls };
get afm() { return this.attachmentfrm.controls };
cancelEditComponent() {
  $("#tab1 :input").attr("disabled", true);
  $("#tab2 :input").attr("disabled", true);
  $("#btnSubmit").attr("disabled", false);
  $("#btnEdit").attr("disabled", false);

  $("#btnEdit").show();
  $("#btnSubmit").hide();
}

editComponent() {
  $("#tab1 :input").attr("disabled", false);
  $("#tab2 :input").attr("disabled", false);
  $("#btnSubmit").attr("dirty", false);
  $("#btnEdit").attr("disabled", false);

  $("#btnSubmit").show();
  $("#btnEdit").hide();
  // this.CheckStatus();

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
}
UpdateDefectData(id) {
  this.shipmasterService.GetDefectDataId(id)
    .subscribe((response) => {
      if (response.status) {
        this.defectForm.patchValue(response.data);
        this.dfm.identifiedDate.setValue(response.data.identifiedDate.split('T')[0], 'dd-MM-yyyy');
        this.dfm.targetDate.setValue(response.data.targetDate.split('T')[0], 'dd-MM-yyyy');
        this.dfm.rectifiedDate.setValue(response.data.rectifiedDate.split('T')[0], 'dd-MM-yyyy');
        this.dfm.shipComponentName.setValue(response.data.shipComponentMaster.shipComponentName);
        this.UserRoleId = response.data.userRoleId;
        this.cancelEditComponent();
      }
    },
      (error) => {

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
loadVessels() {
  this.vesselManagementService.getVessels(0)
    .subscribe((response) => {
      if (response.status) {
        this.vessels = response.data;
      } else {
        this.vessels = [];
      }
    },
      (error) => {
        console.log(error);
      })
}
checkValue(){
if(this.dfm.jobAssignedType.value == 'Office'){
this.loadDesiginationRoles('Shore');
}
else
this.loadDesiginationRoles('Vessel');
}
loadDesiginationRoles(type){
if(this.VesselSelect == false){
  this.userManagementService.getDesignationRoleBySite(0,type)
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
if(this.VesselSelect == true || this.targetLoc=='Vessel'){
  this.userManagementService.getDesignationRoleBySite(0,type)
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
getDefectNumber(defectId){
  this.defectTT = true;
  this.shipmasterService.getDefectNumber(defectId,0)
  .subscribe((response) => {
      this.defectNumberData = response;
      this.dfm.defectNumber.setValue(response[0].defectNumber);
      this.UserRoleId = response[0].userRoleId;
  },
    (error) => {
      console.log(error);
    })
}

onSubmit(){
  this.targetLoc = environment.location;
  if(this.targetLoc=='Vessel' || this.VesselSelect == true){
    this.defectForm.controls.site.setValue('Vessel');
  }
  else{
    this.defectForm.controls.site.setValue('Office');
  }
  // if(this.targetLoc=='Office'){
  //   this.defectForm.controls.jobAssignedType.setValue(false);
  // }
  const formData = new FormData();
  if (this.DefectId > 0){
    this.defectForm.controls.defectId.setValue(this.DefectId);
  }
  formData.append('data', JSON.stringify(this.defectForm.value));
  this.shipmasterService.AddDefectData(formData)
      .subscribe(data => {
        if (data.message == "data added") {
          this.swal.success('Added successfully.');
          this.DefectId = data.defectId;
          this.cancelEditComponent();
          this.getDefectNumber(data.defectId)
        }

        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.DefectId = data.defectId;
          this.cancelEditComponent();
        }
        else if (data.message == "duplicateCode") {
          this.swal.info('Component Code already exist. Please enter a unique Code for this vessel.');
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

searchComponents($event: any) {
if(this.dfm.vesselId.value==''){
  this.swal.error('Please select vessel');
  return;
}

  this.shipmasterService.loadComponentautodata($event.query,this.dfm.vesselId.value).subscribe(
    (response) => {
      this.selected = response;
    }
  );
}

getEngPosts(event) {
  this.dfm.shipComponentId.setValue(event.shipComponentId);
  this.defectForm.controls.shipComponentId.setValue(event.shipComponentId);
  // this.defectForm.controls.shipComponentName.setValue(ShipComponetName.shiComponentCode+'-'+ShipComponetName.shipComponentName);
  this.selectedCompoCode = event.shipComponentCode+'-'+event.shipComponentName;
}

//#region  Comments
onSubmitComments(){
if(this.cfm.remarks.value==''){
  this.swal.info('Please enter comment');
  return;
}
this.cfm.defectId.setValue(this.DefectId);
  const formData = new FormData();
   if(this.targetLoc=='Office'){
    this.cfm.site.setValue('Office');
  }
  else{
    this.cfm.site.setValue('Vessel');
  }
  this.cfm.userRoleId.setValue(this.UserRoleId);
  if (this.DefectRemarkId > 0){
    this.commentsForm.controls.defectRemarkId.setValue(this.DefectRemarkId);
    this.commentsForm.controls.remarksDate.setValue(this.RemarksDate);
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

CommentTabClick(){
  this.loadComments();
  this.fillattachmenttype();
  this.loadattachment(0);
}

loadComments(){
  if (localStorage.getItem('searchVessel')) {
    this.VesselId = localStorage.getItem('searchVessel');
  }
  this.shipmasterService.GetDefectComments(this.VesselId,this.DefectId)
  .subscribe(response => {
    this.dataSourceComments = response.data;

  });
}

editComment(defectRemarkId,remarks,remarksDate)
{
  this.cfm.remarks.setValue(remarks);
  this.RemarksDate = formatDate(remarksDate, 'MM-dd-yyyy');
  this.DefectRemarkId = defectRemarkId;
}
//#endregion


//#region  Attachment

loadattachment(status: number) {
  this.selectionattachment=[];
  this.shipmasterService.getmattachment(status, 'Defect Management', this.DefectId)
    .subscribe(response => {
      this.flagAttach = status;
      this.attachmentdataSource = response.data;
      this.atttachmentTotal= response.total;
    });
    this.loadUser();
}
loadUser(){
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
          this.selectionattachment=[];
          this.swal.success(message);
          this.loadattachment(this.flagAttach);
        })
      }
    })
  } else {
    this.swal.info('Select at least one row');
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


//#endregion

}
