import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ExampleGroupFlatNode, FolderTree } from '../../Models/response-model';
import { RightsModel } from '../../Models/page-rights';
import { Router } from '@angular/router';
import { PmsgroupService } from 'src/app/services/pmsgroup.service';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { Keys } from '../../Shared/localKeys';
import { moduleEnum, pmsOverviewEnum } from '../../Shared/rights-enum';
import { environment } from 'src/environments/environment';
import { TreeNode } from 'primeng/api';
let $:any;
@Component({
  selector: 'app-file-explorer',
  templateUrl: './file-explorer.component.html',
  styleUrls: ['./file-explorer.component.css']
})
export class FileExplorerComponent implements OnInit{
  selectedIndex: number;
  parentSource: any;
  dataSource:any[]; selectedItems: string[] = [];
  dataSourcePos:any[];folderfm:FormGroup;
  type:any; public dataSourceTree: any;
  folderId:any;
  Selectedfoldername:any;
  selectedFolderFileid: number = 0;activeNode: any;
  hasChild = (_: number, node: ExampleGroupFlatNode) => node.expandable;
  dataSourcefile:any;
  rights:RightsModel; selectedAttachmenttypeId:any;
  attachmentdataSource:any[];
  constructor(private swal: SwalToastService,private shipService: ShipmasterService, private router: Router,private pmsService: PmsgroupService, private fb: FormBuilder,private userManagementService: UserManagementService
  ) { }

  ngOnInit(): void {
    $('#maintenanceForecast').removeClass('active');
    const userSession = localStorage.getItem(Keys.token);
      if (userSession == null || userSession == '' || userSession == undefined)
      {
       this.swal.infoPopUp("Your session has expired. please log in again to continue")
        this.router.navigateByUrl('/login');
      }
  
     this.selectedIndex=0;
  this.folderfm=this.fb.group
  ({
    folderId:[0],
    folderName:[''],
    parentFolderId:[''],
  })
  this.loadRights();
  
  this.loadFolderTree();
   }
  
   get fm() { return this.folderfm.controls };

   loadRights(){
    this.userManagementService.checkAccessRight(moduleEnum.PMS,pmsOverviewEnum.FileExplorer).subscribe((response)=>{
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

  loadFolderTree() {

    this.folderId = null;
    this.dataSource = [];
    this.dataSourcePos = [];
    this.dataSourceTree = [];   
      this.pmsService.getFolderTree()
        .subscribe((data: FolderTree[]) => {
          this.dataSourceTree=this.transformData(data);
          
        });
  
  }

  transformData(data: FolderTree[]): TreeNode[] {
    // Your transformation logic here
    return data.map(node => {
      const treeNode: TreeNode = {
        label: node.folderName,
        data: {
          folderId: node.folderId,
          folderName: node.folderName,
          subFolder: node.subFolder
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
  //Get positions
  GetFolderLinking(id,type,) {
    this.folderId=id;
    this.type=type;
    this.dataSourcePos = [];   
    this.pmsService.GetFolderFiles(id)
      .subscribe(response => {
        this.dataSource = response.data
        this.dataSourcefile=response.data
  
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


  GetFileConfiguration(FolderFileId,FolderName,attachmenttypeid)
  {
    this.selectedItems=[];
    // this.selectedIndex=FolderFileId;
    this.selectedAttachmenttypeId=attachmenttypeid;
    this.selectedFolderFileid = FolderFileId;
    this.Selectedfoldername=FolderName;
    this.loadattachment();
    
  }
//for back Div
  navigateBack() {
    this.selectedFolderFileid = 0;
  }



  loadattachment() {
    this.shipService.getattachmenttype( this.selectedAttachmenttypeId)
      .subscribe(response => {
        this.attachmentdataSource = response.data;
      });
  }




  DownloadFile(selectedAttachmenttypeId) {
    this.shipService.getFile(selectedAttachmenttypeId)
      .subscribe(response => {
        if (response.status && response.data.filePath) {
          const fileUrl = environment.apiurl + response.data.filePath;
          window.open(fileUrl);
        } else {
          this.swal.info('No attachment found');
        }
      },
      error => {
        console.error('Error downloading file:', error);
        this.swal.error('Error downloading file. Please try again.');
      });
  }
  
}
