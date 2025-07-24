import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { moduleEnum, pmsMasterNavEnum } from 'src/app/Pages/Shared/rights-enum';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { PmsgroupService } from 'src/app/services/pmsgroup.service';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { environment } from 'src/environments/environment';
import { NgxUiLoaderService } from 'ngx-ui-loader';
declare let Swal,$: any;
@Component({
  selector: 'app-add-store',
  templateUrl: './add-store.component.html',
  styleUrls: ['./add-store.component.css']
})
export class AddStoreComponent implements OnInit{
  flag; pkey: number = 0;
  status: number = 0;inventoryName: any;
  storeForm: FormGroup;
  attachmentfrm:FormGroup;
  StoreId: any = 0; isMultiSelectDisable: boolean;
  selection:any[];
  inventories: any;
  priorities: any;
  categories: any;
  positions: any;
  userData:any[];
  groups: any;
  unit: any; selected: any[];
  attachmentdataSource:any[];
  vesselDataSource:any[]; 
  attachmenttypelist : any; 
  fileList: File[] = [];myFiles:string [] = [];  FileName: string = "Choose file";
  selectionattachment:any[]; 
  rights:RightsModel;
    listOfFiles: any[] = [];  fileToUpload: File;fileUrl;
  attachTotal: any;
  pageNumber: number = 0;
  rows: number = 200;
    constructor(private fb: FormBuilder,private route: ActivatedRoute,
      private exportExcelService: ExportExcelService, private router: Router,private userManagementService: UserManagementService,
      private pmsService: PmsgroupService, private unitService: UnitmasterService, private typeService: TypemasterService,
      private swal: SwalToastService, private shipService: ShipmasterService, private loader: NgxUiLoaderService,) { }


      ngOnDestroy()
      {
        $('#stores').removeClass('active');  
      }
    ngOnInit(): void {
      const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined)
    {
     this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    }
      $('#stores').addClass('active');
      this.StoreId = atob(this.route.snapshot.paramMap.get('id')!);
      this.storeForm = this.fb.group({       
        storeId: [0],
        inventoryCode: ['', [Validators.required]],
        inventoryName: ['', [Validators.required]],
        inventoryTypeId: ['', [Validators.required]],
        groupId: [''],
        unit: [''],
        makerReference:[''],
        referenceCode1:[''],
        referenceCode2:[''],
        referenceCode3:[''],
        minimumLevel:[''],      
        capacity:[''],
        priorityId:[''],
        reOrderQty:[''],        
        categoryId:[''],
        partNo:[''],
        hazardous:[''],
        environmentlyCritical:[''],
        inactive:[''],
        tools:[''],
        instrument:[''],
        ffa:[''],
        lsa:[''],
        ppe:[''],
        autoReOrder:[''],
        accountCode:[''],
        costCenter:[''],
        asset:[''],
        assetCost:[''],
        description:[''],
        remarks:[''] ,
        material:['']    ,
        groupName: [''],
      });

      this.attachmentfrm = this.fb.group({
        attachmentLinkingId  : [0],      
        attachmentTypeId: ['',[Validators.required]],
        tableName: ['tblStoreMaster'],
        tablePkeyId: [this.StoreId],
        pageName : ['Store Master'],  
        description: [''],
        module: [''],     
        pageURL: ['addstore'],
      itemName: [this.inventoryName], 
      })
      this.loadPriority();
       this.loadInventoryType();
       this.loadGroup();
      this.loadCategory();
      this.loadRights();
this.loadunits();
      if (parseInt(this.StoreId) > 0) {
        
        this.UpdateStoreData(this.StoreId);
      }
      else
      {
      this.editComponent();
      }

      this.loadattachment(0);
      this.loadLinkedVessel();
      this.fillattachmenttype();
      
    }
    get fm() { return this.storeForm.controls };
    get atfm() { return this.attachmentfrm.controls };
    loadRights(){
      this.userManagementService.checkAccessRight(moduleEnum.PMS,pmsMasterNavEnum.stores).subscribe((response)=>{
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
   
    loadInventoryType() {
      this.unitService.getinventorydata(0)
        .subscribe((response) => {
          if (response.status) {
            this.inventoryName = this.fm.inventoryName.value;
            this.inventories = response.data;
          } else {
            this.inventories = [];
          }
        },
          (error) => {
            console.log(error);
          })
    }
    loadunits() {
      this.unitService.GetunitList(0)
        .subscribe((response) => {
          if (response.status) {
            this.unit = response.data;
          } else {
            this.unit = [];
          }
        },
          (error) => {
            console.log(error);
          })
    }
      
    loadGroup() {
      this.pmsService.GetPMSGroupdatas(0)
        .subscribe((response) => {
          if (response.status) {
            this.groups = response.data;
          } else {
            this.groups = [];
          }
        },
          (error) => {
            console.log(error);
          })
    }

  
    loadCategory() {
      this.typeService.GetcategoryList(0)
        .subscribe((response) => {
          if (response.status) {
            this.categories = response.data.filter(x => x.categoryType.toLowerCase() == 'component');
          } else {
            this.categories = [];
          }
        },
          (error) => {
            console.log(error);
          })
    }  
  
    loadPriority() {
      this.typeService.getPriorityList(0)
        .subscribe((response) => {
          if (response.status) {
            this.priorities = response.data;
            (document.getElementById('abc') as HTMLElement).focus();
          } else {
            this.priorities = [];
            (document.getElementById('abc') as HTMLElement).focus();
          }
        },
          (error) => {
            console.log(error);
          })
    }  

    onSubmit() {
      this.loader.start();
      const formData = new FormData();
      if (this.StoreId > 0)
        this.storeForm.controls.storeId.setValue(this.StoreId);
      formData.append('data', JSON.stringify(this.storeForm.value));
  
      this.pmsService.AddStoreMaster(formData)
        .subscribe(data => {
          this.inventoryName = this.fm.inventoryName.value;
          if (data.message == "data added") {
            this.swal.success('Added successfully.');
            this.loader.stop();
            this.StoreId = data.storeId;
           this.cancelEditComponent();
          }
  
          else if (data.message == "updated") {
            this.swal.success('Data has been updated successfully.');
            this.loader.stop();
            this.StoreId = data.storeId;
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
                (error) => {
        //  this.loader.stop();
        }
          }
        });
        this.loader.stop();
    }
  
    UpdateStoreData(id) {
      this.pmsService.GetStoreById(id)
        .subscribe((response) => {
          if (response.status) {
            this.storeForm.patchValue(response.data);
            this.cancelEditComponent();
            this.inventoryName = this.storeForm.controls.inventoryName.value;
            this.fm.groupName.setValue(response.data.group.groupName);
            
          }
        },
          (error) => {
  
          });
    } 

    loadattachment(status: number) {
      this.selectionattachment=[];
      this.pmsService.getattachmentLinging(status,'Store Master',this.StoreId)
        .subscribe(response => {
          this.inventoryName = this.fm.inventoryName.value;
          this.flag = status;
          this.attachmentdataSource = response.data;
          this.attachTotal = response.total;
          (document.getElementById('collapse3') as HTMLElement).classList.remove("show");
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
    getUserName(userId){
    var UserName =  this.userData.filter(x=>x.userId==userId);
    return UserName[0]?.firstName+' '+UserName[0]?.lastName;
    }
    
    loadLinkedVessel() {
      this.pmsService.getLinkedVessels(this.StoreId)
        .subscribe(response => {   
          this.vesselDataSource = response.data;
        });
    }

    CloseAttachmentCollapse(){
      this.attachmentfrm.reset()
      this.atfm.attachmentLinkingId.setValue(0);
      this.atfm.attachmentTypeId.setValue('');
      this.atfm.description.setValue('');
      (document.getElementById('collapse3') as HTMLElement).classList.remove("collapse");
      
      }
      
      submitattachmentfrm(form: any) {
       
        if(this.StoreId ==0)
        {
          this.swal.error('Firstly please add (select) the maintenance ');
          return;
        }
        // if (this.myFiles.length === 0){
        //   this.swal.error('Firstly please add attachment ');
        //   return;
        // }
        this.atfm.itemName.setValue(this.inventoryName);
        this.atfm.pageURL.setValue('addstore');
        this.atfm.tableName.setValue('tblStoreMaster');
        this.atfm.tablePkeyId.setValue(this.StoreId);
        this.atfm.pageName.setValue('Store Master');
        this.atfm.attachmentLinkingId.setValue(0);
        let formValues = form.value;
        formValues.maintenanceId = this.StoreId;

         this.loader.start();
        const fmdata = new FormData();
        fmdata.append('data', JSON.stringify(formValues));
      //   if (this.fileToUpload != null) {
      //     this.myFiles.forEach((f) => fmdata.append('attachment', f));
      //     //fmdata.append('attachment', this.myFiles);
      //  }
        this.pmsService.addattachmentLinking(fmdata)
          .subscribe(res => {
            if (res.message == "data added") {
              this.swal.success('Added successfully.'); 
              this.loader.stop();
              this.clearattachmentfrm(); this.loadattachment(0); 
              this.myFiles.length === 0;   
            }
            else if (res.message == "updated") {
              this.swal.success('Data has been updated successfully.');
              this.loader.stop();
              this.clearattachmentfrm(); this.loadattachment(0);  
              this.myFiles.length === 0;               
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
                //  this.loader.stop();
        }
            }
          });
          this.loader.stop();
      }
      clearattachmentfrm(){
      this.myFiles = [];this.listOfFiles= [];
      this.attachmentfrm.controls.attachmentTypeId.setValue('');
      this.attachmentfrm.controls.description.setValue('');
      (document.getElementById('collapse3') as HTMLElement).classList.add("collapse");
      (document.getElementById('collapse3') as HTMLElement).classList.remove("show");
      }
      Updatesttachment(id) {
        (document.getElementById('collapse3') as HTMLElement).classList.remove("collapse");
        (document.getElementById('collapse3') as HTMLElement).classList.add("show");
        this.pmsService.GetattachmentLinkingById(id)
          .subscribe((response) => {
            if (response.status) {
              this.attachmentfrm.patchValue(response.data);
             this.fileUrl = response.data.filePath;
              this.pkey = response.data.attachmentLinkingId;
            }
          },
            (error) => {
      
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
              var attachmentLinkings = numSelected.map(x => x.attachmentLinkingId).join(',');
              this.pmsService.archiveattachmentLinking(attachmentLinkings).subscribe(result => {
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
                var attachmentLinkings = numSelected.map(x => x.attachmentLinkingId).join(',');
              this.pmsService.UnArchiveattachmentLinking(attachmentLinkings).subscribe(result => {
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
        
        fillattachmenttype()
        {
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

        editComponent()
{
  this.isMultiSelectDisable=false;
  $("#tab1 :input").attr("disabled", false);
  $("#tab2 :input").attr("disabled", false);

  $("#btnSubmit").attr("disabled", false);
  $("#btnEdit").attr("disabled", false);

  $("#btnSubmit2").attr("disabled", false);
  $("#btnEdit2").attr("disabled", false);

  $("#btnSubmit").show();
  $("#btnEdit").hide();

  $("#btnSubmit2").show();
  $("#btnEdit2").hide();
}
cancelEditComponent()
{
  this.isMultiSelectDisable=true;
  $("#tab1 :input").attr("disabled", true);
  $("#tab2 :input").attr("disabled", true);

  $("#btnSubmit").attr("disabled", false);
  $("#btnEdit").attr("disabled", false);

  $("#btnSubmit2").attr("disabled", false);
  $("#btnEdit2").attr("disabled", false);

  $("#btnEdit").show();
  $("#btnSubmit").hide();

  
  $("#btnEdit2").show();
  $("#btnSubmit2").hide();
}
//#endregion
showAttachment(filePath) { 
  if (filePath.indexOf(".") !== -1) {
    window.open(environment.url+filePath);
  }
  else {
    this.swal.info('No attachment found');
  }
  $('.tooltip').remove();
}
onPageChangeAttach(event: any) {
  if (event == undefined) {

  }
  else {
  this.rows =  event.rows;
  this.pageNumber =  event.page;
  this.loadattachment(0);
  }
}

searchGroups($event: any) {
  this.pmsService.loadGroupsautodata($event.query).subscribe(
    (response) => {
      this.selected = response;
    }
  );
}

getEngPosts(event) {
  this.fm.groupId.setValue(event.pmsGroupId);
  this.storeForm.controls.groupId.setValue(event.pmsGroupId);
}
getLink(Id) {
  return `${btoa(Id)}`;
}

}
