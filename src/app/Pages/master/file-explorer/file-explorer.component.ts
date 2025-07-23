import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ExampleGroupFlatNode, FolderTree } from '../../Models/response-model';
import { Router, ActivatedRoute } from '@angular/router';
import { PmsgroupService } from 'src/app/services/pmsgroup.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { TreeNode } from 'primeng/api';
import { environment } from 'src/environments/environment';
import { NgxUiLoaderService } from 'ngx-ui-loader';
declare let Swal, $: any;
@Component({
  selector: 'app-file-explorer',
  templateUrl: './file-explorer.component.html',
  styleUrls: ['./file-explorer.component.css']
})
export class FileExplorerComponent implements OnInit{
  selectItems: string[] = [];
  selectedAttachments:any[];searchForm: FormGroup;
  attachmentForm: FormGroup;selectedIndex: number;
  parentSource: any;
  fConfigureId:any;dataSource:any[];
  LinkedItemsDataSource:any[];
  dataSourcePos:any[];
  vesselData:any;groupFrm: FormGroup;
  folderfm:FormGroup;departments: any;
  type:any;
  folderId:any;
  Selectedfoldername:any;dataSourceChild:any[];
  dataSpareSource:any[];
  public dataSourceTree: any; shipId: any; ComponentId: any; footPrint: any; activeNode: any;
  hasChild = (_: number, node: ExampleGroupFlatNode) => node.expandable;
  alldepartments: any;
  locationGroupId: any;
  positionId: any;
  site: any;
  isChecked: boolean=true;
  location: any;
  frequency: number = 0;
  version:number=0;
  responsibility:number=0;
  selection:any[];
  pkey: number = 0;
  fileConfigureform:FormGroup;
  SelectedFolderId:any;
  selectedFolderFileid:any;
  dropdownServiceSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
  selectedItems: string[] = [];
  dropdownList: { vesselId: number, vesselName: string }[] = [];
  selectvess
  operationalProcData: any;
  dataFileConfig:any[];
  fileToUpload:any;fileUrl;
  FileName: string = "Choose file";
    attachmentTypeId: any;
    folderName: any;
    isParent: boolean;
  ;myFiles:string [] = []; 
  fileList: File[] = [];
  listOfFiles: any[] = [];
  selectvessel: string[] = [];
    designationlist: any; 
    attachedfileNameExceptions :string="Choose file"
    attachmentFileExceptions:File;
    attachmentfrm : FormGroup;
    pageSize = 20; currentPage = 0; page: number = 1; pageTotal: number;
    constructor(private swal: SwalToastService, private router: Router, private route: ActivatedRoute,private pmsService: PmsgroupService, private fb: FormBuilder,private vesselManagementService: VesselManagementService,private userManagementService: UserManagementService, private loader: NgxUiLoaderService,
    ) { }

    ngOnInit(): void {
      this.selectedIndex=0;
   this.folderfm=this.fb.group
   ({
     folderId:[0],
     folderName:[''],
     parentFolderId:[''],
     isPeer:['']
   })
      this.searchForm = this.fb.group({
        pageNumber: [''],
        pageSize: [this.pageSize],
        status: ['0'],
      });
   
      this.attachmentForm = this.fb.group({
        folderFileId: [0],
        folderId: ['0'],
        attachmentTypeId: ['0'],    
        attachmentIds: [''],
      });
      
      this.fileConfigureform=this.fb.group({
       fileConfigureId:[0],
       formName:[''],
       folderFileId:['0'],
       responsibility:[''],
       vessels:[''],
       description:[''],
       frequency:[''],
       activeform:[''],
       activeTill:[''],
       version:['']   
   
      });
      this.dropdownServiceSetting = {
       singleSelection: false,
       idField: 'vesselId',
       textField: 'vesselName',
       selectAllText: 'Select All',
       unSelectAllText: 'UnSelect All',
       itemsShowLimit: 1,
       allowSearchFilter: true
     };
   
   
   // for attachment
     this.attachmentfrm = this.fb.group({
       attachmentId : [0],
       attachmentTypeId: ['',[Validators.required]],
       tableName: [''],
       tablePkeyId: [0],
       pageName : [''],
       description: [''],
       attachment: [''],
     });
   
     this.loadFolderTree();
     this.loadVessels();
     this.fillResponsibility();
    }
   
    get fm() { return this.folderfm.controls };
    get sfm() { return this.searchForm.controls };
    get atfm() { return this.attachmentfrm.controls };
    get fcfm(){return this.fileConfigureform.controls};



    loadFolderTree() {
      this.isParent = false;
      this.folderId = null;
      this.dataSource = [];
      this.dataSourcePos = [];
      this.dataSourceTree = [];   
        this.pmsService.getFolderTree()
          .subscribe((data: FolderTree[]) => {
            // this.bindData(data);
            this.dataSourceTree=this.transformData(data);
          });
    
    }
    transformData(data: FolderTree[]): TreeNode[] {
      // Your transformation logic here
      return data.map(node => {
        const treeNode: TreeNode = {
          
          label: node.folderName,
          data: {
            folderName: node.folderName,
            folderId: node.folderId,
            subFolder: node.subFolder,
          },
        };
        if (node.subFolder) { // Handle both object and array cases for subGroup
          if (typeof node.subFolder === 'object' && !Array.isArray(node.subFolder)) {
            treeNode.children = this.transformData(Object.values(node.subFolder));
          } else {
            treeNode.children = this.transformData(node.subFolder);
          }
        }
        return treeNode;
      });
    }
    openFolderModal() 
    {
      this.clear(); 
      this.clearfileConfigure();     
      this.LoadParentGroup();
      $("#addModal").modal('show');
      
    }
    
    closeModal() {
      this.isParent = false;
      $('#addModal').modal('hide');
    }
    onFolderLinking() {
      const numSelected = this.dataSourcePos.filter((val) => this.selectedAttachments?.includes(val));
      if (numSelected.length <= 0) {
        this.swal.error('There is no attachment type selected');
        return;
      }
      const formData = new FormData(); 
      this.attachmentForm.controls.folderId.setValue(this.folderId);
        this.attachmentForm.controls.folderFileId.setValue(0);
        this.attachmentForm.controls.attachmentTypeId.setValue(0);
        this.attachmentForm.controls.attachmentIds.setValue(numSelected.map(x => x.attachmentTypeId).join(','));
        formData.append('data', JSON.stringify(this.attachmentForm.value));
        this.pmsService.AddFolderFile(formData)
          .subscribe(data => {
            if (data.message == "data added") {
              this.swal.success('Added successfully.');
              this.clearAttachments();
              this.closeModalPos();
              this.GetFolderLinking(this.folderId, this.folderName, this.type);
            }
            else if (data.message == "updated") {
              this.swal.success('Data has been updated successfully.');
              this.clearAttachments();
              this.closeModalPos();
              this.GetFolderLinking(this.folderId, this.folderName,this.type);
            }
            else if (data.message == "duplicate") {
              this.swal.info('Data already exist. Please enter new data');
              this.GetFolderLinking(this.folderId,this.folderName, this.type);
            }
            else if (data.message == "not found") {
              this.swal.info('Data exist not exist');
              this.GetFolderLinking(this.folderId, this.folderName,this.type);
            }
            else {}
          });  
    }
    clear() {
      this.folderfm.reset();
      this.clearfileConfigure();
      this.folderfm.controls.folderId.setValue(0);
      (document.getElementById('abc') as HTMLElement).focus();
    }
    
    clearAttachments() {
      this.attachmentForm.reset();
      this.selectedAttachments=[];
    }
    GetFolderLinking(id,folderName,type) {
      this.selectedIndex=-1;
      this.clearfileConfigure();
      this.folderId=id;
      this.folderName=folderName;
      this.type=type;
      this.dataSourcePos = [];   
      this.pmsService.GetFolderFiles(id)
        .subscribe(response => {
          this.dataSource = response.data
        });   
    }  
  
    submitGroup() 
    {    
      this.loader.start();
       this.folderfm.controls.isPeer.setValue(this.isParent); 
       this.folderfm.controls.parentFolderId.setValue(this.folderId); 
       const formData = new FormData();  
       formData.append('data', JSON.stringify(this.folderfm.value));
  
         this.pmsService.addfileGroup(formData)   
           .subscribe(data => {
             if (data.message == "data added") {
               this.swal.success('Added successfully.');
               this.loader.stop();
               this.loadFolderTree();
               this.clear();
               this.closeModal();
             }
             else if (data.message == "updated") {
               this.swal.success('Data has been updated successfully.');
               this.loader.stop();
               this.clear();
               this.closeModal();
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
  
     removeFolder() { 
     
      if (this.folderId <= 0 || this.folderId == undefined || this.folderId == null) {
        this.swal.error('Please select folder');
      }
      else if (this.dataSource.length > 0) {
        this.swal.error('You cannot archive/remove this folder. Attachments types are added under this folder.')
      }
      else if (this.type =='Parent') {
        this.swal.error('You cannot archive/remove this parent folder.')
      }
      else {
        Swal.fire({
          title: 'Are you sure?',
          text: 'Do you want to remove this attachment type from this folder.',
          icon: 'warning',
          showCancelButton: true,
          confirmButtonText: 'Yes',
          cancelButtonText: 'No'
        }).then((result) => {
          if (result.value) {
  
            this.pmsService.RemoveFolder(this.folderId)
              .subscribe((response) => {
                if (response.status) {
                  this.swal.success('Folder is removed successfully.');
                  this.loadFolderTree();
                }
                else
                  this.swal.error('Error in data.')
              });
          }
        });
      }
  
    }


    openModalPos() {    
      if (this.folderId <= 0) {
        this.swal.info("Please select Folder to link attahment types.")
      }
      else {
        this.clearAttachments();
         this.Loadattachments();
        $("#addModalPos").modal('show');
      }
    }
    closeModalPos() {
      this.clear();
      // this.spareParts=[];   
      $("#addModalPos").modal('hide');
    }

    Loadattachments() {
      this.pmsService.AttachmentLink()
        .subscribe(response => {
          this.dataSourcePos = response.data;
        });
    }
  
    LoadParentGroup() {
      this.pmsService.getparentFolder()
        .subscribe((response) => {
          if (response.status) {
            this.parentSource = response.data;
          } else {
            this.parentSource = [];
          }
        },
          (error) => {
            console.log(error);
          })
    }
  
    //Remove groups only if no Child under it / No position added for it.
    
  
    archiveAttachmentLink(folderFileId) {
      
      Swal.fire({
        title: 'Are you sure?',
        text: 'Do you want to remove this attachment type from this folder.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes',
        cancelButtonText: 'No'
      }).then((result) => {
        if (result.value) {
          this.pmsService.RemoveFileLink(folderFileId)
            .subscribe((response) => {
              if (response.status) {
                this.swal.success('Folder attachment linking is removed successfully.');
                this.GetFolderLinking(this.folderId,this.folderName, this.type);
              }
              else
                this.swal.error('Error in data.')
            });
        }
      });
    }
    GetFileConfiguration(FolderFileId,FolderName, aTypeId)
    {
      this.attachmentTypeId=aTypeId;
     // this.selectedItems=[];
      this.selectedIndex=FolderFileId;
      this.clearfileConfigure();
      this.selectedFolderFileid = FolderFileId;
      this.Selectedfoldername=FolderName;
      this.GetFileConfigureById();
      this.GetLinkedItems(aTypeId);
      this.loadFileConfigure(FolderFileId);
    }
  
    GetLinkedItems(aTypeId)
    {
      this.pmsService.linkedItems(aTypeId)
      .subscribe((response) => {
        if (response.status) {
          this.LinkedItemsDataSource = response.data;
  
        }})
   }
  
   CreateURL(urlPath,tablePkeyId){
    this.router.navigateByUrl("/PMSmaster"+"/"+urlPath+"/"+tablePkeyId)
   }
  
    GetFileConfigureById()
    {
      this.pmsService.getFileConfigureById(this.selectedFolderFileid)
      .subscribe((response) => {
        if (response.status) {
          this.fConfigureId = response.data.fileConfigureId;
          this.fileConfigureform.patchValue(response.data);
          if (response.data.activeform != null && response.data.activeform != undefined)
            this.fileConfigureform.controls.activeform.setValue(response.data.activeform?.split("T")[0]);
          if(response.data.vessels!=null && response.data.vessels!=undefined){
            this.selectedItems=response.data.vessels?.split(',');
           }
         else
         this.selectedItems=[];
         var objVessel = [];
         this.selectItems = [];

         if (response.data.vessels != '' && response.data.vessels != null) {
          objVessel = response.data.vessels?.split(',')
          this.selectedItems = response.data.vessels?.split(',');
          objVessel.forEach((item) => {
            this.selectItems?.push(this.vesselData.filter(x => x.vesselId == item));
          })
          const merge1 = this.selectItems.flat(1);
          this.selectItems = merge1;
        }

            

     //this.downloadFile(this.fConfigureId);
  
  if (response.data.responsibility != null && response.data.responsibility != undefined)
  this.fileConfigureform.controls.responsibility.setValue(response.data.responsibility);
  
 
  
  
    }
      },
        (error) => {
  
        });
    }
  
    onSubmitfileConfigure(form:any)
    { 
   this.loader.start();
    this.fileConfigureform.controls.folderFileId.setValue(this.selectedFolderFileid);  
    const fmdata = new FormData();
    form.value.vessels = this.selectedItems.join(',');
      fmdata.append('data', JSON.stringify(form.value));
  
      if (this.fileToUpload != null)
      fmdata.append('file', this.fileToUpload, this.fileToUpload.name)
  
      this.pmsService.addFileConfigure(fmdata)   
      .subscribe(data => {
        if (data.message == "data added") {
          this.swal.success('Added successfully.');
          this.loader.stop();
          this.GetFileConfigureById();    
          this.loadFileConfigure(this.selectedFolderFileid);    
          this.closeModal();
          
        }
        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.loader.stop();
          this.GetFileConfigureById();
          this.loadFileConfigure(this.selectedFolderFileid);    
           this.closeModal();
        }
        else if (data.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
        }
        else if (data.message == "not found") {
          this.swal.info('Data exist not exist');
        }
  
        else if (data.message == "allready") {
          this.swal.info('Data already exist. Please ooo');
        }
        else {
        }  
        // this.clearfileConfigure();
      });
      this.loader.stop();
  
    }
    clearfileConfigure()
    {
      this.fileConfigureform.reset();
      this.fileConfigureform.controls.fileConfigureId.setValue(0);
    }
    loadVessels() {
      this.vesselManagementService.getVessels(0)
        .subscribe((response) => {
          if (response.status) {
            this.vesselData = response.data;
          } else {
            this.vesselData = [];
          }
        },
          (error) => {
            console.log(error);
          })
    }

    fillResponsibility() {
      this.userManagementService.getUserPostions(0)
        .subscribe(response => {
          if (response.status) {
            this.designationlist = response.data;
          } else {
            this.designationlist = [];
          }
        },
          (error) => {
            console.log(error);
          })
        }
    
        handleFileInput(event) {
          var file=event.files;
          this.fileToUpload = file.item(0);
        }
    
    
    onAttachmentFile(event) {
      if (event.target.files.length > 0) {
        const file = event.target.files[0];
        this.attachmentFileExceptions = file;
        // this.grmde.certification.setValue(file.name);
        this.attachedfileNameExceptions = file.name;
      } else {
        this.attachedfileNameExceptions = "Choose file...";
      }
    }


    //Download Previous Attached Template
downloadFile(fConfigureId) {
  this.pmsService.getFile(fConfigureId)
  .subscribe(response => {
    if (response.status) {

      if (response.data.filePath.indexOf(".") !== -1) {
        window.open(environment.url+response.data.filePath);
      }
      else {
        this.swal.info('No attachment found');
      }
      $('.tooltip').remove();

     // this.designationlist = response.data;
    } else {
     // this.designationlist = [];
    }
  },
    (error) => {
      console.log(error);
    })
  

  // if (this.attachmentdownloaddataSource.length > 0) {
  //   if (this.attachmentdownloaddataSource.filter(file => file.attachmentTypeName == fileType)[0] != null || this.attachmentdownloaddataSource.filter(file => file.attachmentTypeName == fileType)[0] != undefined) {
  //     var path = this.attachmentdownloaddataSource.filter(file => file.attachmentTypeName == fileType)[0].filePath;
  //     if (path != null || path != undefined) {
  //       var newLink = encodeURI('https://localhost:44360/Upload/ShipMaster/' + path)
  //       let link = document.createElement('a');
  //       // link.setAttribute('type', 'hidden');
  //       link.href = newLink;
  //       link.target = '_blank'
  //       document.body.appendChild(link);
  //       link.click();
  //       link.remove();
  //     }
  //     else {
  //       this.swal.error("File not found");
  //     }
  //   }
  //   else {
  //     this.swal.error("File not found");
  //   }
  // }
  // else {
  //   this.swal.error("File not found");
  // }
}
loadFileConfigure(FolderFileId){
  this.pmsService.GetFileConfigure(FolderFileId)
  .subscribe((response) => {
    if (response.status) {  
      this.dataFileConfig=response.data;
    } 
    else
    this.dataFileConfig=[];
  },
  (error) => {
    console.log(error);
  })
 // dataFileConfig

}
SetParent(event) {
  if (event.currentTarget.checked == true) {
    this.isParent = true;
  }
  else {
    this.isParent = false;
  }
}


// MultiSelect Dropdown

onOrderTypeDeSelect(event: any) {
  
  let rindex = this.selectedItems.findIndex(fileConfigureId => fileConfigureId == event.vesselId);
  if (rindex !== -1) {
    this.selectedItems.splice(rindex, 1)
  }
}

onOrderTypeDeSelectAll(event: any) {
  
  this.selectedItems.length = 0;
  // this.selectedCountries.splice(0, this.selectedCountries.length);
}
onSelectAll(event: any) {
    
  if (event)
    this.selectedItems = event.map((x: { vesselId: any; }) => x.vesselId);
}
onItemSelect(event: any) {
    
  let isSelect = event.vesselId;
  if (isSelect) {
    this.selectedItems.push(event.vesselId);
  }
}
}
