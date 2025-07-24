import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { moduleEnum, registerNavEnum } from 'src/app/Pages/Shared/rights-enum';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { environment } from 'src/environments/environment';
import { NgxUiLoaderService } from 'ngx-ui-loader';

declare let Swal;
declare let $: any;
@Component({
  selector: 'app-add-maintenance-reference',
  templateUrl: './add-maintenance-reference.component.html',
  styleUrls: ['./add-maintenance-reference.component.css']
})
export class AddMaintenanceReferenceComponent implements OnInit{
  maintenanceReferenceForm: FormGroup;
  attachmentfrm : FormGroup;page: number = 1;
  selection:any[];ReferenceId:any;searchForm: FormGroup;
  fileToUpload: File;pkey: number = 0;
  listOfFiles: any[] = [];@ViewChild('attachments') fileInput: ElementRef;
 flag;fileUrl;FileName: string = "Choose file";
 dataSource:any[];  userData:any[];
 attachmenttypelist : any;
 selectionattachment:any[]; rows: number = 200;
 attachmentdataSource:any[];
 myFiles:string [] = [];pageNumber: number = 0;
 fileList: File[] = [];  PageTotal: any;
 rights:RightsModel;
  CreatedBy: any;
  fileSize: any;
  fileDatabase: any;
  constructor(private fb: FormBuilder, private route: ActivatedRoute,private router: Router,private userManagementService: UserManagementService,
    private unitmasterService: UnitmasterService,public typemasterservice:TypemasterService, private swal: SwalToastService, private loader: NgxUiLoaderService,) { }
    ngOnDestroy() {
      $('#maintenanceReference').removeClass('active');
    }

    ngOnInit(): void {
      $('#maintenanceReference').addClass('active');
   const userSession = localStorage.getItem(Keys.token);
   if (userSession == null || userSession == '' || userSession == undefined)
   {
    this.swal.infoPopUp("Your session has expired. please log in again to continue")
     this.router.navigateByUrl('/login');
   }
      this.ReferenceId =atob(this.route.snapshot.paramMap.get('id')!);
  
      this.maintenanceReferenceForm = this.fb.group({
        referenceId: [0],
        // referenceType: ['', [Validators.required]],
        referenceCode: ['', [Validators.required]],
        reference: ['', [Validators.required]],
        description: ['']
      });
      this.attachmentfrm = this.fb.group({
        attachmentId  : [0],      
        attachmentTypeId: ['',[Validators.required]],
        tableName: ['tblMaintenanceReference'],
        tablePkeyId: [''],
        pageName : ['Schedule Maintenance Reference'],  
        description: [''],
        attachment: [''],      
      });
  this.loadRights();
      this.fillattachmenttype();
      //this. Updatedata(this.ReferenceId);
      this.getdatabyRefrence(this.ReferenceId);
      this.loadattachment(0);
      if (parseInt(this.ReferenceId) > 0) {
        this.Updatedata(this.ReferenceId);
        this.cancelEditComponent();
  }
  else
  {
    this.editComponent();
  }
  
  
    }
    get fm() { return this.maintenanceReferenceForm.controls };
    get afm() { return this.attachmentfrm.controls };

    fillattachmenttype()
    {
      this.typemasterservice.getAttachmentTypes(0)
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
    loadRights(){
      this.userManagementService.checkAccessRight(moduleEnum.PMS,registerNavEnum.maintenanceReference).subscribe((response)=>{
    if(response.status){
    this.rights=response.data;
    }else{
    this.rights=new RightsModel(); 
    this.rights.addRight=this.rights.ammendRight=this.rights.deleteRight=this.rights.importRight=this.rights.viewRight=false;
    }
    if(!this.rights.viewRight){
    alert('you have no view right')
    this.router.navigate(['welcome']);
    }
      },(error)=>{
    console.log(error);
      })
    } 
    Updatedata(id) {
      this.unitmasterService.getMaintenanceReferenceById(id)
        .subscribe((response) => {
          if (response.status) {
            this.maintenanceReferenceForm.patchValue(response.data);
            this.pkey = response.data.referenceId;
            this.cancelEditComponent();
          }
        },
          (error) => {
  
          });
    }
    getdatabyRefrence(id) {
      this.unitmasterService.getMaintenanceReferenceById(id)
        .subscribe((response) => {
          if (response.status) {
            this.maintenanceReferenceForm.patchValue(response.data);
            this.pkey = response.data.referenceId;
            
          }
        },
          (error) => {
  
          });
    }
    loadattachment(status: number) {
      this.selectionattachment=[];
      this.afm.tablePkeyId.setValue(this.ReferenceId);
      this.unitmasterService.getmattachment(status,'Schedule Maintenance Reference',this.ReferenceId)
        .subscribe(response => {
          this.flag = status;
          this.attachmentdataSource = response.data;
          this.PageTotal=response.total;
          this.loadUser();
        });
    }
  loadUser(){
    this.userManagementService.getLineManagers(0)
    .subscribe(response => {
     // console.log(response.data)
      this.userData = response.data;
    });
  
  }
  getUserName(userId){
    var UserName =  this.userData.filter(x=>x.userId==userId);
    return UserName[0]?.firstName+' '+UserName[0]?.lastName;
    }
    cancelEditComponent()
    {
       $("#tab1 :input").attr("disabled", true);
  
      $("#btnSubmit").attr("disabled", false);
      $("#btnEdit").attr("disabled", false);
      
      $("#btnEdit").show();
      $("#btnSubmit").hide();
    }
  
    editComponent()
    {
      $("#tab1 :input").attr("disabled", false);
    
      $("#btnSubmit").attr("disabled", false);
      $("#btnEdit").attr("disabled", false);
    
      $("#btnSubmit").show();
      $("#btnEdit").hide();
    }
    onSubmit(form: any) {
      this.loader.start();
      if (this.ReferenceId > 0)
      this.maintenanceReferenceForm.controls.referenceId.setValue(this.ReferenceId);
      this.unitmasterService.addMaintenanceReference(form.value)
        .subscribe(data => {
          if (data.message == "data added") {
            this.ReferenceId = data.referenceId;
            this.swal.success('Added successfully.');
            this.loader.stop();
            this.cancelEditComponent();
          }
  
          else if (data.message == "updated") {
            this.swal.success('Data has been updated successfully.');
            this.loader.stop();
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
  
          }
        });
        this.loader.stop();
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
            this.unitmasterService.archiveattachments(numSelected).subscribe(result => {
              this.selectionattachment=[];
              this.swal.success(message);
              this.loadattachment(this.flag);
            })
          }
        })
      } else {
        this.swal.info('Select at least one row');
      }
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
            this.unitmasterService.UnArchiveattachments(numSelected).subscribe(result => {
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
    addAttachmentCollapse(){
      this.attachmentfrm.controls.attachmentId.setValue(0);
      this.attachmentfrm.controls.attachmentTypeId.setValue('');
      this.fileUrl=undefined;
      this.myFiles = [];this.listOfFiles= [];
    }
    submitattachmentfrm() {
      if(this.ReferenceId ==0 || this.ReferenceId==undefined)
      {
        this.swal.error('Firstly please add (select) the SpareAssembly');
        return;
      }
      if (this.myFiles.length === 0 && this.fileUrl==undefined){
        this.swal.error('Firstly please add attachment ');
        return;
      }
      this.afm.tablePkeyId.setValue(this.ReferenceId);
      const fmdata = new FormData();
      fmdata.append('data', JSON.stringify( this.attachmentfrm.value));
      if (this.fileToUpload != null) {
        this.myFiles.forEach((f) => fmdata.append('attachment', f));
     }
     
      this.unitmasterService.addattachment(fmdata)
        .subscribe(res => {
          if (res.message == "data added") {
           this.swal.success('Added successfully.');
           this.clearattachmentfrm();
           this.loadattachment(0);
           this.myFiles.length === 0; 
           this.fileInput.nativeElement.value = null;
          //this.router.navigateByUrl('/master/spareAssembly');
            // this.swal.success('Added successfully.');     
            // this.router.navigateByUrl('/master/spareAssembly');
          }
          else if (res.message == "updated") {
            this.swal.success('Data has been updated successfully.'); 
            this.clearattachmentfrm(); this.loadattachment(0);       
           // this.router.navigateByUrl('/master/spareAssembly');     
           this.myFiles.length === 0;  
           this.fileInput.nativeElement.value = null;    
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
    clearattachmentfrm(){
      this.myFiles = []; this.listOfFiles = [];
      this.attachmentfrm.controls.attachmentTypeId.setValue('');
      this.attachmentfrm.controls.description.setValue('');
      (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
      }
      removeSelectedFile(index) { 
        // Delete the item from fileNames list
        this.listOfFiles.splice(index, 1);
        // delete file from FileList
        this.fileList.splice(index, 1);
      }
      FileSelect(event) {
        if (event.target.files.length > 0) {
          this.myFiles.length === 0; 
          this.myFiles=[]; 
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
      Updatesttachment(id) {
        (document.getElementById('collapse1') as HTMLElement).classList.remove("collapse");
        (document.getElementById('collapse1') as HTMLElement).classList.add("show");
        this.unitmasterService.GetattachmentById(id)
          .subscribe((response) => {
            if (response.status) {
              this.attachmentfrm.patchValue(response.data);
             this.fileUrl = response.data.filePath;
              this.pkey = response.data.attachmentId;
              // this.myFiles = response.data.filename;
              // this.fileSize = response.data.fileSize; 
              // this.fileDatabase = response.data.fileDatabase;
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
    onPageChange(event: any) {
      if (event == undefined) {
  
      }
      else {
      this.rows =  event.rows;
      this.pageNumber =  event.page;
      this.loadattachment(this.flag);
      }
  }
  getLink(Id)
{
  return `${btoa(Id)}`; 
}
}
