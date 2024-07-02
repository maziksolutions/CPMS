import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DialogService } from 'primeng/dynamicdialog';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { Keys } from '../../Shared/localKeys';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
declare let Swal, $: any;
@Component({
  selector: 'app-certificate-detail',
  templateUrl: './certificate-detail.component.html',
  styleUrls: ['./certificate-detail.component.css'],
  providers: [DialogService]
})
export class CertificateDetailComponent  implements OnInit{
  certificateForm: FormGroup;VesselCertificateId:any;certificateReadOnlyForm: FormGroup;
  HasAnnual:boolean=false;HasIntermediate:boolean=false;fileToUpload: File;
  CertificateName: any;IsEquipment:boolean=false;selected: any[];@ViewChild('attachments') fileInput: ElementRef;
  VesselId: any;myFiles:string [] = []; fileList: File[] = [];attachmentfrm : FormGroup;
  FileName: string = "Choose file";listOfFiles: any[] = [];
  splitFileName: string[];
  constructor(private fb: FormBuilder,public dialog: DialogService, private swal: SwalToastService
    , private router: Router, private shipmasterService: ShipmasterService,private route: ActivatedRoute,private unitmasterService: UnitmasterService,) { }
    ngOnDestroy() {
      $('#certificateExplorer').removeClass('active');
    }

    ngOnInit(): void {
      $('#certificateExplorer').addClass('active');
      this.VesselCertificateId = this.route.snapshot.paramMap.get('id');
      const userSession = localStorage.getItem(Keys.token);
      if (userSession == null || userSession == '' || userSession == undefined)
      {
       this.swal.infoPopUp("Your session has expired. please log in again to continue")
        this.router.navigateByUrl('/login');
      }

      this.certificateForm = this.fb.group({
        vesselCertificateId: [''],
        certificateId: [''],
        vesselId: [''],
        certificateGroupLinkId: [''],
        certificateScheduleId: [''],
        certificateNumber: ['', [Validators.required]],
        issueDate: ['', [Validators.required]],
        expiryDate: [''],
        lastAnnual: [''],
        nextAnnual: [''],
        lastIntermediate: [''],
        nextIntermediate: [''],
        isOnboard: [''],
        isInOffice: [''],
        initial: [''],
        shipComponentId: [''],
        shipComponentName:['']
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
      });
      this.attachmentfrm = this.fb.group({
        shipAttachmentId  : [0],      
        attachmentTypeId: [0],
        tableName: ['tblVesselCertificate'],
        tablePkeyId: [''],
        pageName : ['Vessel Certificate'],  
        description: [''],
        attachment: [''],   
        vesselId:['']  
      });
      this.UpdateCertificateData(this.VesselCertificateId);
    }
    get fm() { return this.certificateForm.controls };
    get afm() { return this.attachmentfrm.controls };
    UpdateCertificateData(id) {
      this.shipmasterService.GetCertificateId(id)
        .subscribe((response) => {
          if (response.status) {
            this.certificateForm.patchValue(response.data); 
            this.certificateReadOnlyForm.patchValue(response.data);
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
            if(response.data.shipComponentId!=null){
              this.fm.shipComponentName.setValue(response.data.shipComponentMaster?.shipComponentName);
            }
            this.VesselId = response.data.vesselId;
            if(response.data.certificateSchedule?.hasAnnual==true){
              this.HasAnnual = true;
              }
              else{
                this.HasAnnual = false;
              }
              if(response.data.certificateSchedule?.hasIntermediate==true){
                this.HasIntermediate = true;
                }
                else{
                  this.HasIntermediate = false;
                }
                if(response.data.certificateSchedule?.isEquipment==true){
                  this.IsEquipment = true;
                  
                  }
                  else{
                    this.IsEquipment = false;
                  }
this.CertificateName = response.data.certificateSchedule?.certificateName;

          }

        },
          (error) => {
  
          });
    }
    onSubmit(){

if(this.HasAnnual==true && (this.fm.lastAnnual.value=='' || this.fm.lastAnnual.value==null)){
  this.swal.info('Please enter last annual date.');
  return;
}
if(this.HasAnnual==true && (this.fm.nextAnnual.value=='' || this.fm.nextAnnual.value==null)){
  this.swal.info('Please enter next annual date.');
  return;
}
if(this.HasIntermediate==true && (this.fm.lastIntermediate.value=='' || this.fm.lastIntermediate.value==null)){
  this.swal.info('Please enter last intermediate date.');
  return;
}
if(this.HasIntermediate==true && (this.fm.nextIntermediate.value=='' || this.fm.nextIntermediate.value==null)){
  this.swal.info('Please enter next intermediate date.');
  return;
}

if (this.myFiles.length === 0){
  this.swal.error('Firstly please add attachment ');
  return;
}
this.afm.tablePkeyId.setValue(this.VesselCertificateId);
this.afm.vesselId.setValue(this.VesselId);
const fmdata = new FormData();
fmdata.append('data', JSON.stringify(this.attachmentfrm.value));
if (this.fileToUpload != null) {
  this.myFiles.forEach((f) => fmdata.append('attachment', f));
}
this.shipmasterService.addattachment(fmdata)
        .subscribe(res => {
          if (res.message == "data added") {
           this.swal.success('Added successfully.');
           this.myFiles.length === 0;
           this.fileInput.nativeElement.value = null;
           this.UpdateCertificateData(this.VesselCertificateId);
           this.CloseModal();
          //this.router.navigateByUrl('/master/spareAssembly');
            // this.swal.success('Added successfully.');     
            // this.router.navigateByUrl('/master/spareAssembly');
          }
          else if (res.message == "updated") {
            this.swal.success('Data has been updated successfully.');    
           // this.router.navigateByUrl('/master/spareAssembly');  
           this.myFiles.length === 0;   
           this.fileInput.nativeElement.value = null; 
           this.UpdateCertificateData(this.VesselCertificateId);
           this.CloseModal();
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

      const formData = new FormData();
      this.certificateForm.controls.vesselCertificateId.setValue(this.VesselCertificateId);
      formData.append('data', JSON.stringify(this.certificateForm.value));
      this.shipmasterService.AddVesselCertificate(formData)
      .subscribe(data => {
        if (data.message == "data added") {
          this.swal.success('Added successfully.');
          this.VesselCertificateId = data.vesselCertificateId;
          this.UpdateCertificateData(this.VesselCertificateId);
          this.CloseModal();
        }

        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.VesselCertificateId = data.vesselCertificateId;
          this.UpdateCertificateData(this.VesselCertificateId);
          this.CloseModal();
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
    }

    openModal(){
      $("#openAddModal").modal('show');
    }
    CloseModal() {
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
      this.certificateForm.controls.shipComponentId.setValue(event.shipComponentId);
    }

    openEditModal(){
      $("#openEditModal").modal('show');
    }
    CloseEditModal() {
      $("#openEditModal").modal('hide');
    }
    FileSelect(event) {
      if (event.target.files.length > 0) {
        this.myFiles.length === 0; 
        this.myFiles=[]; 
        const file = event.target.files[0];
        this.fileToUpload = file;
        this.FileName = file.name;
        var splitFileName = this.FileName.split(".");
if(splitFileName.length>0)  
  if(splitFileName[splitFileName.length-1]!='pdf'){
    this.swal.info('please attach the pdf file only');
    return;
  }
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
}
