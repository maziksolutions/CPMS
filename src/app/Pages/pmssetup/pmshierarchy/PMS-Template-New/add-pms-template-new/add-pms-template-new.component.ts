import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { TreeNode } from 'primeng/api';
import { ExampleGroupFlatNode, TemplateTree } from 'src/app/Pages/Models/response-model';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { PMSHierarchyService } from 'src/app/services/pmshierarchy.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
declare let $: any;
@Component({
  selector: 'app-add-pms-template-new',
  templateUrl: './add-pms-template-new.component.html',
  styleUrls: ['./add-pms-template-new.component.css']
})
export class AddPmsTemplateNewComponent implements OnInit{
pmsTemplateForm: FormGroup; TemplateId:any;pmsGroupForm: FormGroup;
groups: any;selectionG: any[];dataSourceTree: any; filteredGroups: any[];
selection: any[];@ViewChild('searchInput2') searchInput2: ElementRef;pmsComponentForm: FormGroup;
components: any[];GroupId: any;@ViewChild('searchInput') searchInput: ElementRef;
 hasChild = (_: number, node: ExampleGroupFlatNode) => node.expandable;
 activeNode: any;
  constructor(private route: ActivatedRoute, private fb: FormBuilder, private userManagementService: UserManagementService,
    private pmsHierarchyService: PMSHierarchyService, private router: Router, private swal: SwalToastService,
    private loader: NgxUiLoaderService,) { }
 ngOnDestroy() {
    $('#pmsHierarchyNew').removeClass('active');
  }

   ngAfterViewInit() {
    setTimeout(() => {
      $('#pmsHierarchyNew').addClass('active');
    }, 500)
  }

  ngOnInit(): void {
    
const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    }

 this.TemplateId = atob(this.route.snapshot.paramMap.get('id')!);

this.pmsTemplateForm = this.fb.group({
      templateId: [0],
      templateCode: ['', [Validators.required]],
      templateName: ['', [Validators.required]]
    });

this.pmsGroupForm = this.fb.group({
      templateGroupId: [0],
      templateId: [''],
      groupId: ['0'],
      groupIds: ['']
    });

  this.pmsComponentForm = this.fb.group({
      templateComponentId: [0],
      templateId: [''],
      groupId: [''],
      componentId: ['0'],
      componentIds: ['']
    });
if (parseInt(this.TemplateId) > 0) {
      this.Updatedata(this.TemplateId);
      this.loadTemplateTree()
    }
    this.loadGroup();
  }

get pmsgpfm() { return this.pmsGroupForm.controls };
get pmscpfm() { return this.pmsComponentForm.controls };

Updatedata(id) {
    this.pmsHierarchyService.getTemplateByIdNew(id)
      .subscribe((response) => {
        if (response.status) {
          this.pmsTemplateForm.patchValue(response.data);
          this.TemplateId = response.data.templateId;
        }
      },
        (error) => {

        });
  }



onSubmit(form: any) {
    this.loader.start();
    this.pmsHierarchyService.addPMSTemplateNew(form.value)
      .subscribe(data => {
        if (data.message == "data added") {
          this.swal.success('Added successfully.');
          this.loader.stop();
          // this.clear();
          // this.loadata(0);
        }
        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.loader.stop();
          // this.clear();
          // this.loaddata(0);
        }
        else if (data.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
          this.loader.stop();
          // this.loaddata(0);
        }
        else if (data.message == "not found") {
          this.swal.info('Data exist not exist');
          this.loader.stop();
          // this.loaddata(0);
        }
        else {

          (error) => {
            //  this.loader.stop();
          }

        }
      });
    this.loader.stop();
  }

loadGroup() {
  this.selectionG = [];
    this.pmsHierarchyService.getPMSGroup()
      .subscribe(response => {
        this.groups = response.data;
         this.filteredGroups = response.data;

      });
  }

onGroupAdd() {
    const numSelected = this.groups.filter((val) => this.selectionG?.includes(val));
    if (numSelected.length <= 0) {
      this.swal.error('There is no group selected');
      return;
    }
    const formData = new FormData();
    if (this.TemplateId > 0) {
      this.pmsGroupForm.controls.templateId.setValue(this.TemplateId);
      this.pmsGroupForm.controls.groupIds.setValue(numSelected.map(x => x.pmsGroupId).join(','));
      formData.append('data', JSON.stringify(this.pmsGroupForm.value));
      this.pmsHierarchyService.AddTemplateGroupNew(formData)
        .subscribe(data => {
          if (data.message == "data added") {
            this.swal.success('Added successfully.');
            // this.clear();
            // this.closeModal();
            this.loadGroup();
            this.loadTemplateTree()
          }
          else if (data.message == "updated") {
            this.swal.success('Data has been updated successfully.');
            // this.clear();
            // this.closeModal();
            // this.loadComponentSpare(0);
          }
          else if (data.message == "duplicate") {
            this.swal.info('Data already exist. Please enter new data');
            // this.loadComponentSpare(0);
          }
          else if (data.message == "not found") {
            this.swal.info('Data exist not exist');
            // this.loadComponentSpare(0);
          }
          else {

          }
        });
    }
  }

 loadTemplateTree() {
    this.pmsHierarchyService.getTemplateTreeNew()
      .subscribe((data: TemplateTree[]) => {
        this.dataSourceTree = this.transformData(data);
        console.log(this.dataSourceTree)
      });
  }

    transformData(data: TemplateTree[]): TreeNode[] {
      // Your transformation logic here
      return data.map(node => {
        const treeNode: TreeNode = {
  
          label: node.groupName,
          data: {
            groupId: node.groupId,
            type: node.type,
            groupName: node.groupName,
            subGroup: node.subGroup,
          },
        };
        if (node.subGroup) { // Handle both object and array cases for subGroup
          if (typeof node.subGroup === 'object' && !Array.isArray(node.subGroup)) {
            treeNode.children = this.transformData(Object.values(node.subGroup));
          } else {
            treeNode.children = this.transformData(node.subGroup);
          }
        }
        return treeNode;
      });
    }
    
  applyFilterGroup(filterValue: string) {
    if (filterValue.length > 0) {
      filterValue = filterValue.trim();
      filterValue = filterValue.toUpperCase();
      this.groups = this.filteredGroups.filter(x => (x.groupCode.includes(filterValue) || x.groupName.includes(filterValue)));
    }
    this.selection = [];
    this.selectionG = [];
  }

clearSearchInput2() {
    this.searchInput2.nativeElement.value = '';
    this.applyFilterComponent(this.searchInput2.nativeElement.value);
    this.groups = this.filteredGroups;
  }
applyFilterComponent(filterValue: string) {
    filterValue = filterValue.trim();
    filterValue = filterValue.toUpperCase();
    this.selection = [];
    this.selectionG = [];
  }

onComponentAdd() {
    const numSelected = this.components.filter((val) => this.selection?.includes(val));

    if (numSelected.length <= 0) {
      this.swal.error('There is no group selected');
      return;
    }
    const formData = new FormData();
    if (this.TemplateId > 0) {
      this.pmsComponentForm.controls.templateId.setValue(this.TemplateId);
      this.pmsComponentForm.controls.groupId.setValue(this.GroupId);
      this.pmsComponentForm.controls.componentIds.setValue(numSelected.map(x => x.libComponentId).join(','));
      formData.append('data', JSON.stringify(this.pmsComponentForm.value));
      this.pmsHierarchyService.AddTemplateComponentNew(formData)
        .subscribe(data => {
          if (data.message == "data added") {
            this.swal.success('Added successfully.');
            // this.clear();
            // this.closeModal();
            this.loadComponent();
            this.loadTemplateTree();
          }
          else if (data.message == "updated") {
            this.swal.success('Data has been updated successfully.');
            // this.clear();
            // this.closeModal();
            // this.loadComponentSpare(0);
          }
          else if (data.message == "duplicate") {
            this.swal.info('Data already exist. Please enter new data');
            // this.loadComponentSpare(0);
          }
          else if (data.message == "not found") {
            this.swal.info('Data exist not exist');
            // this.loadComponentSpare(0);
          }
          else {

          }
        });
    }
  }
loadComponent() {
    this.selection = [];
    this.pmsHierarchyService.getPMSComponentNew()
      .subscribe(response => {
        this.components = response.data;
      });
  }
LinkComponents(groupId) {
    this.GroupId = groupId;
    $("#tab1").removeClass('active show');
    $("#tab2").addClass('active show');

    $("#tb1").removeClass('active');
    $("#tb2").addClass('active');
    this.loadComponent();
  }
clearSearchInput() {
    this.searchInput.nativeElement.value = '';
    this.applyFilterComponent(this.searchInput.nativeElement.value);
  }
deleteNode(node: any, rowData: any) {
  console.log('Delete', rowData);
 this.UnlinkData(rowData.groupId);
}

UnlinkData(groupId){
 this.pmsHierarchyService.UnLinkHirarchyComponent(groupId)
      .subscribe(response => {
          this.swal.success('Component unlinked Successfully.');
          this.loadComponent();
          this.loadTemplateTree();
      });
}

closeMoveModal(){
  $("#addMoveModal").modal('hide');
  $(".active-node").removeClass("active-node");
  
}
}
