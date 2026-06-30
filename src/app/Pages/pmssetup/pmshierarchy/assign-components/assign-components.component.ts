import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { TreeNode } from 'primeng/api';
import { TemplateTree } from 'src/app/Pages/Models/response-model';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { MachineryService } from 'src/app/services/machinery.service';
import { PMSHierarchyService } from 'src/app/services/pmshierarchy.service';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { VesselLevelService } from 'src/app/services/vessel-level.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
declare let $: any;

@Component({
  selector: 'app-assign-components',
  templateUrl: './assign-components.component.html',
  styleUrls: ['./assign-components.component.css']
})
export class AssignComponentsComponent implements OnInit {
  vessels: any[];
  selectedVessel: string[] = [];
  selectVessel: string[] = [];
  dropdownVesselSetting: { 
    singleSelection: boolean; 
    idField: string; 
    textField: string; 
    selectAllText: string; 
    unSelectAllText: string; 
    itemsShowLimit: number; 
    allowSearchFilter: boolean; 
    tooltipField: string; 
    disabled: boolean 
  };
  public dataSourceTree: any;
  activeNode: any;
  storagePositions: any[];
  dataSource: any[];
  workPositions: any[];
  singleComponentWithVesselsForm: FormGroup;
  selectedComponents: string[] = [];
  isAllSelected: boolean = false;
  selectedComponentIds: Set<string> = new Set(); // Track selected component IDs

  constructor(
    private swal: SwalToastService, 
    private fb: FormBuilder,
    private pmsHierarchyService: PMSHierarchyService, 
    private vesselManagementService: VesselManagementService, 
    private shipmasterService: ShipmasterService, 
    private machineryService: MachineryService
  ) { }

  ngOnInit(): void {
    $('#assignComponents').removeClass('active');

    this.singleComponentWithVesselsForm = this.fb.group({
      macComponentId: [''],
      vesselIds: [''],
      componentIds: [''],
      storePositionId: [''],
      workPositionId: ['']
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
      disabled: false // Enable dropdown
    };
    
    this.loadVessels();
    this.loadTemplateTree();
    this.loadStoragePositions();
    this.loadWorkPositions();
  }

  get scvfm() { return this.singleComponentWithVesselsForm.controls };

  // Method to handle node selection in hierarchy
  onNodeSelect(node: any) {
    this.activeNode = node;
    // If the node is a component without children, load its components
    if (node.data && node.data.type === 'Component' && (!node.children || node.children.length === 0)) {
      this.loadShipComponentList(node.data.groupId);
    }
  }

  loadVessels() {
    this.vesselManagementService.vesselShort()
      .subscribe((response) => {
        if (response.status) {
          this.vessels = response.data;
          this.dropdownVesselSetting.disabled = false;
        } else {
          this.vessels = [];
        }
      },
      (error) => {
        console.log(error);
      })
  }

  onVesselSelect(event: any) {
    let isSelect = event.vesselId;
    if (isSelect) {
      this.selectedVessel.push(event.vesselId);
      this.scvfm.vesselIds.setValue(this.selectedVessel.join(','));
    }
  }

  onVesselSelectAll(event: any) {
    if (event) {
      this.selectedVessel = event.map((x: { vesselId: any; }) => x.vesselId);
      this.scvfm.vesselIds.setValue(this.selectedVessel.join(','));
    }
  }

  onVesselDeSelect(event: any) {
    let rindex = this.selectedVessel.findIndex(vesselId => vesselId == event.vesselId);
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
    this.pmsHierarchyService.getTemplateTreeNew()
      .subscribe((data: TemplateTree[]) => {
        this.dataSourceTree = this.transformData(data);
      });
  }

  transformData(data: TemplateTree[]): TreeNode[] {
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
      if (node.subGroup) {
        if (typeof node.subGroup === 'object' && !Array.isArray(node.subGroup)) {
          treeNode.children = this.transformData(Object.values(node.subGroup));
        } else {
          treeNode.children = this.transformData(node.subGroup);
        }
      }
      return treeNode;
    });
  }

  loadShipComponentList(id: number) {
    this.machineryService.getMachineryComponentsByLibId(id)
      .subscribe((response) => {
        if (response.status) {
          this.dataSource = response.data;
          $(".storePosition").attr("disabled", "disabled");
           $(".workPosition").attr("disabled", "disabled");
          // Initialize each item with isSelected flag
          this.dataSource.forEach(x => {
            x.isSelected = false;
            // Set default values for dropdowns
            x.storePosition = "0";
            x.workPosition = "0";
          });
          // Clear selected components tracking
          this.selectedComponentIds.clear();
          this.isAllSelected = false;
          this.selectedComponents = [];
        } else {
          this.dataSource = [];
        }
      },
      (error) => {
        console.log(error);
      })
  }

  loadStoragePositions() {
    this.shipmasterService.getStoragePositions(0)
      .subscribe((response) => {
        if (response.status) {
          this.storagePositions = response.data;
        } else {
          this.storagePositions = [];
        }
      },
      (error) => {
        console.log(error);
      })
  }

  loadWorkPositions() {
    this.shipmasterService.getworkingPositions(0)
      .subscribe((response) => {
        if (response.status) {
          this.workPositions = response.data;
        } else {
          this.workPositions = [];
        }
      },
      (error) => {
        console.log(error);
      })
  }

  toggleRow(item: any, event: any) {
    item.isSelected = event.target.checked;
    if (item.isSelected) {
      // Add to selected components set
      this.selectedComponentIds.add(item.macComponentId);
    } else {
      // Remove from selected components set
      this.selectedComponentIds.delete(item.macComponentId);
      // Reset dropdown values
      item.storePosition = "0";
      item.workPosition = "0";
      // Reset quantity input
      const quantityInput = document.getElementById('quantity' + item.macComponentId) as HTMLInputElement;
      if (quantityInput) {
        quantityInput.value = '1';
      }
    }
    
    // Update selectedComponents array
    this.selectedComponents = Array.from(this.selectedComponentIds);
    
    // Check if all are selected
    this.isAllSelected = this.dataSource.every(x => x.isSelected);
  }

  toggleAllRows(event: any) {
    const checked = event.target.checked;
    
    this.dataSource.forEach(item => {
      item.isSelected = checked;
      if (checked) {
        this.selectedComponentIds.add(item.macComponentId);
      } else {
        this.selectedComponentIds.delete(item.macComponentId);
        // Reset dropdown values
        item.storePosition = "0";
        item.workPosition = "0";
        const quantityInput = document.getElementById('quantity' + item.macComponentId) as HTMLInputElement;
        if (quantityInput) {
          quantityInput.value = '1';
        }
      }
    });
    
    this.selectedComponents = Array.from(this.selectedComponentIds);
    this.isAllSelected = checked;
  }

  onComponentVesselsSubmit() {
    // Validate vessel selection
    if (this.selectedVessel.length === 0) {
      this.swal.error('Please select at least one vessel.');
      return;
    }

    // Validate component selection
    if (this.selectedComponents.length === 0) {
      this.swal.error('Please select at least one component.');
      return;
    }

    let isValid = true;
    let jobPlanJson: any[] = [];

    // Loop through table rows
    $("#tblComponent tr").each(function () {
      const macComponentId = $(this).find("label:first").attr('id');
      // Check if this row has a checkbox and is selected
      const checkbox = $(this).find('input[type="checkbox"]');
      const isSelected = checkbox.is(':checked');
      
      // Only process selected rows
      if (isSelected && macComponentId) {
        const quantity = $('#quantity' + macComponentId).val() as string;
        
        // Validate quantity
        if (quantity !== undefined && quantity !== null && quantity !== '') {
          const qtyNum = parseInt(quantity);
          if (qtyNum < 0) {
            alert('Quantity cannot be less than 0');
            isValid = false;
            return false;
          }
          if (isNaN(qtyNum) || qtyNum === 0) {
            alert('Please enter a valid quantity (minimum 1)');
            isValid = false;
            return false;
          }
        }

        const storePositionId = $('#storePosition' + macComponentId).val() as string;
        const workPositionId = $('#workPosition' + macComponentId).val() as string;

        // Validate store position
        if (!storePositionId || storePositionId === '0') {
          alert('Please select Store Position for component: ' + $(this).find("label:first").text());
          isValid = false;
          return false;
        }

        // Validate work position
        if (!workPositionId || workPositionId === '0') {
          alert('Please select Work Position for component: ' + $(this).find("label:first").text());
          isValid = false;
          return false;
        }

        // Add to job plan
        jobPlanJson.push({
          macComponentId: macComponentId,
          quantity: quantity || '1',
          storePositionId: storePositionId,
          workPositionId: workPositionId
        });
      }
    });

    if (!isValid) {
      return;
    }

    if (jobPlanJson.length === 0) {
      this.swal.error('No selected components to save.');
      return;
    }

    // Prepare FormData
    const formData = new FormData();
    formData.append('data', JSON.stringify(jobPlanJson));
    formData.append('vesselIds', this.selectedVessel.join(','));

    // Send to API
    this.machineryService.AddComponentWithVessels(formData, this.selectedVessel.join(','))
      .subscribe(data => {
        if (data.message == "data saved") {
          this.swal.success('Components assigned to vessels successfully.');
          // Reset selections after successful save
          this.loadTemplateTree();
          this.resetForm();
        } else if (data.message == "data updated") {
          this.swal.success('Data has been updated successfully.');
          this.loadTemplateTree();
        } else if (data.message == "duplicate") {
          this.swal.info('Data already exists. Please enter new data');
          this.loadTemplateTree();
        } else if (data.message == "not found") {
          this.swal.info('Data does not exist');
          this.loadTemplateTree();
        } else {
          this.swal.error('An error occurred while saving.');
        }
      }, (error) => {
        console.error('Error saving components:', error);
        this.swal.error('An error occurred while saving. Please try again.');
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
    
    // Reset data source
    if (this.dataSource) {
      this.dataSource.forEach(x => {
        x.isSelected = false;
        x.storePosition = "0";
        x.workPosition = "0";
        const quantityInput = document.getElementById('quantity' + x.macComponentId) as HTMLInputElement;
        if (quantityInput) {
          quantityInput.value = '1';
        }
      });
    }
  }
}