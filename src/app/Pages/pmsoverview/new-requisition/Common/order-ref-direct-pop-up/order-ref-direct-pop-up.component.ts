import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, isFormArray } from '@angular/forms';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { LazyLoadEvent, TreeNode, TreeTableNode } from 'primeng/api';
import { DialogService, DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { Table } from 'primeng/table';
import { TreeTable } from 'primeng/treetable';
import { ComponentTemplateTree, GroupTemplateTree } from 'src/app/Pages/Models/response-model';
import { StoreLinkedGroupsModel } from 'src/app/Pages/Models/storeLinkedGroupsModel';
import { LoaderService } from 'src/app/services/Loader.service';
import { RequisitionService } from 'src/app/services/requisition.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { environment } from 'src/environments/environment';

let dialogRef: DynamicDialogRef; declare let Swal;
interface PageEvent {
  first: number;
  rows: number;
  page: number;
  pageCount: number;
}
@Component({
  selector: 'app-order-ref-direct-pop-up',
  templateUrl: './order-ref-direct-pop-up.component.html',
  styleUrls: ['./order-ref-direct-pop-up.component.css']
})
export class OrderRefDirectPopUpComponent implements OnInit {
  @ViewChild('dt1') dt1: TreeTable; @ViewChild('dt2') dt2: TreeTable; searchTermComponent: string = ''; searchTermGroup: string = '';
  searchTermItem: string = '';
  orderType: string; ComponentType: string; orderTypeId: number; selectedCartItems: any; pageSizeOptions: number[] = [20, 50, 100];
  pageSize: number = 20; currentPage: number = 1; pageTotal: number = 0; totalRecords: number = 0; filteredData: any[] = [];
  vesselId: any; loading = false; selectedItems: any; selectedGroupNodes: TreeTableNode<GroupTemplateTree>[] = [];
  dataSourceTree: TreeTableNode<ComponentTemplateTree>[] | undefined; cols: any[]; selectedNodes: TreeTableNode<ComponentTemplateTree>[] = [];
  groupTreeDatasource: TreeTableNode<GroupTemplateTree>[] | undefined; groupCols: any[];
  private apiCalled = false; matchingAccountCodes: string[] = []; selectedComponentIds: number[] = []; selectedAccountCode: string[] = [];
  selectedComponentName: string[] = []; displayValue: string = ''; saveValue: string = ''; savedComponentIds: number[] = [];

  selectedGroupIds: number[] = []; savedGroupIds: number[] = []; selectedGroupName: string[] = []; savedIds: string = '';
  groupTableDataSource: any[]; selectedGroupTypes: any[] = []; storeItemDataSource: any[];
  selectedStoreItems: any[] = []; spareItemDataSource: any[]; selectedSpareItems: any[] = [];
  currentSparePage: number = 1; sparePageTotal: number = 0; searchForm: FormGroup; targetLoc: any;
  rows: number = 20; selectedComIds: any; selectedGrpIds: any; selectedGroups: any; savedGrpIds: number[] = [];
  HighlightComIds: any; anyErrorMsg: string = ''; FilterComponentTree: ComponentTemplateTree[]; selectedAccount: any;
  itemData: any[] = []; selectedAccountCodeList: any[] = []; fullData: any[]; private scrollPosition: number = 10;
  templateId: any; TemplateItemSearchForm: FormGroup; itemsDatasource: any[] = []; selectedTemplate: any[] = []; template: any;

  constructor(public ref: DynamicDialogRef, public config: DynamicDialogConfig, private reqService: RequisitionService,
    private fb: FormBuilder, private swal: SwalToastService, private cdr: ChangeDetectorRef, private ngxUiLoaderService: NgxUiLoaderService,
    private loaderService: LoaderService) { }

  ngOnInit(): void {
    this.targetLoc = environment.location;
    const data = this.config.data
    this.savedIds = data.savedIds
    if (this.savedIds !== null && this.savedIds !== '') {
      if (data.componentType === 'Component' || data.componentType === 'Spare')
        this.savedComponentIds = this.savedIds.split(',').map(id => parseInt(id.trim(), 10))
      else {
        this.savedGroupIds = this.savedIds.split(',').map(id => parseInt(id.trim(), 10))
      }
    }
    this.vesselId = parseInt(data.vesselId)
    this.orderType = data.orderType;
    this.orderTypeId = data.orderTypeId
    this.ComponentType = data.componentType;
    if (data.selectedComponentIds)
      this.selectedComIds = data.selectedComponentIds.split(',').map(id => parseInt(id.trim(), 10));
    if (data.selectedGrpId)
      this.selectedGrpIds = data.selectedGrpId.split(',').map(id => parseInt(id.trim(), 10));
    if (this.ComponentType === 'Component') {
      this.loaderService.setLoadingStatus(true);
      this.HighlightComIds = data.selectedComIds
      if (this.orderType !== 'Service')
        this.itemData = data.selectedItems

      this.reqService.getTemplateTreeBySP(this.vesselId).subscribe({
        next: (treeData: ComponentTemplateTree[]) => {
          this.selectedAccountCodeList = []
          this.FilterComponentTree = treeData;
          this.loaderService.setLoadingStatus(false);
          this.dataSourceTree = this.transformData(treeData, this.selectedComIds);
          if (this.selectedAccountCodeList.length > 0) {
            const firstAccountCode = this.selectedAccountCodeList.find(ac => ac != null);
            if (firstAccountCode !== undefined) {
              this.loadAccountCodes(firstAccountCode, this.selectedAccountCodeList)
            }
          }
        },
        error: (error: any) => {
          console.error('Error fetching tree data:', error);
        }
      });

    }

    this.searchForm = this.fb.group({
      shipId: this.vesselId,
      pageNumber: ['0'],
      pageSize: [100],
      status: ['0'],
      keyword: ['']
    });
    this.TemplateItemSearchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      reqId: []
    });

    if (this.ComponentType === 'Spare') {
      this.spareItemDataSource = data.spareTableData
      this.fullData = data.spareTableData;
      this.updatePagination(data.spareTableData);
      if (data.selectedAccountCode) {
        const acctCode = data.selectedAccountCode.split(', ')
        if (acctCode.length > 0) {
          const firstAccountCode = parseInt(acctCode[0].trim(), 10);
          if (!isNaN(firstAccountCode)) {
            this.loadAccountCodes(firstAccountCode, this.selectedAccountCode);
          }
        }
      }
    }

    if (this.ComponentType === 'Store') {
      this.storeItemDataSource = data.storeTableData
      this.fullData = data.storeTableData;
      this.updatePagination(this.storeItemDataSource);
      if (data.selectedAccountCode) {
        const acctCode = data.selectedAccountCode.split(', ')
        if (acctCode.length > 0) {
          const firstAccountCode = parseInt(acctCode[0].trim(), 10);
          if (!isNaN(firstAccountCode)) {
            this.loadAccountCodes(firstAccountCode, this.selectedAccountCode);
          }
        }
      }
    }

    // this.selectedCartItems = data.selectedCartItems    
    if (this.ComponentType === 'Group') {
      this.selectedGroups = data.selectedGroups
      this.loaderService.setLoadingStatus(true);

      this.reqService.getGroupTemplateTreeBySP().subscribe({
        next: (treeData: GroupTemplateTree[]) => {
          this.selectedAccountCodeList = []
          this.loaderService.setLoadingStatus(false);
          this.groupTableDataSource = this.transformGroupData(treeData, this.selectedGrpIds);
          if (this.selectedAccountCodeList.length > 0) {
            const firstAccountCode = this.selectedAccountCodeList.find(ac => ac != null);
            if (firstAccountCode !== undefined) {
              this.loadAccountCodes(firstAccountCode, this.selectedAccountCodeList)
            }
          }
        },
        error: (error: any) => {
          console.error('Error fetching tree data:', error);
          this.loaderService.setLoadingStatus(false);
        }
      });
    }
    if (this.ComponentType === 'Template') {
      this.templateId = data.templateId
      this.template = data.template
      if (this.templateId) {
        this.loadTemplateItem(this.templateId)
      }
    }
    if (this.spareItemDataSource && this.selectedCartItems) {
      this.spareItemDataSource = this.spareItemDataSource.filter(spare => {
        // Check if the spare item's ID exists in the selectedSpares array
        const isSelected = this.selectedCartItems.some(selectedSpare => selectedSpare.spareId === spare.shipSpareId);
        // Return true if the item is not selected, false otherwise
        return !isSelected;
      });
    }
  }
  get sfm() { return this.searchForm.controls };
  get Tsfm() { return this.TemplateItemSearchForm.controls };

  onBeforeExpand(event: any) {

    const treeTableEl = document.querySelector('.p-treetable-scrollable-body') as HTMLElement;
    if (treeTableEl) {
      this.scrollPosition = treeTableEl.scrollTop;
    }
  }
  onAfterExpand(event: any) {

    setTimeout(() => {

      const treeTableEl = document.querySelector('.p-treetable-scrollable-body') as HTMLElement;
      if (treeTableEl) {
        treeTableEl.scrollTop = this.scrollPosition;
      }
    }, 100); // Slight delay to let rendering settle
  }
  spareItemSearch(query: string) {
    const lowerTerm = query.toLowerCase();
    if (this.ComponentType === 'Store') {
      const filtered = this.fullData.filter(item =>
        item?.inventoryName?.toLowerCase().includes(lowerTerm) ||
        item?.group?.groupName?.toLowerCase().includes(lowerTerm) ||
        (item?.inventoryCode?.toString() ?? '').toLowerCase().includes(lowerTerm) ||
        (item?.requiredQuantity?.toString() ?? '').toLowerCase().includes(lowerTerm) ||
        (item?.minimumLevel?.toString() ?? '').toLowerCase().includes(lowerTerm)
      )
      this.updatePagination(filtered);
    } if (this.ComponentType === 'Spare') {
      const filtered = this.fullData.filter(item =>
        item?.inventoryName?.toLowerCase().includes(lowerTerm) ||
        item?.shipComponentName?.toLowerCase().includes(lowerTerm) ||
        (item?.inventoryCode?.toString() ?? '').toLowerCase().includes(lowerTerm) ||
        (item?.requiredQuantity?.toString() ?? '').toLowerCase().includes(lowerTerm) ||
        (item?.minimumLevel?.toString() ?? '').toLowerCase().includes(lowerTerm) ||
        (item?.spareAssembly?.drawingNo?.toString() ?? '').toLowerCase().includes(lowerTerm) ||
        (item?.partNo?.toString() ?? '').toLowerCase().includes(lowerTerm)
      )
      this.updatePagination(filtered);
    } else {
      const filtered = this.fullData.filter(item =>
        item?.itemName?.toLowerCase().includes(lowerTerm) ||
        item?.groupName?.toLowerCase().includes(lowerTerm) ||
        (item?.unit?.toString() ?? '').toLowerCase().includes(lowerTerm) ||
        (item?.reqQty?.toString() ?? '').toLowerCase().includes(lowerTerm) ||
        (item?.partNo?.toString() ?? '').toLowerCase().includes(lowerTerm)
      )
      this.updatePagination(filtered);
    }
  }
  updatePagination(data: any[]) {

    this.filteredData = data;
    this.totalRecords = data.length;
    this.pageTotal = Math.ceil(this.totalRecords / this.pageSize);
    this.currentPage = 1;
    this.paginateData();
  }

  get showingFrom(): number {
    return (this.currentPage - 1) * this.pageSize + 1;
  }
  get showingTo(): number {
    const to = this.currentPage * this.pageSize;
    return to > this.totalRecords ? this.totalRecords : to;
  }
  paginateData() {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    const pagedData = this.filteredData.slice(start, end);

    if (this.ComponentType === 'Spare') {
      this.spareItemDataSource = pagedData;
    } else if (this.ComponentType === 'Store') {
      this.storeItemDataSource = pagedData;
    } else if (this.ComponentType === 'Template') {
      this.itemsDatasource = pagedData;
    }
  }
  onPageSizeChange() {
    this.currentPage = 1;
    this.pageTotal = Math.ceil(this.totalRecords / this.pageSize);
    this.paginateData();
  }
  firstPage() {
    this.currentPage = 1; // Set current page to 1
    this.paginateData();
  }
  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.paginateData();
    }
  }
  nextPage() {
    if (this.currentPage < this.pageTotal) {
      this.currentPage++;
      this.paginateData();
    }
  }
  lastPage() {
    this.currentPage = this.pageTotal;
    this.paginateData();
  }
  formatPageNumber(currentPage: number, pageTotal: number): number {
    return pageTotal === 0 ? 0 : currentPage;
  }
  clearSearch() {
    if (this.ComponentType === 'Component') {
      this.searchTermComponent = '';
      this.dt1?.filterGlobal('', 'contains');
    } else if (this.ComponentType === 'Group') {
      this.searchTermGroup = '';
      this.dt2?.filterGlobal('', 'contains');
    } else if (['Store', 'Spare', 'Template'].includes(this.ComponentType)) {
      this.searchTermItem = '';
      this.spareItemSearch('');
    }
  }

  loadGroupsComponent() {
    if (this.vesselId) {
      this.searchForm.patchValue({ shipId: this.vesselId })
      const request = new StoreLinkedGroupsModel(
        this.searchForm.value.shipId,
        this.searchForm.value.keyword,
        this.searchForm.value.pageNumber,
        this.searchForm.value.pageSize
      );
      this.reqService.GetStoreByShipId(request).subscribe(res => {
        this.groupTableDataSource = [];
        this.groupTableDataSource = res.data
        this.pageTotal = Math.ceil(res.total / request.PageSize);
        // this.groupTableDataSource.sort = this.sort;
        // this.groupTableDataSource.paginator = this.paginator;
      })
    }
  }

  //#region Component Hierarchy
  isComponentHighlighted(node: ComponentTemplateTree, HighlightComIds?: any[]): boolean {
    if (HighlightComIds && this.checkCombination(HighlightComIds, node.groupId, node.type)) {
      return true;
    }
    if (node.subGroup) {
      for (const subNode of Object.values(node.subGroup)) {
        if (this.isComponentHighlighted(subNode, HighlightComIds)) {
          return true;
        }
      }
    }

    return false;
  }

  checkCombination(array, item1, item2) {
    for (let i = 0; i < array.length; i++) {

      if (array[i].item1 == item1 && array[i].item2 == item2) {
        return true;
      }
    }
    return false;
  }

  filterCombinationCom(array, node) {
    if (!array.some(item => item.item1 === node.groupId)) {
      this.selectedComponentIds.push(node.groupId);
      this.selectedComponentName.push(node.groupName);
      this.selectedAccountCode.push(node.componentAccountCode);
    } else {
      for (let i = 0; i < array.length; i++) {
        if ((array[i].item1 === node.groupId) && ('Component' === node.type || 'SubComponent' === node.type)) {

          this.selectedComponentIds.push(node.groupId);
          this.selectedComponentName.push(node.groupName);
          this.selectedAccountCode.push(node.componentAccountCode);
          return true;
        }
      }
    }
    return false;
  }

  isSelected(node: any): boolean {
    return this.selectedNodes.includes(node);
  }

  transformData(data: ComponentTemplateTree[], selectedComIds?: number[]): TreeNode[] {

    // Your transformation logic here
    return data.map(node => {
      let isSelected: boolean = false
      if (selectedComIds)
        isSelected = selectedComIds?.includes(node.groupId);

      const isParentHighlighted = this.isComponentHighlighted(node, this.HighlightComIds);

      const treeNode: TreeNode = {
        label: node.groupName,
        leaf: node.type === "Group",
        data: {
          groupId: node.groupId,
          groupName: node.groupName,
          groupAccountCode: node.groupAccountCode,
          componentAccountCode: node.componentAccountCode,
          type: node.type,
          subGroup: node.subGroup,
          isSelected: isSelected
        },
        children: [],
        selectable: isParentHighlighted == true ? isParentHighlighted : isSelected

        // selectable: node.type === 'Component' ? isSelected : false
      };

      if (node.subGroup) { // Handle both object and array cases for subGroup
        if (typeof node.subGroup === 'object' && !Array.isArray(node.subGroup)) {
          treeNode.children = this.transformData(Object.values(node.subGroup), selectedComIds);
        } else {
          treeNode.children = this.transformData(node.subGroup, selectedComIds);
        }
      }

      this.restoreSelection(treeNode);

      return treeNode;
    });
  }


  shouldDisableCheckbox(node: any): boolean {

    if (node.node.selectable === true) {
      const type = node.node.data.type;
      if (type === 'Component') {
        const subGroup = node.node.data.subGroup;
        for (let i = 0; i < subGroup.length; i++) {
          const groupNameSuffix = subGroup[i].groupName.split('-')[1].trim().toLowerCase();
          const componentNameExists = this.itemData.some(item =>
            item.componentName.split(',').map(name => name.trim()).includes(groupNameSuffix)
          );

          if (componentNameExists) {
            return true;
          }
        }
      } else if (type === 'SubComponent') {
        const groupNameSuffix = node.node.data.groupName.split('-')[1].trim().toLowerCase();
        const componentNameExists = this.itemData.some(item =>
          item.componentName.split(',').map(name => name.trim()).includes(groupNameSuffix)
        );
        if (componentNameExists) {
          return true;
        }
      }
    }

    return false;
  }

  restoreSelection(data: any): void {
    if (data.selectable) {
      const accountCode = data.data.groupAccountCode || data.data.componentAccountCode;
      if (accountCode) {
        this.selectedAccountCodeList.push(accountCode)
        this.selectedComponent(data.data, true)
      } else {
        this.selectedComponent(data.data, true)
      }
    }
  }

  private selectedComponent(node: any, addToSelection: boolean) {
    if (addToSelection) {
      this.selectedComponentIds.push(node.groupId);
      this.selectedComponentName.push(node.groupName);
      this.selectedAccountCode.push(node.componentAccountCode);
      this.selectedNodes.push(node);
    } else {
      const index = this.selectedComponentName.indexOf(node.groupName);
      if (index !== -1) {
        this.selectedComponentIds.splice(index, 1);
        this.selectedComponentName.splice(index, 1);
        this.selectedAccountCode.splice(index, 1);
        this.selectedNodes.splice(index, 1);
      }
    }
  }

  private handleSelectedComponent(data: any, addToSelection: boolean) {

    const node = data.node.data
    if (addToSelection) {
      this.selectedComponentIds.push(node.groupId);
      this.savedComponentIds.push(node.groupId);
      this.selectedComponentName.push(node.groupName);
      this.selectedAccountCode.push(node.componentAccountCode);
      this.selectedNodes.push(node);
    } else {
      const index = this.selectedComponentName.indexOf(node.groupName);
      const index2 = this.savedComponentIds.indexOf(node.groupId)
      if (index2 !== -1) {
        this.savedComponentIds.splice(index2, 1);
      }
      if (index !== -1) {
        this.selectedComponentIds.splice(index, 1);
        this.selectedComponentName.splice(index, 1);
        this.selectedAccountCode.splice(index, 1);
        this.selectedNodes.splice(index, 1);
        node.isSelected = false
        if (data.parent && data.parent.children.length > 0) {
          const allChildrenDeselected = data.parent.children.every(child => !child.data.isSelected);
          if (allChildrenDeselected) {
            this.removeSelectedGroupId(data.parent.label);
            if (!data.parent.leaf && data.parent.data.subGroup) {
              this.removeSelectedGroupId(data.parent.parent.label);
            }
          }
        }
      }
    }
  }
  removeSelectedGroupId(groupName: string): void {
    const index = this.selectedComponentName.indexOf(groupName);
    if (index !== -1) {
      this.selectedComponentIds.splice(index, 1);
      this.selectedComponentName.splice(index, 1);
      this.selectedAccountCode.splice(index, 1);
      this.selectedNodes.splice(index, 1);
    }
  }
  toggleSelection(event: any, data: any): void {

    const node = data.node.data
    if (this.selectedComponentIds.length === 0 && this.selectedComponentName.length === 0 && this.selectedAccountCode.length === 0) {
      this.matchingAccountCodes = [];
      this.apiCalled = false;
    }
    const checkbox = event.target as HTMLInputElement;
    const accountCodeToCheck = node.componentAccountCode;
    if (accountCodeToCheck === null || accountCodeToCheck === undefined || accountCodeToCheck === '') {
      this.handleSelectedComponent(data, checkbox.checked)
      return; // Exit the function
    }
    const selectedActData = this.selectedAccountCode.filter(i => i != null && i != '')
    const accountCodeAsNumber = typeof accountCodeToCheck === 'string'
      ? parseInt(accountCodeToCheck, 10)
      : accountCodeToCheck
    if (!isNaN(accountCodeAsNumber) && accountCodeAsNumber != null) {
      if (checkbox.checked && !this.apiCalled && selectedActData.length === 0) {
        this.reqService.checkAccountCode(accountCodeToCheck, this.orderTypeId).subscribe(res => {

          if (res.status === true) {
            this.apiCalled = true
            if (res.accounts.length > 0) {
              this.matchingAccountCodes.push(res.accounts)
              if (this.matchingAccountCodes.length > 0) {
                this.handleSelectedComponent(data, checkbox.checked)
              }
              else {
                this.handleSelectedComponent(data, checkbox.checked)
              }
            }
            else {
              this.matchingAccountCodes.push(accountCodeToCheck.toString())
              this.handleSelectedComponent(data, checkbox.checked)
            }
          }
        })
      } else {

        if (this.matchingAccountCodes.length === 0) {
          // event.checked = false;
          if (checkbox.checked) {
            this.showErrorMsg()
            checkbox.checked = false;
            const index = this.selectedNodes.findIndex(selectedNode => selectedNode === node);
            if (index !== -1) {
              // Remove the node from the selectedNodes array
              this.selectedNodes.splice(index, 1);
            }
          }
        } else {
          const isInMatchingList = this.matchingAccountCodes.filter(i => i !== null).every(i => i.includes(accountCodeAsNumber?.toString()));
          if (!isInMatchingList) {
            // Uncheck the checkbox if the account code doesn't match
            if (checkbox.checked) {
              this.showErrorMsg()
              checkbox.checked = false;
              if (!node.hasOwnProperty('selected')) {
                node.selected = true;
              }
            }
            this.handleSelectedComponent(data, checkbox.checked)
          } else {
            this.handleSelectedComponent(data, checkbox.checked)
          }
        }
      }
    }
    else {

      if (this.matchingAccountCodes.length > 0) {
        if (isNaN(accountCodeAsNumber)) {
          if (checkbox.checked) {
            this.showErrorMsg()
            checkbox.checked = false
          } else {
            this.handleSelectedComponent(node, checkbox.checked)
          }
        } else {

        }
      } else {
        this.handleSelectedComponent(node, checkbox.checked)
      }
    }
  }

  showErrorMsg() {

    this.anyErrorMsg = 'Item in this group cannot club with the previously selected item....';
    setTimeout(() => {
      this.anyErrorMsg = '';
    }, 3000);
  }
  //#endregion

  //#region  Group Tree
  isParentHighlighted(node: GroupTemplateTree, selectedGroups?: number[]): boolean {

    if (selectedGroups && selectedGroups.includes(node.groupId)) {
      return true;
    }
    if (node.subGroup) {
      for (const subNode of Object.values(node.subGroup)) {
        if (this.isParentHighlighted(subNode, selectedGroups)) {
          return true;
        }
      }
    }

    return false;
  }
  isGroupSelected(node: any): boolean {
    return this.selectedGroupNodes.includes(node);
  }
  transformGroupData(data: GroupTemplateTree[], ids?: number[]): TreeNode[] {
    return data.map(node => {
      const isSelected = ids?.includes(node.groupId);
      const isParentHighlighted = this.isParentHighlighted(node, this.selectedGroups);

      const treeNode: TreeNode = {
        label: node.groupName,
        leaf: node.type === "Group",
        data: {
          groupId: node.groupId,
          groupName: node.groupName,
          // impaCode: node.impaCode,
          accountCode: node.groupAccountCode,
          type: node.type,
          subGroup: node.subGroup,
          isSelected: isSelected
        },
        children: [],
        selectable: isParentHighlighted == true ? isParentHighlighted : isSelected

      };

      if (node.subGroup) { // Handle both object and array cases for subGroup
        if (typeof node.subGroup === 'object' && !Array.isArray(node.subGroup)) {
          treeNode.children = this.transformGroupData(Object.values(node.subGroup), ids);
        } else {
          treeNode.children = this.transformGroupData(node.subGroup, ids);
        }
      }

      this.restoreGroupSelection(treeNode);
      treeNode.data.isParentHighlighted = isParentHighlighted;

      return treeNode;
    });
  }
  loadAccountCodes(accountCode, accountCodeList) {

    this.reqService.checkAccountCode(accountCode, this.orderTypeId).subscribe({
      next: (res) => {

        if (res.status === true) {
          this.apiCalled = true
          if (res.accounts.length > 0) {
            this.matchingAccountCodes.push(res.accounts)
          } else {
            const actCodes = [...new Set(accountCodeList.filter(ac => ac && ac.trim() !== ''))];
            this.matchingAccountCodes.push(actCodes.toString())
          }
        }
      }
    })
  }
  restoreGroupSelection(data: any): void {
    if (data.selectable) {
      const accountCode = data.data.accountCode;
      if (accountCode) {
        this.selectedAccountCodeList.push(accountCode)
        this.handleSelectedGroup(data.data, true)
      } else {
        this.handleSelectedGroup(data.data, true)
      }
    }
  }
  private handleSelectedGroup(node: any, addToSelection: boolean) {

    if (addToSelection) {
      this.selectedGroupIds.push(node.groupId);
      this.selectedGroupName.push(node.groupName);
      this.selectedAccountCode.push(node.accountCode)
      this.selectedGroupNodes.push(node);
    } else {
      const index = this.selectedGroupNodes.findIndex(selectedNode => selectedNode === node);
      if (index !== -1) {
        this.selectedGroupIds.splice(index, 1);
        this.selectedGroupName.splice(index, 1);
        this.selectedAccountCode.splice(index, 1);
        this.selectedGroupNodes.splice(index, 1);
      }
    }
  }

  private selectedGroupHandling(data: any, addToSelection: boolean) {

    const node = data.node.data
    if (addToSelection) {
      this.selectedGroupIds.push(node.groupId);
      this.savedGroupIds.push(node.groupId)
      this.selectedGroupName.push(node.groupName);
      this.selectedAccountCode.push(node.accountCode)
      this.selectedGroupNodes.push(node);
    } else {
      const index = this.selectedGroupNodes.findIndex(selectedNode => selectedNode === node);
      const index2 = this.savedGroupIds.indexOf(node.groupId);
      if (index2 !== -1) {
        this.savedGroupIds.splice(index2, 1);
      }
      if (index !== -1) {
        this.selectedGroupIds.splice(index, 1);
        this.savedGroupIds.splice(index, 1);
        this.selectedGroupName.splice(index, 1);
        this.selectedAccountCode.splice(index, 1);
        this.selectedGroupNodes.splice(index, 1);

        node.isSelected = false

        if (data.parent && data.parent.children.length > 0) {

          const allChildrenDeselected = data.parent.children.every(child => !child.data.isSelected);
          if (allChildrenDeselected) {
            this.removeGroupId(data.parent.label);
            if (!data.parent.leaf && data.parent.data.subGroup) {
              this.removeGroupId(data.parent.parent.label);
            }
          }
        }
      }
    }
  }
  removeGroupId(groupName: string): void {
    const index = this.selectedGroupName.indexOf(groupName);
    if (index !== -1) {
      this.selectedGroupIds.splice(index, 1);
      this.selectedGroupName.splice(index, 1);
      this.selectedAccountCode.splice(index, 1);
      this.selectedGroupNodes.splice(index, 1);
    }
  }
  toggleGroupSelection(event: any, data: any): void {

    const node = data.node.data
    if (this.selectedGroupIds.length === 0 && this.selectedGroupName.length === 0 && this.selectedAccountCode.length === 0) {
      this.matchingAccountCodes = [];
      this.apiCalled = false;
    }
    const checkbox = event.target as HTMLInputElement;
    const accountCodeToCheck = node.accountCode;

    // For null account code handling...
    if (accountCodeToCheck === null || accountCodeToCheck === undefined || accountCodeToCheck === '') {
      this.selectedGroupHandling(data, checkbox.checked)
      return; // Exit the function
    }

    const selectedActData = this.selectedAccountCode.filter(i => i != null && i != '')
    const accountCodeAsNumber = typeof accountCodeToCheck === 'string'
      ? parseInt(accountCodeToCheck, 10)
      : accountCodeToCheck
    if (!isNaN(accountCodeAsNumber) && accountCodeAsNumber != null) {
      if (checkbox.checked && !this.apiCalled && selectedActData.length === 0) {
        this.reqService.checkAccountCode(accountCodeToCheck, this.orderTypeId).subscribe(res => {

          if (res.status === true) {
            this.apiCalled = true
            if (res.accounts.length > 0) {
              this.matchingAccountCodes.push(res.accounts)
              if (this.matchingAccountCodes.length > 0) {
                this.selectedGroupHandling(data, checkbox.checked)
              }
              else {
                this.selectedGroupHandling(data, checkbox.checked)
              }
            }
            else {
              this.matchingAccountCodes.push(accountCodeAsNumber.toString())
              this.selectedGroupHandling(data, checkbox.checked)
            }
          }
        })
      } else {

        if (this.matchingAccountCodes.length === 0) {
          if (checkbox.checked) {
            this.showErrorMsg()
            checkbox.checked = false;
          }
          else {
            this.selectedGroupHandling(data, checkbox.checked)
          }
        } else {
          let isMatch = false;
          if (this.matchingAccountCodes.length > 0) {
            const accountCodeString = accountCodeAsNumber.toString().trim();
            isMatch = this.matchingAccountCodes.filter(i => i !== null).every(i => i.includes(accountCodeString));
          }
          if (!isMatch) {
            // Uncheck the checkbox if the account code doesn't match
            if (checkbox.checked) {
              this.showErrorMsg()
              checkbox.checked = false;
            }
          } else {
            this.selectedGroupHandling(data, checkbox.checked)
          }
        }
      }
    }
    else {

      if (this.matchingAccountCodes.length > 0) {
        if (isNaN(accountCodeAsNumber)) {
          if (checkbox.checked) {
            this.showErrorMsg()
            checkbox.checked = false
          } else {
            this.selectedGroupHandling(data, checkbox.checked)
          }
        }
      } else {
        this.selectedGroupHandling(data, checkbox.checked)
      }
    }
  }
  //#endregion

  applyFilter(filterValue: string) {

    if (this.ComponentType === 'Group') {
      filterValue = filterValue.trim();
      filterValue = filterValue.toLowerCase();
      this.searchForm.patchValue({
        keyword: filterValue
      });
      this.loadGroupsComponent();
      // this.groupTableDataSource.filter = filterValue;
    } else if (this.ComponentType === 'Spare') {
      filterValue = filterValue.trim();
      filterValue = filterValue.toLowerCase();
      // this.spareItemDataSource.filter = filterValue;
    } else if (this.ComponentType === 'Store') {
      filterValue = filterValue.trim();
      filterValue = filterValue.toLowerCase();
      // this.storeItemDataSource.filter = filterValue;
    } else if (this.ComponentType === 'Component') {
      if (filterValue.trim() === '') {
        this.dataSourceTree = this.transformData(this.FilterComponentTree, this.selectedComIds);
      } else {
        const dataTree = this.filterNodes(this.FilterComponentTree, filterValue.trim().toLowerCase())
        this.dataSourceTree = this.transformData(dataTree, this.selectedComIds);
      }
    }
  }

  filterNodes(nodes: any[], query: string): any[] {

    return nodes.filter(node => {

      if (node.groupName.toLowerCase().includes(query)) {
        return true
      }
      if (node.subGroup && node.subGroup.length > 0) {

        node.subGroup = this.filterNodes(node.subGroup, query);
        return node.subGroup.length > 0
      }
      return false
    })
  }

  saveComponent() {

    this.displayValue = '';
    this.saveValue = '';
    this.savedIds = '';
    switch (this.ComponentType) {
      case 'Component':
        if (this.selectedComponentIds.length > 0 && this.selectedComponentName.length > 0) {
          this.loaderService.setLoadingStatus(true);
          if (this.HighlightComIds) {
            this.selectedComponentIds = []
            this.selectedComponentName = []
            this.selectedAccountCode = []
            this.selectedNodes.forEach(item => {
              this.filterCombinationCom(this.HighlightComIds, item);
            });
          }
          const selectedSavedIds = this.savedComponentIds.map(item => item).join(',');
          const selectedCom = this.selectedComponentName.map(item => item).join(', ');
          const selectedComId = this.selectedComponentIds.map(item => item).join(',');
          const AccountCodeList = this.selectedAccountCode?.filter(item => item !== null && item !== undefined).map(item => item).join(',');
          this.displayValue = selectedCom
          this.saveValue = selectedComId
          this.savedIds = selectedSavedIds

          if (this.orderType === 'Service') {
            const dataToSend = {
              displayValue: this.displayValue, saveValue: this.saveValue, orderReferenceType: this.ComponentType,
              defaultOrderType: this.orderType, accountCodeList: AccountCodeList, savedIds: this.savedIds
            }
            this.loaderService.setLoadingStatus(false);
            this.ref.close({
              result: 'success',
              dataToSend: dataToSend
            })
          } else {
            const dataToSend = {
              displayValue: this.displayValue, saveValue: this.saveValue, orderReferenceType: this.ComponentType,
              accountCodeList: AccountCodeList, savedIds: this.savedIds
            }
            // this.requisitionService.updateSelectedItems(dataToSend);
            this.ref.close({
              result: 'success',
              dataToSend: dataToSend
            })
          }
        }
        break;
      case 'Group':
        if (this.selectedGroupIds.length > 0 && this.selectedGroupName.length > 0) {
          this.loaderService.setLoadingStatus(true);
          const selectedGrpId = this.selectedGroupIds.map(item => item).join(',');
          const selectedSavedIds = this.savedGroupIds.map(item => item).join(',');
          this.reqService.getDisplayGroupsItems(selectedGrpId).subscribe(res => {
            if (res.status === true) {
              this.displayValue = res.data
              const AccountCodeList = this.selectedAccountCode?.filter(item => item !== null && item !== undefined).map(item => item).join(',');
              this.saveValue = selectedGrpId
              this.savedIds = selectedSavedIds
              const dataToSend = {
                displayValue: this.displayValue, saveValue: this.saveValue, orderReferenceType: this.ComponentType,
                accountCodeList: AccountCodeList, savedIds: this.savedIds
              }
              this.loaderService.setLoadingStatus(false);
              // this.requisitionService.updateSelectedItems(dataToSend);
              this.ref.close({
                result: 'success',
                dataToSend: dataToSend
              })
            }
          })
        }
        break;
      case 'Spare':
        if (this.selectedSpareItems.length > 0) {
          this.loaderService.setLoadingStatus(true);
          const spareItemSaveValue = this.selectedSpareItems
            .filter(item => (item.shipSpareId).toString()).map(item => item.shipSpareId)
            .join(',');

          this.reqService.getComIdBySpareIds(spareItemSaveValue).subscribe(res => {
            this.loaderService.setLoadingStatus(false);

            this.saveValue = res.data
            const selectedSavedIds = this.savedComponentIds.map(item => item).join(',');
            this.savedIds = selectedSavedIds ? `${selectedSavedIds},${this.saveValue}` : this.saveValue;

            const uniqueSpareItems = [...new Set(this.selectedSpareItems.map(item =>
              `${item.shipComponentName ?? ""}/${item.partNo ?? ""}`.trim() +
              `/${item.modelNo ?? ""}/${item.maker?.makerName ?? ""}`.trim()
            ))].map(value => value === "null" ? "" : value);
            const spareItemDisplayValue = uniqueSpareItems.join(', ');

            this.displayValue = spareItemDisplayValue;

            if (this.orderType === 'Service') {
              const dataToSend = {
                displayValue: this.displayValue, saveValue: this.saveValue, orderReferenceType: this.ComponentType,
                cartItems: this.selectedSpareItems, defaultOrderType: this.orderType, savedIds: this.savedIds
              }
              // this.requisitionService.updateSelectedItems(dataToSend);
              this.ref.close({
                result: 'success',
                dataToSend: dataToSend
              })
            } else {
              const dataToSend = {
                displayValue: this.displayValue, saveValue: this.saveValue, orderReferenceType: this.ComponentType,
                cartItems: this.selectedSpareItems, accountCodeList: this.matchingAccountCodes, savedIds: this.savedIds
              }
              // this.requisitionService.updateSelectedItems(dataToSend);
              this.ref.close({
                result: 'success',
                dataToSend: dataToSend
              })
            }
          })
        }
        break;
      case 'Store':
        if (this.selectedStoreItems.length > 0) {
          this.loaderService.setLoadingStatus(true);
          this.saveValue = this.selectedStoreItems.map(item => (item.group.pmsGroupId).toString()).join(',')
          this.reqService.getDisplayGroupsItems(this.saveValue).subscribe(res => {
            if (res.status === true) {

              this.displayValue = res.data;
              const selectedSavedIds = this.savedGroupIds.map(item => item).join(',');
              const selectedIds = selectedSavedIds ? selectedSavedIds.split(',') : [];
              const newValues = this.saveValue ? this.saveValue.split(',') : [];
              const combinedValues = new Set([...selectedIds, ...newValues]);
              this.savedIds = Array.from(combinedValues).join(',')
              const dataToSend = {
                displayValue: this.displayValue, saveValue: this.saveValue, orderReferenceType: this.ComponentType,
                cartItems: this.selectedStoreItems, accountCodeList: this.matchingAccountCodes, savedIds: this.savedIds
              }
              this.loaderService.setLoadingStatus(false);
              this.ref.close({
                result: 'success',
                dataToSend: dataToSend
              })
            }
          })
        }
        break;
      case 'Template':
        if (this.selectedTemplate.length > 0) {
          this.loaderService.setLoadingStatus(true);
          this.saveValue = this.templateId
          this.displayValue = this.template !== null ? this.template.templateName : '';
          const dataToSend = {
            displayValue: this.displayValue, saveValue: this.saveValue, orderReferenceType: this.ComponentType,
            defaultOrderType: this.orderType, savedIds: this.templateId, cartItems: this.selectedTemplate,
          }
          this.loaderService.setLoadingStatus(false);
          this.ref.close({
            result: 'success',
            dataToSend: dataToSend
          })
        }
        break;
      default:
    }
    // this.autoSave('header');
  }

  //#region Group Table Structure
  handleGroupCheckboxChange(event: any, item: any) {

    if (this.selectedGroupIds.length === 0 && this.selectedGroupName.length === 0) {
      this.matchingAccountCodes = [];
      this.apiCalled = false;
    }

    const checkbox = event.target as HTMLInputElement;
    item.selected = checkbox.checked;
    const accountCodeAsNumber = typeof item.accountCode === 'string'
      ? parseInt(item.accountCode, 10)
      : item.accountCode

    if (!isNaN(accountCodeAsNumber) && accountCodeAsNumber != null) {
      if (!this.apiCalled && this.selectedGroupIds.length === 0) {
        this.reqService.checkAccountCode(accountCodeAsNumber, this.orderTypeId).subscribe(res => {
          if (res.status === true) {
            this.apiCalled = true
            if (res.accounts.length > 0) {
              this.matchingAccountCodes.push(res.accounts)
              if (this.matchingAccountCodes.length > 0) {
                this.handleSelectedGroups(item, item.selected);
              }
              else {
                this.handleSelectedGroups(item, item.selected);
              }
            }
            else {
              this.matchingAccountCodes.push(accountCodeAsNumber.toString())
              this.handleSelectedGroups(item, item.selected);
            }
          }
        })
      } else {
        if (this.matchingAccountCodes[0] === undefined) {
          if (item.selected) {
            this.swal.info('Account Code not match. Please select another data');
            item.selected = false
            checkbox.checked = false
          }
        } else {
          const isInMatchingList = this.matchingAccountCodes.filter(i => i !== null).every(i => i.includes(accountCodeAsNumber?.toString()));
          if (!isInMatchingList) {
            // Uncheck the checkbox if the account code doesn't match
            if (item.selected) {
              this.swal.info('Account Code not match. Please select another data');
              item.selected = false
              checkbox.checked = false
            }
          } else {
            this.handleSelectedGroups(item, item.selected);
          }
        }
      }
    } else {
      if (this.matchingAccountCodes.length > 0) {
        if (isNaN(accountCodeAsNumber)) {
          if (item.selected) {
            this.swal.info('Account Code not match. Please select another data');
            item.selected = false
            checkbox.checked = false
          } else {
            this.handleSelectedGroups(item, item.selected);
          }
        } else {
          const isInMatchingList = this.matchingAccountCodes.filter(i => i !== null).every(i => i.includes(accountCodeAsNumber?.toString()));
          if (!isInMatchingList) {
            // Uncheck the checkbox if the account code doesn't match

            if (item.selected) {
              this.swal.info('Account Code not match. Please select another data');
              item.selected = false
              checkbox.checked = false
            }
          } else {
            this.handleSelectedGroups(item, item.selected);
          }
        }
      } else {
        this.handleSelectedGroups(item, item.selected);
      }
    }
  }
  private handleSelectedGroups(data: any, addToSelection: boolean) {
    if (addToSelection) {
      this.selectedGroupIds.push(data.pmsGroupId);
      this.selectedGroupName.push(data.groupName);
      this.selectedGroupTypes.push(data)
    } else {
      const index = this.selectedGroupIds.indexOf(data.pmsGroupId);
      if (index !== -1) {
        this.selectedGroupIds.splice(index, 1)
        this.selectedGroupName.splice(index, 1)
        this.selectedGroupTypes.splice(index, 1)
      }
    }
  }
  //#endregion  Group Hierarchy

  //#region Spare Cart Items Checkbox Handling
  onCheckboxChange(event: any, data: any): void {

    if (this.selectedSpareItems.length === 0 && this.matchingAccountCodes.length === 0) {
      this.matchingAccountCodes = [];
      this.apiCalled = false;
    }
    const checkbox = event.target as HTMLInputElement;
    const accountCode = data.accountCode
    if (accountCode === null || accountCode === undefined || accountCode === '') {
      if (checkbox.checked) {
        this.selectedSpareItems.push(data);
      } else {
        const index = this.selectedSpareItems.findIndex(item => item.shipSpareId === data.shipSpareId);
        if (index !== -1) {
          this.selectedSpareItems.splice(index, 1)
        }
      }
      return; // Exit the function
    } else {
      if (checkbox.checked && !this.apiCalled && this.matchingAccountCodes.length <= 0) {
        this.reqService.checkAccountCode(accountCode, this.orderTypeId).subscribe(async res => {

          if (res.status === true) {
            if (res.accounts.length > 0) {
              await this.matchingAccountCodes.push(res.accounts)
              if (this.matchingAccountCodes.length > 0) {
                this.apiCalled = true
                if (checkbox.checked) {
                  this.selectedSpareItems.push(data);
                } else {
                  const index = this.selectedSpareItems.findIndex(item => item.shipSpareId === data.shipSpareId);
                  if (index !== -1) {
                    this.selectedSpareItems.splice(index, 1)
                  }
                }
              }
            } else {
              this.matchingAccountCodes.push(accountCode)
              this.apiCalled = true
              if (checkbox.checked) {
                this.selectedSpareItems.push(data);
              } else {
                const index = this.selectedSpareItems.findIndex(item => item.shipSpareId === data.shipSpareId);
                if (index !== -1) {
                  this.selectedSpareItems.splice(index, 1)
                }
              }
            }
          }
        })
      }
      else {
        const isInMatchingList = this.matchingAccountCodes.filter(i => i !== null).every(i => i.includes(accountCode?.toString()));
        if (isInMatchingList) {
          if (checkbox.checked) {
            this.selectedSpareItems.push(data);
          } else {
            const index = this.selectedSpareItems.findIndex(item => item.shipSpareId === data.shipSpareId);
            if (index !== -1) {
              this.selectedSpareItems.splice(index, 1)
            }
          }
        } else {
          checkbox.checked = false;
          this.showErrorMsg()
        }
      }
    }
  }
  //#endregion

  //#region Store Cart Items Checkbox Handling
  onStoreCheckboxChange(event: any, data: any): void {

    if (this.selectedStoreItems.length === 0 && this.matchingAccountCodes.length === 0) {
      this.matchingAccountCodes = [];
      this.apiCalled = false;
    }
    const checkbox = event.target as HTMLInputElement;
    const accountCode = data.accountCode
    if (accountCode !== null && accountCode !== undefined) {
      if (checkbox.checked && !this.apiCalled && this.matchingAccountCodes.length === 0) {
        this.reqService.checkAccountCode(accountCode, this.orderTypeId).subscribe(async res => {
          if (res.status === true) {
            if (res.accounts.length > 0) {
              await this.matchingAccountCodes.push(res.accounts)
              if (this.matchingAccountCodes.length > 0) {
                this.apiCalled = true
                if (checkbox.checked) {
                  this.selectedStoreItems.push(data);
                } else {
                  const index = this.selectedStoreItems.findIndex(item => item.shipStoreId === data.shipStoreId);
                  if (index !== -1) {
                    this.selectedStoreItems.splice(index, 1)
                  }
                }
              }
            } else {
              this.matchingAccountCodes.push(accountCode)
              this.apiCalled = true
              if (checkbox.checked) {
                this.selectedStoreItems.push(data);
              } else {
                const index = this.selectedStoreItems.findIndex(item => item.shipStoreId === data.shipStoreId);
                if (index !== -1) {
                  this.selectedStoreItems.splice(index, 1)
                }
              }
            }
          }
        })
      }
      else {
        const isInMatchingList = this.matchingAccountCodes.filter(i => i !== null).every(i => i.includes(accountCode?.toString()));
        if (isInMatchingList) {
          if (checkbox.checked) {
            this.selectedStoreItems.push(data);
          } else {
            const index = this.selectedStoreItems.findIndex(item => item.shipStoreId === data.shipStoreId);
            if (index !== -1) {
              this.selectedStoreItems.splice(index, 1)
            }
          }
        } else {
          checkbox.checked = false;
          this.showErrorMsg()
        }
      }
    }
    else {
      if (checkbox.checked) {
        this.selectedStoreItems.push(data);
      } else {
        const index = this.selectedStoreItems.findIndex(item => item.shipStoreId === data.shipStoreId);
        if (index !== -1) {
          this.selectedStoreItems.splice(index, 1)
        }
      }
    }
  }
  //#endregion

  //#region Template Items
  loadTemplateItem(id) {
    this.Tsfm.pageNumber.setValue(0);
    this.Tsfm.pageSize.setValue(100000);
    this.Tsfm.status.setValue(0);
    this.Tsfm.reqId.setValue(id);
    this.reqService.GetPurchaseTemplateItemPaginator(this.TemplateItemSearchForm.value).subscribe({
      next: (res) => {
        debugger
        if (res.status === true) {
          this.fullData = res.data
          this.updatePagination(res.data);
        }
      }
    })
  }
  saveAll() {
    debugger
    if (this.fullData.length > 0) {
      Swal.fire({
        title: 'Are you sure?',
        text: 'you want to add all data.',
        icon: 'warning',
        customClass: {
          container: 'custom-swal'
        },
        showCancelButton: true,
        confirmButtonText: 'Yes',
        cancelButtonText: 'No',
        didOpen: () => {
          const swalContainer = document.querySelector('.swal2-container') as HTMLElement;
          if (swalContainer) swalContainer.style.zIndex = '13000';
        }
      }).then((result) => {
        if (result.value) {
          debugger
          this.loaderService.setLoadingStatus(true);
          this.saveValue = this.templateId
          this.displayValue = this.template !== null ? this.template.templateName : '';
          const dataToSend = {
            displayValue: this.displayValue, saveValue: this.saveValue, orderReferenceType: this.ComponentType,
            defaultOrderType: this.orderType, savedIds: this.templateId, cartItems: this.fullData,
          }
          this.loaderService.setLoadingStatus(false);
          this.ref.close({
            result: 'success',
            dataToSend: dataToSend
          })
        }
      })
    }
  }
  //#endregion 
}
