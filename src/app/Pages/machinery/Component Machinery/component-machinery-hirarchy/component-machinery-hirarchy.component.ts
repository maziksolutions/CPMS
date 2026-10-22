import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { NgxUiLoaderService } from 'ngx-ui-loader/public-api';
import { TreeNode } from 'primeng/api/treenode';
import { DialogService } from 'primeng/dynamicdialog';
import { PaginatorState } from 'primeng/paginator/paginator.interface';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { TemplateTree } from 'src/app/Pages/Models/response-model';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { MachineryNavEnum, moduleEnum } from 'src/app/Pages/Shared/rights-enum';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { MachineryService } from 'src/app/services/machinery.service';
import { PMSHierarchyService } from 'src/app/services/pmshierarchy.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
declare let Swal: any, $: any;
@Component({
  selector: 'app-component-machinery-hirarchy',
  templateUrl: './component-machinery-hirarchy.component.html',
  styleUrls: ['./component-machinery-hirarchy.component.css'],
      providers: [DialogService]
})
export class ComponentMachineryHirarchyComponent implements OnInit{
ComponentId: any; searchForm: FormGroup;selection: any[];componentForm: FormGroup; 
  Id: any;  rows: number = 200;rights: RightsModel; dataSource: any[];currentPage = 0;
pageNumber: number = 0;  flag; PageTotal: number=0;vessels:any[]; firstGroupId: number;
first: number = 0;singleComponentWithVesselsForm: FormGroup;  targetLoc: string;pageTotal: number = 0;
ComponentName:string; pageSize = 200;activeMaker: any;public dataSourceTree: any;activeNode: any; Type: any;

  constructor(private fb: FormBuilder,
      private exportExcelService: ExportExcelService, private router: Router,
      private machineryService: MachineryService, private route: ActivatedRoute, public dialog: DialogService,
      private swal: SwalToastService,private pmsHierarchyService: PMSHierarchyService, private userManagementService: UserManagementService,private vesselManagementService: VesselManagementService) { }
ngOnDestroy() {
    $('#componentMachineryHirarchy').removeClass('active');
  }

  ngAfterViewInit() {
    setTimeout(() => {
      $('#componentMachineryHirarchy').addClass('active');
    }, 500)
  }
ngOnInit(): void {

const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    }
this.ComponentId = atob(this.route.snapshot.paramMap.get('id')!);
    this.Id = atob(this.route.snapshot.paramMap.get('id')!);


this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.pageSize],
      status: ['0'],
      componentId: ['0'],
      type: [''],
      keyword: [''],
      excel: [''],
      types: ['Hierarchy'],
      makerId: ['0']
    });

    this.loadTemplateTree('Default');
    this.loadComponentList('All','component')
this.loadRights();


}
  get sfm() { return this.searchForm.controls };
 loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, MachineryNavEnum.ComponentMachineryHirarchy).subscribe((response) => {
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
 CrearHierarchy() {

    this.activeNode = null;
    $('.treeDataClear').val('');
     this.loadTemplateTree('Default');
     this.loadComponentList('All','component')
  }
  loadTemplateTree(type) {
//  this.ngxUiLoaderService.start();
    if (type == 'NoCode') {
      $('#btnHide').hide();
      $('#btnShow').show();
      this.pmsHierarchyService.getTemplateTreeNew()
        .subscribe({
          next: (data: TemplateTree[]) => {
            this.activeMaker = data[0]["groupId"];
            this.searchForm.controls.type.setValue('group');
            this.searchForm.controls.componentId.setValue(data[0]["groupId"]);
            this.dataSourceTree = this.transformData(data);
            // this.ngxUiLoaderService.stop();
          },
          error: (err) => {
            console.log(err)
          }
        });
        
    }

else{
      $('#btnHide').show();
      $('#btnShow').hide();
      //this.pmsHierarchyService.getTemplateTreeNew()
        this.machineryService.getTemplateTreeBySPCentral(0)
        .subscribe({
          next: (data: TemplateTree[]) => {
            if (data.length > 0) {
              this.firstGroupId = data[0]["groupId"];
              this.activeMaker = data[0]["groupId"];

              this.searchForm.controls.type.setValue('group');
              this.searchForm.controls.componentId.setValue(data[0]["groupId"]);

              this.dataSourceTree = this.transformData(data);
              console.log(this.dataSourceTree)
              // this.ngxUiLoaderService.stop();
            }
            else {
              // this.ngxUiLoaderService.stop();
            }
          },
          error: err => {
            console.log(err)
            // this.ngxUiLoaderService.stop();
          }
        });
    }
  }
transformData(data: TemplateTree[]): TreeNode[] {
  if (!data || !Array.isArray(data)) {
    return [];
  }

  return data.map(node => {
    // Pehle children ko recursively transform karein (Multi-level N-depth tak apne aap jayega)
    let childNodes: TreeNode[] = [];

    if (node.subGroup) {
      if (typeof node.subGroup === 'object' && !Array.isArray(node.subGroup)) {
        childNodes = this.transformData(Object.values(node.subGroup));
      } else if (Array.isArray(node.subGroup) && node.subGroup.length > 0) {
        childNodes = this.transformData(node.subGroup);
      }
    }

    const treeNode: TreeNode = {
      label: node.groupName,
      data: {
        groupId: node.groupId,
        type: node.type,
        groupType: (node as any).groupType, // Optional: 'Group' | 'SubGroup' | 'Component' | 'SubComponent'
        groupName: node.groupName,
        subGroup: node.subGroup || [],
      },
      children: childNodes // Hamesha array rahega (empty [] ya filled)
    };

    return treeNode;
  });
}

loadComponentList(id, type) {
  // this.ngxUiLoaderService.start();

  this.pageTotal = 0;
  this.activeMaker = id;
  this.Type = type;
  this.sfm.componentId.setValue(id);
  this.sfm.type.setValue(type);
  this.sfm.pageNumber.setValue(this.currentPage);
  this.sfm.pageSize.setValue(this.pageSize);
  this.sfm.excel.setValue('False');
 this.machineryService.GetPmslist(this.searchForm.value)
    .subscribe({
      next: (response) => {
        if (response.status) {
          this.dataSource = response.data;
          this.pageTotal = response.total;
        } else {
          this.dataSource = [];
        }
        // this.ngxUiLoaderService.stop();
      },
      error: (err) => {
        console.error(err);
        this.dataSource = [];
        // this.ngxUiLoaderService.stop(); // ✅ ensures loader stops on error
      }
    });

  // this.FetchComponentData(null);
}

 getLink(Id) {
    return `${btoa(Id)}`;
  }


  addVersion(id){
const formData = new FormData();
this.componentForm.controls.macComponentId.setValue(id);
formData.append('data', JSON.stringify(this.componentForm.value));
  this.machineryService.AddComponentMachineryVersion(formData)
      .subscribe(data => {
        if (data.message == "updated") {
          this.swal.success('Version added successfully.');
          this.loadComponentList(this.sfm.componentId.value,this.sfm.type.value);
        }     
        else {
          (error) => {
            //  this.loader.stop();
          }
        }
      });
}
onPageChange(event: any) {
    if (event == undefined) {

    }
    else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loadComponentList(this.sfm.componentId.value,this.sfm.type.value);
    }
  }
   onChangePage(event: PaginatorState) {
        this.first = event.first ?? 0;
      }
}
