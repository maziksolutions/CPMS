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
  selector: 'app-add-spare',
  templateUrl: './add-spare.component.html',
  styleUrls: ['./add-spare.component.css']
})
export class AddSpareComponent implements OnInit{
  maintenanceSearchForm: FormGroup;
  componentSearchForm: FormGroup;page: number = 1;
  flag; pkey: number = 0;
  status: number = 0; 
  spareForm: FormGroup;
  inventoryName: any;userData:any[]; SpareId: any = 0;
  dataSource:any[];
  dataJobSource:any[]; isMultiSelectDisable: boolean;
  selection:any[];
  componentTypes: any;
  priorities: any;
  categories: any;
  positions: any;
  totalMaintenance:number;
  totalcomp:number;
  spareAssemblies: any; attachmentdataSource:any[]; attachmenttypelist : any;attachmentfrm : FormGroup;
  fileList: File[] = [];myFiles:string [] = [];  FileName: string = "Choose file";
  rights:RightsModel;
  selectionattachment:any[];
    listOfFiles: any[] = [];  fileToUpload: File;fileUrl;
    pageNumber: number = 0;

    rows: number = 200;
  attachTotal: any;
    constructor(private fb: FormBuilder, private route: ActivatedRoute,
      private exportExcelService: ExportExcelService, private router: Router,
      private pmsService: PmsgroupService, private unitService: UnitmasterService, private typeService: TypemasterService,private userManagementService: UserManagementService,
      private swal: SwalToastService, private shipService: ShipmasterService, private loader: NgxUiLoaderService) { }

      ngOnDestroy()
      {
        $('#spareparts').removeClass('active');  
      }
    ngOnInit(): void {
      const userSession = localStorage.getItem(Keys.token);
      if (userSession == null || userSession == '' || userSession == undefined)
      {
       this.swal.infoPopUp("Your session has expired. please log in again to continue")
        this.router.navigateByUrl('/login');
      }
      $('#spareparts').addClass('active');
      this.SpareId = atob(this.route.snapshot.paramMap.get('id')!);
      this.spareForm = this.fb.group({
        spareId: [0],
        inventoryCode: ['', [Validators.required]],
        inventoryName: ['', [Validators.required]],
        spareAssemblyId: ['', [Validators.required]],
        makerReference: [''],
        referenceCode1: [''],
        referenceCode2: [''],
        referenceCode3: [''],
        minimumLevel: ['', [Validators.required]],
        rob: ['0'],
        positionNo: [''],
        reservedQuantity: ['0'],
        capacity: [''],
        priorityId: [''],
        reOrderQty: ['', [Validators.required]],
        electronicCode: [''],
        categoryId: [''],
        partNo: [''],
        availableQty: ['0'],
        critical: [''],
        hazardous: [''],
        environmentlyCritical: [''],
        inactive: [''],
        tools: [''],
        instrument: [''],
        ffa: [''],
        lsa: [''],
        ppe: [''],
        autoReOrder: [''],
        accountCode: [''],
        costCenter: [''],
        asset: [''],
        assetCost:[''],
        material:[''],
        otherSpecification:['']
      });
      this.attachmentfrm = this.fb.group({
        attachmentLinkingId  : [0],
        attachmentTypeId: ['',[Validators.required]],
        tableName: ['tblSpareMaster'],
        tablePkeyId: [this.SpareId],
        pageName : ['Spare Master'],
        description: [''],
        module: [''],
        pageURL: ['addspare'],
        itemName: [this.inventoryName],
      });
      this.maintenanceSearchForm = this.fb.group({
        pageNumber: [''],
        pageSize: [this.rows],
        status: ['0'],
        keyword: [''],
        spareId:[this.SpareId]
      });
      this.componentSearchForm = this.fb.group({
        pageNumber: [''],
        pageSize: [this.rows],
        status: ['0'],
        keyword: [''],
        spareId:[this.SpareId]
      });
      this.loadPriority();
      // this.loadMaker();
      this.loadCategory();
      this.loadRights();
      this.loadSpareAssembly();
      if (parseInt(this.SpareId) > 0) {
        
        this.UpdateSpareData(this.SpareId);
        this.loadComponentSpare();
        this.loadLinkedJobs();
      } 
      else
      this.editComponent();
      
      this.loadattachment(0);this.fillattachmenttype();
    }
    get fm() { return this.spareForm.controls };
    get atfm() { return this.attachmentfrm.controls };
    get sfm() { return this.maintenanceSearchForm.controls };
    get cfm() { return this.componentSearchForm.controls };
    loadRights(){
      this.userManagementService.checkAccessRight(moduleEnum.PMS,pmsMasterNavEnum.spareparts).subscribe((response)=>{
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

    loadComponentSpare()
    {
      this.cfm.pageNumber.setValue(this.pageNumber);
      this.cfm.pageSize.setValue(this.rows)
      this.cfm.status.setValue(0);
    this.pmsService.GetComponentSpareListByDTO(this.componentSearchForm.value)
    .subscribe(response => {
      this.inventoryName = this.fm.inventoryName.value;
      this.dataSource = response.data;
      this.totalcomp = response.data.length; 
    });
    }

    filteredLinkedComponentData() {
      this.page = 1; this.pageNumber = 0;
      this.loadComponentSpare();
    }
    loadcomponentType() {
      this.unitService.getComponentTypes(0)
        .subscribe((response) => {
          if (response.status) {
            this.componentTypes = response.data;
          } else {
            this.componentTypes = [];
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
            this.categories = response.data.filter(x => x.categoryType.toLowerCase() == 'inventory');
          } else {
            this.categories = [];
          }
        },
          (error) => {
            console.log(error);
          })
    }
  
    loadSpareAssembly() {
      this.unitService.getspareAssemblys(0)
        .subscribe((response) => {
          if (response.status) {
            this.spareAssemblies = response.data;
          } else {
            this.spareAssemblies = [];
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
            this.priorities = response.data.filter(x=>x.priorityType=='Inventory');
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
      if (this.SpareId > 0)
        this.spareForm.controls.spareId.setValue(this.SpareId);
      formData.append('data', JSON.stringify(this.spareForm.value));
  
      this.pmsService.AddSpareMaster(formData)
        .subscribe(data => {
          this.inventoryName = this.fm.inventoryName.value;
          if (data.message == "data added") {
            this.swal.success('Added successfully.');
            this.loader.stop();
            this.SpareId = data.spareId;
            this.cancelEditComponent();
          }
  
          else if (data.message == "updated") {
            this.swal.success('Data has been updated successfully.');
             this.loader.stop();
            this.SpareId = data.spareId;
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
  
    UpdateSpareData(id) {
      this.pmsService.GetSpareById(id)
        .subscribe((response) => {
          if (response.status) {
            this.spareForm.patchValue(response.data);
            this.cancelEditComponent();
            this.inventoryName = this.spareForm.controls.inventoryName.value;
          }
        },
          (error) => {
  
          });
    }

    loadLinkedJobs()
    {
      this.sfm.pageNumber.setValue(this.pageNumber);
      this.sfm.pageSize.setValue(this.rows)
      this.sfm.status.setValue(0);
    this.pmsService.GetLinkedJobsByDTO(this.maintenanceSearchForm.value)
    .subscribe(response => {
      this.inventoryName = this.fm.inventoryName.value;
      this.dataJobSource = response.data;
      this.totalMaintenance = response.data.length; 
  
    });
    }
    filteredLinkedJobsData() {
      this.page = 1; this.pageNumber = 0;
      this.loadLinkedJobs();
    }
    loadattachment(status: number) {
      this.selectionattachment=[];
      this.pmsService.getattachmentLinging(status,'Spare Master',this.SpareId)
        .subscribe(response => {
          this.inventoryName = this.fm.inventoryName.value;
          this.flag = status;
          this.attachmentdataSource = response.data;
    this.attachTotal = response.total;
          this.CloseAttachmentCollapse();
          (document.getElementById('collapse3') as HTMLElement).classList.remove("show");
        });
        this.loadUser();
    }
    
    loadUser(){
      this.userManagementService.getLineManagers(0)
      .subscribe(response => {
        this.userData = response.data;
      });
    }
    getUserName(userId){
    var UserName =  this.userData.filter(x=>x.userId==userId);
    return UserName[0]?.firstName+' '+UserName[0]?.lastName;
    }
    submitattachmentfrm(form: any) {
      
      if(this.SpareId ==0)
      {
        this.swal.error('Firstly please add (select) the SparePart ');
        return;
      }
      this.atfm.itemName.setValue(this.inventoryName);
      this.atfm.pageURL.setValue('addspare');
      this.atfm.tableName.setValue('tblSpareMaster');
      this.atfm.tablePkeyId.setValue(this.SpareId);
      this.atfm.pageName.setValue('Spare Master');
      this.atfm.attachmentLinkingId.setValue(0);
      let formValues = form.value;
      formValues.maintenanceId = this.SpareId;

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
    
    CloseAttachmentCollapse(){
      this.attachmentfrm.reset();
      this.attachmentfrm.controls.attachmentLinkingId.setValue(0);
      this.attachmentfrm.controls.attachmentTypeId.setValue('');
    this.attachmentfrm.controls.description.setValue('');
    (document.getElementById('collapse3') as HTMLElement).classList.remove("show");
    (document.getElementById('collapse3') as HTMLElement).classList.add("collapse");
    
    }

    clearattachmentfrm(){
      this.myFiles = [];this.listOfFiles= [];
      this.attachmentfrm.controls.attachmentTypeId.setValue('');
      this.attachmentfrm.controls.description.setValue('');
      
      }
      Updatesttachment(id) {
        (document.getElementById('collapse3') as HTMLElement).classList.remove("collapse");
        (document.getElementById('collapse3') as HTMLElement).classList.add("show");
        this.pmsService.GetattachmentLinkingById(id)
          .subscribe((response) => {
            if (response.status) {
              this.attachmentfrm.patchValue(response.data);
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
  $("#btnSubmit").attr("dirty", false);
  $("#btnEdit").attr("disabled", false);

  $("#btnSubmit").show();
  $("#btnEdit").hide();
}
cancelEditComponent()
{
  this.isMultiSelectDisable=true;
  $("#tab1 :input").attr("disabled", true);
  $("#btnSubmit").attr("disabled", false);
  $("#btnEdit").attr("disabled", false);

  $("#btnEdit").show();
  $("#btnSubmit").hide();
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
  this.loadLinkedJobs();
  }
}
onPageChangeComp(event: any) {
  if (event == undefined) {

  }
  else {
  this.rows =  event.rows;
  this.pageNumber =  event.page;
  this.loadComponentSpare();
  }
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
getLink(Id) {
  return `${btoa(Id)}`;
}
}
