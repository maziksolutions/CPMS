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

declare let Swal,$: any;
@Component({
  selector: 'app-add-maintenance-procedure',
  templateUrl: './add-maintenance-procedure.component.html',
  styleUrls: ['./add-maintenance-procedure.component.css']
})
export class AddMaintenanceProcedureComponent implements OnInit{
  maintenanceProcedureForm: FormGroup;
  @ViewChild('attachments') fileInput: ElementRef;
  attachmentfrm : FormGroup;rows: number = 200;
  ProcedureId:any;searchForm: FormGroup;page: number = 1;
  userData:any[];pageNumber: number = 0;
  fileToUpload: File;FileName: string = "Choose file";
  listOfFiles: any[] = [];attachmenttypelist : any;
  rights:RightsModel;
 flag;fileUrl;dataSource:any[];
 selectionattachment:any[];pkey: number = 0;
 attachmentdataSource:any[];
 myFiles:string [] = [];PageTotal: any;
 fileList: File[] = []; 
 constructor(private fb: FormBuilder, private route: ActivatedRoute,private router: Router,private userManagementService: UserManagementService,
  private unitmasterService: UnitmasterService,public typemasterservice:TypemasterService, private swal: SwalToastService, private loader: NgxUiLoaderService,) { }
  ngOnDestroy() {
    $('#maintenanceProcedure').removeClass('active');
  }
  ngOnInit(): void {
    $('#maintenanceProcedure').addClass('active');
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined)
    {
     this.swal.infoPopUp("Your session has expired. please log in again to continue");
      this.router.navigateByUrl('/login');
    }
    this.ProcedureId =atob(this.route.snapshot.paramMap.get('id')!);

    this.maintenanceProcedureForm = this.fb.group({
      procedureId: [0],
      procedure: ['', [Validators.required]],
      procedureCode: ['', [Validators.required]],
      description: ['']
    });
    this.attachmentfrm = this.fb.group({
      attachmentId  : [0],      
      attachmentTypeId: ['',[Validators.required]],
      tableName: ['tblMaintenanceProcedure'],
      tablePkeyId: [''],
      pageName : ['Safety Maintenance Procedure'],  
      description: [''],
      attachment: [''],      
    });
this.loadRights();
    this.fillattachmenttype();
    //this. Updatedata(this.ProcedureId);
    this.getdatabyProcedure(this.ProcedureId);
    this.loadattachment(0);
    if (parseInt(this.ProcedureId) > 0) {
      this.Updatedata(this.ProcedureId);
      this.cancelEditComponent();
}
else
{
  this.editComponent();
}


  }
  get fm() { return this.maintenanceProcedureForm.controls };
  get afm() { return this.attachmentfrm.controls };
  loadRights(){
    this.userManagementService.checkAccessRight(moduleEnum.PMS,registerNavEnum.maintenanceProcedure).subscribe((response)=>{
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
  getdatabyProcedure(id) {
    this.unitmasterService.getMaintenanceProcedureById(id)
      .subscribe((response) => {
        if (response.status) {
          this.maintenanceProcedureForm.patchValue(response.data);
          this.pkey = response.data.procedureId;
        }
      },
        (error) => {

        });
  }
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
  Updatedata(id) {
    this.unitmasterService.getMaintenanceProcedureById(id)
      .subscribe((response) => {
        if (response.status) {
          this.maintenanceProcedureForm.patchValue(response.data);
          this.pkey = response.data.procedureId;
          this.cancelEditComponent();
        }
      },
        (error) => {
          console.log(error);
        });
  }
  loadattachment(status: number) {
    this.selectionattachment=[];
    this.afm.tablePkeyId.setValue(this.ProcedureId);
    this.unitmasterService.getmattachment(status,'Safety Maintenance Procedure',this.ProcedureId)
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
      if (this.ProcedureId > 0)
      this.maintenanceProcedureForm.controls.procedureId.setValue(this.ProcedureId);
      this.unitmasterService.addMaintenanceProcedure(form.value)
        .subscribe(res => {
          if (res.message == "data added") {
            this.ProcedureId = res.procedureId;
           
            this.swal.success('Added successfully.');
             this.loader.stop();
            this.cancelEditComponent();
          }
  
          else if (res.message == "updated") {
            this.swal.success('Data has been updated successfully.');
             this.loader.stop();
            this.cancelEditComponent();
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
      if(this.ProcedureId ==0 || this.ProcedureId==undefined)
      {
        this.swal.error('Please add (select) the SpareAssembly.');
        return;
      }
      if (this.myFiles.length === 0 && this.fileUrl==undefined){
        this.swal.error('Please add attachment.');
        return;
      }
      this.afm.tablePkeyId.setValue(this.ProcedureId);
      this.loader.start();
      const fmdata = new FormData();
      fmdata.append('data', JSON.stringify( this.attachmentfrm.value));
      if (this.fileToUpload != null) {
        this.myFiles.forEach((f) => fmdata.append('attachment', f));
     }
     
      this.unitmasterService.addattachment(fmdata)
        .subscribe(res => {
          if (res.message == "data added") {
           this.swal.success('Added successfully.');
           this.loader.stop();
           this.clearattachmentfrm();
           this.removeSelectedFile(0);
           this.loadattachment(0);
           this.myFiles.length === 0;
           this.fileInput.nativeElement.value = null;
          //this.router.navigateByUrl('/master/spareAssembly');
            // this.swal.success('Added successfully.');     
            // this.router.navigateByUrl('/master/spareAssembly');
          }
          else if (res.message == "updated") {
            this.swal.success('Data has been updated successfully.'); 
            this.loader.stop();
            this.clearattachmentfrm(); 
            this.loadattachment(0);       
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
        this.loader.stop();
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
              //this.myFiles = response.data.filename;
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
