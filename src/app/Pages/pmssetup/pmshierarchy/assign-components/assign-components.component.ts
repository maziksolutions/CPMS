import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { TreeNode } from 'primeng/api';
import { PaginatorState } from 'primeng/paginator';
import { TemplateTree } from 'src/app/Pages/Models/response-model';
import { LibraryService } from 'src/app/services/library.service';
import { MachineryService } from 'src/app/services/machinery.service';
import { PMSHierarchyCentralService } from 'src/app/services/pmshierarchy-central.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
declare let $: any;

@Component({
  selector: 'app-assign-components',
  templateUrl: './assign-components.component.html',
  styleUrls: ['./assign-components.component.css'],
})
export class AssignComponentsComponent implements OnInit {
  vessels: any[];
  showVesselDropdown = true;
  searchForm: FormGroup;
  selectedVessel: string[] = [];
  pageNumber: number = 0;
  selection: any[];
  first: number = 0;
  selectVessel: string[] = [];
  PageTotal: any;
  selectedIndex: any;
  saveChildData: boolean = false;
  rightFirst: number = 0;
  rightRows: number = 200;
  paginatedDataSource: any[] = [];
  dropdownVesselSetting: {
    singleSelection: boolean;
    idField: string;
    textField: string;
    selectAllText: string;
    unSelectAllText: string;
    itemsShowLimit: number;
    allowSearchFilter: boolean;
    tooltipField: string;
    disabled: boolean;
    limitSelection: number;
  };
  public dataSourceTree: any;
  activeNode: any;
  storagePositions: any[];
  dataSource: any[];
  workPositions: any[];
  singleComponentWithVesselsForm: FormGroup;
  selectedComponents: string[] = [];
  isAllSelected: boolean = false;
  componentsMachineries: any[];
  selectedComponentIds: Set<string> = new Set(); // Track selected component IDs
  rows: number = 200;
  childComponentsList: any[] = [];
  selectedChildComponents: any[] = [];
  subrows: number = 200;
  applyStorePosToAll: boolean = false;
  applyWorkPosToAll: boolean = false;
  showReviewModal: boolean = false;
  reviewData: any = {};
  pendingFormData: FormData | null = null;
  selectedVesselTab: number | null = null;
  constructor(
    private swal: SwalToastService,
    private fb: FormBuilder,
    private pmsHierarchy: PMSHierarchyCentralService,
    private vesselManagementService: VesselManagementService,
    private machineryService: MachineryService,
    private libraryService: LibraryService,
  ) {}

  ngOnInit(): void {
    $('#assignComponents').removeClass('active');

    this.singleComponentWithVesselsForm = this.fb.group({
      macComponentId: [''],
      vesselIds: [''],
      componentIds: [''],
      storePositionId: [''],
      workPositionId: [''],
    });

    this.dropdownVesselSetting = {
      singleSelection: false,
      idField: 'vesselId',
      textField: 'vesselName',
      selectAllText: 'Select All',
      unSelectAllText: 'Deselect All',
      itemsShowLimit: 1,
      allowSearchFilter: true,
      tooltipField: 'vesselName',
      disabled: false,
      limitSelection: this.vessels?.length || 9999, // 0 = unlimited
    };

    this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      keyword: [''],
    });

    this.loadVessels();
    // this.loadTemplateTree();
    this.loadComponentsMachineries();
    this.loadStoragePositions();
    // this.loadWorkPositions();
  }

  get scvfm() {
    return this.singleComponentWithVesselsForm.controls;
  }
  get sfm() {
    return this.searchForm.controls;
  }

  // Method to handle node selection in hierarchy
  onNodeSelect(node: any) {
    this.activeNode = node;
    // If the node is a component without children, load its components
    if (
      node.data &&
      node.data.type === 'Component' &&
      (!node.children || node.children.length === 0)
    ) {
      this.loadShipComponentList(node.data.groupId);
    }
  }

  refreshDropdown() {
    this.showVesselDropdown = false;

    setTimeout(() => {
      this.showVesselDropdown = true;
    });
  }

  loadVessels() {
    this.vesselManagementService.vesselShort().subscribe(
      (response) => {
        if (response.status) {
          this.vessels = response.data;
          this.dropdownVesselSetting.disabled = false;
        } else {
          this.vessels = [];
        }
      },
      (error) => {
        console.log(error);
      },
    );
  }

  resetComponentSelection() {
    this.selectedComponents = [];
    this.selectedComponentIds.clear();
    this.isAllSelected = false;

    if (this.dataSource) {
      this.dataSource.forEach((x) => {
        x.isSelected = false;
        x.storePosition = '0';
        x.workPosition = '0';

        const qty = document.getElementById(
          'quantity' + x.macComponentId,
        ) as HTMLInputElement;

        if (qty) {
          qty.value = '1';
        }
      });
    }
  }

  onVesselSelect(event: any) {
    if (this.selectedComponentIds.size > 1 && this.selectedVessel.length >= 1) {
      this.swal.info(
        'Multiple components are selected. Please select only one vessel.',
      );

      // Remove newly selected vessel
      const index = this.selectVessel.findIndex(
        (x: any) => x.vesselId === event.vesselId,
      );
      if (index !== -1) {
        this.selectVessel.splice(index, 1);
      }

      // this.selectedVessel = this.selectVessel.map((x: any) => x.vesselId);
      this.scvfm.vesselIds.setValue(this.selectedVessel.join(','));

      // Uncheck only clicked checkbox
      setTimeout(() => {
        const checkboxes = document.querySelectorAll(
          '.multiselect-item-checkbox input[type="checkbox"]',
        );

        checkboxes.forEach((cb: any) => {
          if (cb.ariaLabel == event.vesselName) {
            cb.checked = false;
          }
        });
      });

      return;
    }

    this.selectedVessel.push(event.vesselId);
    this.scvfm.vesselIds.setValue(this.selectedVessel.join(','));
  }

  // onVesselSelect(event: any) {
  //   // Check if multiple components are selected
  //   if (this.selectedComponentIds.size > 1 && this.selectedVessel.length >= 1) {
  //     this.swal.info('Multiple components are selected. Please select only one vessel.');

  //     // Remove the newly selected vessel from the selection
  //     // The event parameter contains the selected item
  //     // We need to remove it from both selectVessel and selectedVessel
  //     const index = this.selectVessel.findIndex((x: any) => x.vesselId === event.vesselId);
  //     if (index !== -1) {
  //       this.selectVessel.splice(index, 1);
  //     }

  //     // Update selectedVessel to match selectVessel
  //     this.selectedVessel = this.selectVessel.map((x: any) => x.vesselId);
  //     this.scvfm.vesselIds.setValue(this.selectedVessel.join(','));

  //     // DO NOT refresh dropdown - this causes the issue
  //     // Just update the form control

  //     return;
  //   }

  //   // If we get here, selection is allowed
  //   this.selectedVessel.push(event.vesselId);
  //   this.scvfm.vesselIds.setValue(this.selectedVessel.join(','));
  // }

  onVesselSelectAll(event: any) {
    if (this.selectedComponentIds.size > 1) {
      this.swal.info(
        'Multiple components are selected. Please select only one vessel.',
      );

      this.selectVessel = [];
      this.selectedVessel = [];
      return;
    }

    this.selectedVessel = event.map((x: any) => x.vesselId);
    this.scvfm.vesselIds.setValue(this.selectedVessel.join(','));
  }

  onVesselDeSelect(event: any) {
    let rindex = this.selectedVessel.findIndex(
      (vesselId) => vesselId == event.vesselId,
    );
    if (rindex != -1) {
      this.selectedVessel.splice(rindex, 1);
      this.scvfm.vesselIds.setValue(this.selectedVessel.join(','));
    }
  }

  onVesselDeSelectAll(event: any) {
    this.selectedVessel.length = 0;
    this.scvfm.vesselIds.setValue('');
  }

  clearHierarchy() {
    this.activeNode = null;
    $('.treeDataClear').val('');
  }

  loadTemplateTree() {
    this.pmsHierarchy
      .getTemplateTreeNew(0)
      .subscribe((data: TemplateTree[]) => {
        this.dataSourceTree = this.transformData(data);
      });
  }

  transformData(data: TemplateTree[]): TreeNode[] {
    return data.map((node) => {
      const treeNode: TreeNode = {
        label: node.groupName,
        data: {
          groupId: node.groupId,
          type: node.type,
          groupName: node.groupName,
          subGroup: node.subGroup,
        },
      };
      if (node.subGroup) {
        if (
          typeof node.subGroup === 'object' &&
          !Array.isArray(node.subGroup)
        ) {
          treeNode.children = this.transformData(Object.values(node.subGroup));
        } else {
          treeNode.children = this.transformData(node.subGroup);
        }
      }
      return treeNode;
    });
  }

  loadShipComponentList(id: number) {
    this.selectedIndex = id;
    this.dataSource = this.selection;
    this.rightFirst = 0;
    this.paginateRightTable();
    return;

    // this.machineryService.getMachineryComponentsByMacId(id)
    //   .subscribe((response) => {
    //     if (response.status) {
    //       this.dataSource = response.data;
    //       $(".storePosition").attr("disabled", "disabled");
    //        $(".workPosition").attr("disabled", "disabled");
    //       // Initialize each item with isSelected flag
    //       this.dataSource.forEach(x => {
    //         x.isSelected = false;
    //         // Set default values for dropdowns
    //         x.storePosition = "0";
    //         x.workPosition = "0";
    //       });
    //       // Clear selected components tracking
    //       this.selectedComponentIds.clear();
    //       this.isAllSelected = false;
    //       this.selectedComponents = [];
    //     } else {
    //       this.dataSource = [];
    //     }
    //   },
    //   (error) => {
    //     console.log(error);
    //   })
  }

  // loadComponentsMachineries() {
  //   this.machineryService.getComponentsMachineries(0)
  //     .subscribe((response) => {
  //       if (response.status) {
  //         this.componentsMachineries = response.data;
  //       } else {
  //         this.componentsMachineries = [];
  //       }
  //     },
  //     (error) => {
  //       console.log(error);
  //     })
  // }

  loadComponentsMachineries() {
    this.selection = [];
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.machineryService
      .getComponentsMachineries(this.searchForm.value)
      .subscribe((response) => {
        this.componentsMachineries = response.data;
        this.PageTotal = response.total;
      });
  }

  applyFilter() {
    //  this.page = 1;
    this.pageNumber = 0;
    this.loadComponentsMachineries();
  }

  onPageChange(event: any) {
    if (event == undefined) {
    } else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loadComponentsMachineries();
    }
  }
  onChangePage(event: PaginatorState) {
    this.first = event.first ?? 0;
  }

  loadStoragePositions() {
    this.libraryService.getPostionss(0).subscribe(
      (response) => {
        if (response.status) {
          this.storagePositions = response.data.filter(
            (x) => x.type == 'Store',
          );
          this.workPositions = response.data.filter((x) => x.type == 'Work');
        } else {
          this.storagePositions = [];
          this.workPositions = [];
        }
      },
      (error) => {
        console.log(error);
      },
    );
  }

  // loadWorkPositions() {
  //   this.shipmasterService.getworkingPositions(0)
  //     .subscribe((response) => {
  //       if (response.status) {
  //         this.workPositions = response.data;
  //       } else {
  //         this.workPositions = [];
  //       }
  //     },
  //     (error) => {
  //       console.log(error);
  //     })
  // }

  isMultipleVesselsSelected(): boolean {
    return this.selectedVessel.length > 1;
  }

  // toggleRow(item: any, event: any) {
  //   const checked = event.target.checked;
  //   // ==============================
  //   // Multiple vessels => Only 1 component
  //   // ==============================
  //   if (
  //     checked &&
  //     this.selectedVessel.length > 1 &&
  //     this.selectedComponentIds.size > 0 &&
  //     !this.selectedComponentIds.has(item.macComponentId)
  //   ) {
  //     event.target.checked = false;
  //     this.swal.info(
  //       'Multiple vessels are selected. Only one component can be selected.'
  //     );
  //     return;
  //   }

  //   // Select / Unselect Component
  //   item.isSelected = checked;

  //   if (checked) {

  //     this.selectedComponentIds.add(item.macComponentId);

  //   } else {

  //     this.selectedComponentIds.delete(item.macComponentId);

  //     // Reset controls
  //     item.storePosition = "0";
  //     item.workPosition = "0";

  //     const qty = document.getElementById(
  //       'quantity' + item.macComponentId
  //     ) as HTMLInputElement;

  //     if (qty) {
  //       qty.value = "1";
  //     }
  //   }

  //   this.selectedComponents = Array.from(this.selectedComponentIds);

  //   // ==========================================
  //   // Multiple components => Only 1 vessel
  //   // ==========================================
  //   if (this.selectedComponentIds.size > 1) {

  //     // Agar pehle se multiple vessels selected hain
  //     // to first vessel hi rehne do
  //     if (this.selectedVessel.length > 1) {

  //       this.selectedVessel = [this.selectedVessel[0]];
  //       this.selectVessel = [this.selectVessel[0]];

  //       this.scvfm.vesselIds.setValue(this.selectedVessel.join(','));

  //       this.swal.info(
  //         'Multiple components are selected. Only one vessel can be selected.'
  //       );
  //     }

  //     this.dropdownVesselSetting.limitSelection = 1;

  //   } else {

  //     // 0 ya 1 component => Unlimited vessels
  //     this.dropdownVesselSetting.limitSelection = 9999;

  //   }

  // }

  toggleAllRows(event: any) {
    const checked = event.target.checked;

    this.dataSource.forEach((item) => {
      item.isSelected = checked;
      if (checked) {
        this.selectedComponentIds.add(item.macComponentId);
      } else {
        this.selectedComponentIds.delete(item.macComponentId);
        // Reset dropdown values
        item.storePosition = '0';
        item.workPosition = '0';
        const quantityInput = document.getElementById(
          'quantity' + item.macComponentId,
        ) as HTMLInputElement;
        if (quantityInput) {
          quantityInput.value = '1';
        }
      }
    });

    this.selectedComponents = Array.from(this.selectedComponentIds);
    // Agar multiple components selected hain to sirf 1 vessel allow
    if (this.selectedComponentIds.size > 1) {
      this.dropdownVesselSetting = {
        ...this.dropdownVesselSetting,
        limitSelection: 1,
      };
    }
    // Agar 0 ya 1 component selected hai to unlimited vessels allow
    else {
      this.dropdownVesselSetting = {
        ...this.dropdownVesselSetting,
        limitSelection: this.vessels.length, // ya 9999
      };
    }
  }

  // onComponentVesselsSubmit() {
  //     if (this.selectedVessel.length === 0) {
  //         this.swal.error('Please select at least one vessel.');
  //         return;
  //     }

  //     if (!this.dataSource || this.dataSource.length === 0) {
  //         this.swal.error('No component selected.');
  //         return;
  //     }

  //     const jobPlanJson: any[] = [];
  //     for (const item of this.dataSource) {
  //         const quantityInput = document.getElementById('quantity' + (item.isChild ? 'child' : '') + item.macComponentId) as HTMLInputElement;
  //         const qty = quantityInput ? quantityInput.value : (item.quantity || 1);

  //         if (+qty <= 0) {
  //             this.swal.error(`Please enter valid quantity for ${item.componentName}.`);
  //             return;
  //         }

  //         if (!item.workPosition || item.workPosition == '0') {
  //             this.swal.error(`Please select Work Position for ${item.componentName}.`);
  //             return;
  //         }

  //         jobPlanJson.push({
  //             macComponentId: item.macComponentId,
  //             parentMacComponentId: item.parentMacComponentId || null,
  //             isChild: item.isChild || false,
  //             quantity: +qty,
  //             storePositionId: item.storePosition || 0,
  //             workPositionId: item.workPosition || 0
  //         });
  //     }

  //     const formData = new FormData();
  //     formData.append('data', JSON.stringify(jobPlanJson));

  //     this.machineryService.AddComponentWithVessels(formData, this.selectedVessel.join(','), this.saveChildData)
  //         .subscribe({
  //             next: (data: any) => {
  //                 if (data.message === 'data saved') {
  //                     this.swal.success('Components & Sub-components assigned successfully.');
  //                     this.resetForm();
  //                      this.showReviewModal = false;
  //                     this.childComponentsList = [];
  //                     this.selectedChildComponents = [];
  //                     this.paginatedDataSource = [];
  //                     this.dataSource.length = 0;
  //                     this.selectedVessel.length = 0;
  //                     this.selectVessel = [];
  //                     this.selection = [];
  //                     this.scvfm.vesselId.setValue('');
  //                 } else {
  //                     this.swal.error('Error saving data.');
  //                 }
  //             },
  //             error: () => this.swal.error('Server error while saving.')
  //         });
  // }

  onComponentVesselsSubmit() {
    if (this.selectedVessel.length === 0) {
      this.swal.error('Please select at least one vessel.');
      return;
    }

    if (!this.dataSource || this.dataSource.length === 0) {
      this.swal.error('No component selected.');
      return;
    }

    const jobPlanJson: any[] = [];

    for (const item of this.dataSource) {
      const quantityInput = document.getElementById(
        'quantity' + (item.isChild ? 'child' : '') + item.macComponentId,
      ) as HTMLInputElement;
      const qty = quantityInput ? quantityInput.value : item.quantity || 1;

      if (+qty <= 0) {
        this.swal.error(
          `Please enter valid quantity for ${item.componentName}.`,
        );
        return;
      }

      if (!item.workPosition || item.workPosition == '0') {
        this.swal.error(
          `Please select Work Position for ${item.componentName}.`,
        );
        return;
      }

      // 🟢 Naya Logic: Review modal se selected jobs aur spares nikalna
      let selectedJobIds: number[] = [];
      let selectedSpareIds: number[] = [];

      if (
        this.reviewData &&
        this.reviewData.vesselGroups &&
        this.reviewData.vesselGroups.length > 0
      ) {
        // Hum first vessel ka data as base le rahe hain (assuming same selections apply to all selected vessels)
        const reviewVessel = this.reviewData.vesselGroups[0];
        const reviewItem = reviewVessel.items.find(
          (i: any) =>
            i.macComponentId === item.macComponentId ||
            i.componentName === item.componentName,
        );

        if (reviewItem) {
          selectedJobIds = (reviewItem.linkedJobs || [])
            .filter((j: any) => j.isSelected)
            .map(
              (j: any) =>
                j.componentJobLinkMachineryId ||
                j.macMaintenanceId ||
                j.jobId ||
                j.id,
            );

          selectedSpareIds = (reviewItem.linkedSpares || [])
            .filter((s: any) => s.isSelected)
            .map(
              (s: any) =>
                s.macComponentSpareId || s.macSpareId || s.spareId || s.id,
            );
        }
      }

      jobPlanJson.push({
        macComponentId: item.macComponentId,
        parentMacComponentId: item.parentMacComponentId || null,
        isChild: item.isChild || false,
        quantity: +qty,
        storePositionId: item.storePosition || 0,
        workPositionId: item.workPosition || 0,
        selectedJobIds: selectedJobIds, // 🟢 Payload me add kiya
        selectedSpareIds: selectedSpareIds, // 🟢 Payload me add kiya
      });
    }

    const formData = new FormData();
    formData.append('data', JSON.stringify(jobPlanJson));

    this.machineryService
      .AddComponentWithVessels(
        formData,
        this.selectedVessel.join(','),
        this.saveChildData,
      )
      .subscribe({
        next: (data: any) => {
          if (data.message === 'data saved') {
            this.swal.success(
              'Components & Sub-components assigned successfully.',
            );
            this.resetForm();
            this.showReviewModal = false;
            this.childComponentsList = [];
            this.selectedChildComponents = [];
            this.paginatedDataSource = [];
            this.dataSource.length = 0;
            this.selectedVessel.length = 0;
            this.selectVessel = [];
            this.selection = [];
            this.scvfm.vesselId.setValue('');
          } else {
            this.swal.error('Error saving data.');
          }
        },
        error: () => this.swal.error('Server error while saving.'),
      });
  }

  resetForm() {
    // Clear all selections
    this.selectedVessel = [];
    this.selectVessel = [];
    this.selectedComponents = [];
    this.selectedComponentIds.clear();
    this.isAllSelected = false;
    this.scvfm.vesselIds.setValue('');
    this.applyStorePosToAll = false;
    this.applyWorkPosToAll = false;
    // Reset data source
    if (this.dataSource) {
      this.dataSource.forEach((x) => {
        x.isSelected = false;
        x.storePosition = '0';
        x.workPosition = '0';
        const quantityInput = document.getElementById(
          'quantity' + x.macComponentId,
        ) as HTMLInputElement;
        if (quantityInput) {
          quantityInput.value = '1';
        }
      });
    }
  }

  isChildComponent(event: any) {
    if (event.target.checked) {
      this.saveChildData = true;
    } else {
      this.saveChildData = false;
    }
  }

  selectAllComponents() {
    this.dataSource = this.selection;
    this.paginateRightTable();
  }

  onRightTablePageChange(event: any): void {
    this.rightFirst = event.first;
    this.rightRows = event.rows;

    this.paginateRightTable();
  }

  paginateRightTable(): void {
    if (!this.dataSource || this.dataSource.length === 0) {
      this.paginatedDataSource = [];
      return;
    }

    const startIndex = this.rightFirst;
    const endIndex = startIndex + this.rightRows;

    this.paginatedDataSource = this.dataSource.slice(startIndex, endIndex);
  }

  onParentSelectionChange(selectedParents: any[]) {
    this.selection = selectedParents;

    const currentParentIds = new Set(
      this.selection.map((p) => p.macComponentId),
    );

    // Jo parent uncheck huye, unke child components middle panel aur selected list dono se hatao
    this.childComponentsList = this.childComponentsList.filter((c) =>
      currentParentIds.has(c.parentMacComponentId),
    );
    this.selectedChildComponents = this.selectedChildComponents.filter((c) =>
      currentParentIds.has(c.parentMacComponentId),
    );

    // Naye select huye parents ke child components fetch karo
    this.selection.forEach((parent) => {
      const alreadyFetched = this.childComponentsList.some(
        (c) => c.parentMacComponentId === parent.macComponentId,
      );

      if (!alreadyFetched) {
        this.machineryService
          .getChildComponentsByParentId(parent.macComponentId)
          .subscribe((res) => {
            if (res.status && res.data) {
              // Filter: Ensure karein ki koi bhi selected parent component child list me na aaye
              const validChildren = res.data.filter(
                (c: any) =>
                  c.macComponentId !== parent.macComponentId &&
                  !currentParentIds.has(c.macComponentId),
              );

              const childrenWithParent = validChildren.map((c: any) => ({
                ...c,
                parentMacComponentId: parent.macComponentId,
                parentName: parent.componentName,
                isChild: true,
              }));

              // 1. Middle panel ki display list me add karo
              this.childComponentsList = [
                ...this.childComponentsList,
                ...childrenWithParent,
              ];

              // 2. BY DEFAULT SELECT: Naye aaye saare child components ko selected list me bhi add karo
              this.selectedChildComponents = [
                ...this.selectedChildComponents,
                ...childrenWithParent,
              ];

              // 3. Right side ki table sync karo
              this.updateRightTableData();
            }
          });
      }
    });

    this.updateRightTableData();
  }

  onChildSelectionChange(selectedChildren: any[]) {
    this.selectedChildComponents = selectedChildren;
    this.updateRightTableData();
  }

  updateRightTableData() {
    const parents = (this.selection || []).map((p) => ({
      ...p,
      isChild: false,
      parentMacComponentId: null,
      quantity: p.quantity || 1,
      storePosition: p.storePosition || 0,
      workPosition: p.workPosition || 0,
    }));

    const children = (this.selectedChildComponents || []).map((c) => ({
      ...c,
      isChild: true,
      quantity: c.quantity || 1,
      storePosition: c.storePosition || 0,
      workPosition: c.workPosition || 0,
    }));

    this.dataSource = [...parents, ...children];
    this.rightFirst = 0;
    this.paginateRightTable();
  }

  onStorePositionChange(selectedVal: any) {
    if (this.applyStorePosToAll && this.dataSource) {
      this.dataSource.forEach((item) => {
        item.storePosition = selectedVal;
      });
    }
  }

  // Jab user kisi specific row me Work Position change kare
  onWorkPositionChange(selectedVal: any) {
    if (this.applyWorkPosToAll && this.dataSource) {
      this.dataSource.forEach((item) => {
        item.workPosition = selectedVal;
      });
    }
  }

  toggleAllStorePosition(event: any) {
    this.applyStorePosToAll = event.target.checked;

    if (!this.dataSource || this.dataSource.length === 0) return;

    if (this.applyStorePosToAll) {
      // Checkbox ON: Pehli non-zero value find karo aur sabpe apply kardo
      const firstValid = this.dataSource.find(
        (x) =>
          x.storePosition && x.storePosition !== 0 && x.storePosition !== '0',
      );
      const valueToApply = firstValid
        ? firstValid.storePosition
        : this.dataSource[0].storePosition;

      if (valueToApply && valueToApply !== 0 && valueToApply !== '0') {
        this.dataSource.forEach((item) => (item.storePosition = valueToApply));
      }
    } else {
      // Checkbox OFF: Saare dropdowns ki values khali (default 0) kar do
      this.dataSource.forEach((item) => {
        item.storePosition = 0;
      });
    }
  }

  // Jab user Header ka Work Position toggle/checkbox ON/OFF kare
  toggleAllWorkPosition(event: any) {
    this.applyWorkPosToAll = event.target.checked;

    if (!this.dataSource || this.dataSource.length === 0) return;

    if (this.applyWorkPosToAll) {
      // Checkbox ON: Pehli non-zero value find karo aur sabpe apply kardo
      const firstValid = this.dataSource.find(
        (x) => x.workPosition && x.workPosition !== 0 && x.workPosition !== '0',
      );
      const valueToApply = firstValid
        ? firstValid.workPosition
        : this.dataSource[0].workPosition;

      if (valueToApply && valueToApply !== 0 && valueToApply !== '0') {
        this.dataSource.forEach((item) => (item.workPosition = valueToApply));
      }
    } else {
      // Checkbox OFF: Saare dropdowns ki values khali (default 0) kar do
      this.dataSource.forEach((item) => {
        item.workPosition = 0;
      });
    }
  }

  onComponentVesselsReview() {
    if (this.selectedVessel.length === 0) {
      this.swal.error('Please select at least one vessel.');
      return;
    }

    if (!this.dataSource || this.dataSource.length === 0) {
      this.swal.error('No component selected.');
      return;
    }

    const jobPlanJson: any[] = [];
    for (const item of this.dataSource) {
      const quantityInput = document.getElementById(
        'quantity' + (item.isChild ? 'child' : '') + item.macComponentId,
      ) as HTMLInputElement;
      const qty = quantityInput ? quantityInput.value : item.quantity || 1;

      if (+qty <= 0) {
        this.swal.error(
          `Please enter valid quantity for ${item.componentName}.`,
        );
        return;
      }
      if (!item.workPosition || item.workPosition == '0') {
        this.swal.error(
          `Please select Work Position for ${item.componentName}.`,
        );
        return;
      }

      jobPlanJson.push({
        macComponentId: item.macComponentId,
        parentMacComponentId: item.parentMacComponentId || null,
        isChild: item.isChild || false,
        quantity: +qty,
        storePositionId: item.storePosition || 0,
        workPositionId: item.workPosition || 0,
      });
    }

    const formData = new FormData();
    formData.append('data', JSON.stringify(jobPlanJson));
    this.pendingFormData = formData;

    const vesselIdsString = this.selectedVessel.join(',');
    this.machineryService
      .reviewComponentWithVessels(formData, vesselIdsString)
      .subscribe({
        next: (backendCounts: any[]) => {
          this.processReviewData(jobPlanJson, backendCounts);
          this.showReviewModal = true;
        },
        error: () =>
          this.swal.error('Server error while fetching review data.'),
      });
  }

  // processReviewData(plannedRequest: any[], backendCounts: any[]) {
  //   let additionalQty = 0;
  //   let satisfiedCount = 0;

  //   const vesselGroups = this.selectedVessel.map((vId: any, index: number) => {
  //     const vesselId = Number(vId);

  //     const items = plannedRequest.map((req: any, i: number) => {
  //       const sourceItem = this.dataSource.find((d: any) => d.macComponentId === req.macComponentId);

  //       const backendMatch = backendCounts.find((b: any) =>
  //           Number(b.vesselId) === vesselId && Number(b.macComponentId) === Number(req.macComponentId)
  //       );

  //       const current = backendMatch ? backendMatch.currentQty : 0;
  //       const requested = req.quantity;
  //       const diff = requested - current;

  //       if (diff > 0) additionalQty += diff;
  //       else satisfiedCount++;
  //       const mappedLinkedJobs = (backendMatch?.linkedJobs || []).map((job: any) => ({
  //         ...job,
  //         isSelected: false
  //       }));

  //       return {
  //         componentName: sourceItem?.componentName || 'Unknown Component',
  //         icon: this.getComponentIcon(i),
  //         current,
  //         requested,
  //         diff,
  //         makerName: backendMatch?.makerName || backendMatch?.maker || '-',
  //         modelNo: backendMatch?.modelNo || '-',
  //         linkedJobs: mappedLinkedJobs,
  //         linkedSpares: backendMatch?.linkedSpares || [],
  //         isExpanded: false
  //       };
  //     });

  //     const pendingCount = items.filter((i: any) => i.diff > 0).length;
  //     const initialCount = 30;
  //     return {
  //       vesselId,
  //       vesselName: this.getVesselName(vesselId),
  //       items,
  //       visibleCount: initialCount,
  //       visibleItems: items.slice(0, initialCount),
  //       pendingCount: pendingCount,
  //       isExpanded: this.selectedVessel.length === 1,
  //       colorClass: this.getVesselColorClass(index)
  //     };
  //   });

  //   this.reviewData = {
  //     vesselsCount: this.selectedVessel.length,
  //     componentsCount: plannedRequest.length,
  //     additionalQty,
  //     satisfiedCount,
  //     vesselGroups
  //   };
  // }

  processReviewData(plannedRequest: any[], backendCounts: any[]) {
    let additionalQty = 0;
    let satisfiedCount = 0;

    const vesselGroups = this.selectedVessel.map((vId: any, index: number) => {
      const vesselId = Number(vId);

      const items = plannedRequest.map((req: any, i: number) => {
        const sourceItem = this.dataSource.find(
          (d: any) => d.macComponentId === req.macComponentId,
        );

        const backendMatch = backendCounts.find(
          (b: any) =>
            Number(b.vesselId) === vesselId &&
            Number(b.macComponentId) === Number(req.macComponentId),
        );

        const current = backendMatch ? backendMatch.currentQty : 0;
        const requested = req.quantity;
        const diff = requested - current;

        if (diff > 0) additionalQty += diff;
        else satisfiedCount++;

        // MAPPED JOBS - Default isSelected: true
        const mappedLinkedJobs = (backendMatch?.linkedJobs || []).map(
          (job: any) => ({
            ...job,
            isSelected: true,
          }),
        );

        // MAPPED SPARES - Default isSelected: true
        const mappedLinkedSpares = (backendMatch?.linkedSpares || []).map(
          (spare: any) => ({
            ...spare,
            isSelected: true,
          }),
        );

        return {
          componentName: sourceItem?.componentName || 'Unknown Component',
          icon: this.getComponentIcon(i),
          current,
          requested,
          diff,
          linkedJobs: mappedLinkedJobs,
          linkedSpares: mappedLinkedSpares,
          isExpanded: false,

          selectAllJobs: mappedLinkedJobs.length > 0,
          selectAllSpares: mappedLinkedSpares.length > 0,
        };
      });

      const pendingCount = items.filter((i: any) => i.diff > 0).length;

      return {
        vesselId,
        vesselName: this.getVesselName(vesselId),
        items,
        pendingCount: pendingCount,
        isExpanded: index === 0,
        colorClass: this.getVesselColorClass(index),
      };
    });

    this.reviewData = {
      vesselsCount: this.selectedVessel.length,
      componentsCount: plannedRequest.length,
      additionalQty,
      satisfiedCount,
      vesselGroups,
    };
  }

  toggleAllJobs(item: any, event: any) {
    const checked = event.target.checked;
    item.selectAllJobs = checked;
    item.linkedJobs.forEach((job: any) => (job.isSelected = checked));
  }

  checkJobSelection(item: any) {
    // If any single job is unchecked, uncheck the header 'Select All' checkbox
    item.selectAllJobs =
      item.linkedJobs.length > 0 &&
      item.linkedJobs.every((job: any) => job.isSelected);
  }

  toggleAllSpares(item: any, event: any) {
    const checked = event.target.checked;
    item.selectAllSpares = checked;
    item.linkedSpares.forEach((spare: any) => (spare.isSelected = checked));
  }

  checkSpareSelection(item: any) {
    // If any single spare is unchecked, uncheck the header 'Select All' checkbox
    item.selectAllSpares =
      item.linkedSpares.length > 0 &&
      item.linkedSpares.every((spare: any) => spare.isSelected);
  }

  trackByItem(index: number, item: any): number {
    return item.macComponentId;
  }

  toggleComponentRow(item: any) {
    item.isExpanded = !item.isExpanded;
  }

  toggleVesselCard(v: any) {
    v.isExpanded = !v.isExpanded;
    if (v.isExpanded) {
      v.visibleCount = 30;
      v.visibleItems = v.items.slice(0, 30);
    }
  }

  onVesselTableScroll(event: any, v: any) {
    const el = event.target;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 80) {
      if (v.visibleCount < v.items.length) {
        v.visibleCount = Math.min(v.visibleCount + 40, v.items.length);
        v.visibleItems = v.items.slice(0, v.visibleCount);
      }
    }
  }

  getVesselName(vesselId: number): string {
    const v = (this.vessels || []).find(
      (x: any) => Number(x.vesselId ?? x.id ?? x.value) === vesselId,
    );
    return v
      ? (v.vesselName ?? v.name ?? v.text ?? v.label)
      : `Vessel ${vesselId}`;
  }

  getComponentIcon(index: number): string {
    const icons = ['fa-cog', 'fa-database', 'fa-wrench'];
    return icons[index % icons.length];
  }

  getFilteredVesselGroups(): any[] {
    if (!this.reviewData?.vesselGroups) return [];
    if (!this.selectedVesselTab) return this.reviewData.vesselGroups;
    return this.reviewData.vesselGroups.filter(
      (g: any) => g.vesselId === this.selectedVesselTab,
    );
  }

  pendingCount(vessel: { items: { diff: number }[] }): number {
    return vessel.items.filter((i) => i.diff > 0).length;
  }

  getVesselColorClass(index: number): string {
    const classes = ['nx-border-blue', 'nx-border-green', 'nx-border-purple'];
    return classes[index % classes.length];
  }

  getBootstrapColor(index: number): string {
    const colors = ['primary', 'success', 'danger', 'warning', 'info'];
    return colors[index % colors.length];
  }
}
