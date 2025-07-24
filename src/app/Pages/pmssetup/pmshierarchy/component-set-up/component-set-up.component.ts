import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import * as moment from 'moment';
import { TreeNode } from 'primeng/api';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { ExampleGroupFlatNode, TemplateTree } from 'src/app/Pages/Models/response-model';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { moduleEnum, pmsStepEnum } from 'src/app/Pages/Shared/rights-enum';
import { PmsgroupService } from 'src/app/services/pmsgroup.service';
import { PMSHierarchyService } from 'src/app/services/pmshierarchy.service';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { NgxUiLoaderService } from 'ngx-ui-loader';

declare let $: any;
@Component({
  selector: 'app-component-set-up',
  templateUrl: './component-set-up.component.html',
  styleUrls: ['./component-set-up.component.css']
})
export class ComponentSetUpComponent implements OnInit {
  dataSource: any[]; activeNode: any;
  GroupName: string = ""; GroupCode: string = ""; ParentGroup: string = ""; InventoryType: string = ""; Consumables: string = ""; AccountCode: string = "";
  selection: any[]; page: number = 1; workingPositions: any; storagePositions: any;
  ShiPmsId: any; flag; pageTotal: number; public dataSourceTree: any;
  Id: any; componentForm: FormGroup; updateCompForm: FormGroup;
  hasChild = (_: number, node: ExampleGroupFlatNode) => node.expandable;
  VesselId: any; makers: any;
  vesselDetail: any;
  vessels: any;
  deletetooltip: any;
  searchForm: FormGroup; updateSpareForm: FormGroup; JobEditForm: FormGroup;
  ComponentId: any;
  footPrint: any; pageSize = 20; currentPage = 0;
  ShipId: any;
  shipComponentId: any;
  linkedJob: any;
  linkedSpare: any;
  @ViewChild('searchInput') searchInput: Element;

  Task: boolean = false; TechForm: boolean = false; CompanyApproval: boolean = false; Inactivetoggle: boolean = false; Criticaltoggle: boolean = false; UnitBased: boolean = false; ConditionBased: boolean = false; AsRequired: boolean = false; frequencytype: any;
  frequency: number = 0; frequencywps = 0; frequencywpe = 0; alternatefrequencywps = 0; alternatefrequencywpe = 0;
  nonrvalue = 0; nonRoutinelimit = 0; windowperiodstart: any; windowperiodend: any; alternatefrequency: number = 0; responsibilities: any;
  nonrfvalue = 0; nonroutinevalue: any; alternatefrequencytype: any;
  spareAssemblies: any;
  startupAvg: any;
  errorMsg: any;
  fullData: any;
  rights: RightsModel;
  searchString: any = '';
  constructor(private router: Router, private fb: FormBuilder,
    private swal: SwalToastService, private route: ActivatedRoute, private pmsHierarchyService: PMSHierarchyService, private pmsService: PmsgroupService, private userManagementService: UserManagementService,
    private shipmasterService: ShipmasterService, private pmsgroupService: PmsgroupService, private typeService: TypemasterService, private loader: NgxUiLoaderService,) { }

  ngOnInit(): void {
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    }
    this.ShipId = atob(this.route.snapshot.paramMap.get('id')!);
    this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.pageSize],
      status: ['0'],
      keyword: [''],
      vesselId: ['0']
    });

    this.componentForm = this.fb.group({
      shipComponentId: [0],
      componentId: [0],
      componentName: ['', [Validators.required]],
      componentCode: ['', [Validators.required]],
      componentTypeId: ['', [Validators.required]],
      priorityId: ['', [Validators.required]],
      referenceCode1: [''],
      referenceCode2: [''],
      referenceCode3: [''],
      electronicCode: [''],
      quantity: ['', [Validators.required]],
      critical: [''],
      environmentlyCritical: [''],
      unitBased: [''],
      rotate: [''],
      ffa: [''],
      lsa: [''],
      ppe: [''],
      spare: [''],
      tools: [''],
      instrument: [''],
      calibrationEquipment: [''],
      inactive: [''],
      power: [''],
      poles: [''],
      rpm: [''],
      volts: [''],
      amPs: [''],
      hz: [''],
      firingOrder: [''],
      frameType: [''],
      specifications: [''],
      makerId: [''],
      dateofManufacture: [''],
      categoryId: ['', [Validators.required]],
      modelNo: [''],
      drawingNo: [''],
      serialNo: [''],
      partNo: [''],
      installationDate: [],
      shipComponentName: [''],
      vesselId: [''],
      spareAssemblyId: ['']
    });

    this.updateCompForm = this.fb.group({
      shipComponentId: [0],
      componentId: [0],
      shipComponentName: ['', [Validators.required]],
      shipComponentCode: ['', [Validators.required]],
      componentTypeId: ['', [Validators.required]],
      priorityId: ['', [Validators.required]],
      referenceCode1: [''],
      referenceCode2: [''],
      referenceCode3: [''],
      electronicCode: [''],
      quantity: ['', [Validators.required]],
      critical: [''],
      environmentlyCritical: [''],
      unitBased: [''],
      rotate: [''],
      ffa: [''],
      lsa: [''],
      ppe: [''],
      spare: [''],
      tools: [''],
      instrument: [''],
      calibrationEquipment: [''],
      inactive: [''],
      power: [''],
      poles: [''],
      rpm: [''],
      volts: [''],
      amPs: [''],
      hz: [''],
      firingOrder: [''],
      frameType: [''],
      specifications: [''],
      makerId: [''],
      dateofManufacture: [''],
      categoryId: ['', [Validators.required]],
      modelNo: [''],
      drawingNo: [''],
      serialNo: [''],
      partNo: [''],
      installationDate: [],
      vesselId: [''],
      storeLocationId: [''],
      workLocationId: [''],
      status: ['']
    });

    this.JobEditForm = this.fb.group({
      shipComponentJobLinkId: [0],
      vesselId: [this.VesselId],
      shipComponentId: [''],
      shipMaintenanceId: [''],
      jobCode: [''],
      jobName: ['', [Validators.required]],
      isInactive: ['', [Validators.required]],
      isCritical: ['', [Validators.required]],
      jobDescription: ['', [Validators.required]],
      procedure: [''],
      responsibilityId: ['0', [Validators.required]],
      frequencyType: ['', [Validators.required]],
      frequency: ['', [Validators.required]],
      alternateFrequencyType: [''],
      alternateFrequency: [''],
      lastDoneDate: [''],
      nextScheduleDate: [''],
      estScheduleDate: [''],
      windowStart: [''],
      windowEnd: [''],
      asRequired: [''],
      companyApproval: [''],
      techForm: [''],
      task: [''],
      manualWindow: ['']
    });

    this.updateSpareForm = this.fb.group({
      shipComponentSpareId: [''],
      shipComponentId: [''],
      spareAssemblyId: ['', [Validators.required]],
      shipSpareId: ['0', [Validators.required]],
      drawingNo: [''],
      partNo: ['0'],
      modelNo: [''],
      quantity: [''],
      drgPosition: ['0']
    })
    this.loadSetUpById();
    this.loadPositions();
     this.loadStoragePositions();
     this.loadMaker();
     this.loadTemplateTree();
     this.loadSpareAssembly();
     this.loadResponsibility();
     this.loadRights();
  }
  get sfm() { return this.searchForm.controls };

  loadMaker() {
    this.typeService.getMakers(0)
      .subscribe({
        next: (response) => {
          if (response.status) {
            this.makers = response.data;
          } else {
            this.makers = [];
          }
        },
        error: (error) => {
          console.log(error);
        }
      })
  }


  loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, pmsStepEnum.componentSetUp).subscribe((response) => {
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



  loadSetUpById() {
    this.pmsHierarchyService.GetPMSSetUp(0, this.ShipId).subscribe({
      next: (response) => {
        if (response.status) {
          this.vesselDetail = response.data.filter(x => x.vesselId == this.ShipId)[0];
        } else {
          this.vesselDetail = [];
        }
      },
      error: (error) => {
        console.log(error);
      }
    })
  }


  //#region Get Component Tree
  // filterChanged(x: any) {
  //   var filterText=x.target.value;
  //   this.filter(filterText);
  //   if(filterText)
  //   {
  //     this.treeControl.expandAll();
  //   } else {
  //     this.treeControl.collapseAll();
  //     // this.treeControl.expandAll();
  //   }
  // }

  // recurseOnSubTasks(elem) {
  //   const filteredSubTasks = elem.subTasks
  //     .filter(subTask => !subTask.endDate)
  //     .map(subTask => recurseOnSubTasks(subTask))

  //   return {
  //     ...elem,
  //     subTasks: filteredSubTasks
  //   }
  // }



  public filter(filterText: string) {
    debugger
    let filteredTreeData;
    if (filterText) {
      filteredTreeData = this.fullData.map(r => ({ ...r, group: r.subGroup?.filter(c => c.groupName?.toLocaleLowerCase().indexOf(filterText.toLocaleLowerCase()) > -1) }))
        .filter(r => r.subGroup?.length > 0);

      // filteredTreeData = this.fullData.filter(d =>  (d.subGroup?.groupName!=null && d.subGroup?.groupName!=undefined && d.subGroup?.groupName.toLocaleLowerCase().indexOf(filterText.toLocaleLowerCase()) > -1));      

    } else {
      filteredTreeData = this.fullData;
    }
    this.dataSourceTree.data = filteredTreeData;
    // Build the tree nodes from Json object. The result is a list of `TodoItemNode` with nested
    // file node as children.
    // const data = this.bindData(filteredTreeData);
  }

  // define method
  loadTemplateTree() {
    this.pmsHierarchyService.getTemplateTreeBySP(0)
      .subscribe((data: TemplateTree[]) => {
        debugger
        this.fullData = data;
        this.dataSourceTree = this.transformData(data);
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
          subGroup: node.subGroup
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
  private transformer = (node: TemplateTree, level: number) => {
    return {
      expandable: !!node.subGroup && node.subGroup.length > 0,
      groupName: node.groupName,
      groupId: node.groupId,
      type: node.type,
      level,
    };
  }
  // treeControl = new FlatTreeControl<ExampleGroupFlatNode>(
  //   node => node.level, node => node.expandable
  // );

  // treeFlattener = new MatTreeFlattener(
  //   this.transformer, node => node.level, node => node.expandable, node => node.subGroup
  // );

  //#endregion
  //#region get component On Click

  GetComponentData(id) {
    debugger
    if (this.ShipId <= 0 || this.ShipId == undefined) {
      this.swal.error('Please select vessel first');
    }
    else {
      this.ComponentId = id;
      this.pmsService.GetComponentSetId(id).subscribe({
        next: (response) => {
          if (response.status) {
            this.componentForm.patchValue(response.data);
            if (response.data.installationDate != null && response.data.installationDate != undefined)
              this.componentForm.controls.installationDate.setValue(response.data.installationDate.split("T")[0]);
          }
        },
        error: (error) => {
        }
      });
      this.GetPMSFootPrint();
      this.linkedJob = [];
      this.linkedSpare = [];
    }
  }
  GetPMSFootPrint() {
    this.pmsHierarchyService.GetPMSFootPrint(this.ComponentId, this.ShipId).subscribe({
      next: (response) => {
        if (response.status) {
          this.footPrint = response.data;
        }
        else {
          this.footPrint = [];
        }
      },
      error: (error) => {
      }
    });
  }

  GetLinkedJobs(id) {
    this.shipComponentId = id;
    $('tr').removeClass('activeRow');
    $('#' + id).parent().addClass('activeRow');
    this.pmsHierarchyService.ShipLinkedJobs(id).subscribe({
      next: (response) => {
        if (response.status) {
          this.linkedJob = response.data;
        }
        else {
          this.linkedJob = [];
        }
      },
      error: (error) => {
      }
    });

    this.GetLinkedSpares(id);
  }

  onShipSelected(shipId) {
    this.ShipId = shipId;
  }

  onSubmit() {
    this.loader.start();
    const formData = new FormData();
    if (this.ComponentId > 0)
      this.componentForm.controls.componentId.setValue(this.ComponentId);
    this.componentForm.controls.shipComponentName.setValue(this.componentForm.controls.componentName.value);
    this.componentForm.controls.vesselId.setValue(this.ShipId);
    formData.append('data', JSON.stringify(this.componentForm.value));

    this.pmsHierarchyService.AddShipComponents(formData)
      .subscribe(data => {
        if (data.message == "data added") {
          this.swal.success('Added successfully.');
          this.loader.stop();
          this.GetPMSFootPrint();
        }
        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.loader.stop();
          this.GetPMSFootPrint();
        }
        else if (data.message == "exist") {
          this.swal.info('Data already exist.');
        }
        else if (data.message == "extra") {
          this.swal.info('Extra components are deleted successfully.');
          this.GetPMSFootPrint();
        }
        else {
        }
      });
      this.loader.stop();
  }
  //#endregion
  loadPositions() {
    this.shipmasterService.getworkingPositions(0).subscribe({
      next: (response) => {
        debugger
        if (response.status) {
          this.workingPositions = response.data;
        } else {
          this.workingPositions = [];
        }
        console.log(this.workingPositions)
      },
      error: (error) => {
        console.log(error);
      }
    })
  }
  loadStoragePositions() {
    this.shipmasterService.getStoragePositions(0).subscribe({
      next: (response) => {
        if (response.status) {
          this.storagePositions = response.data;
        } else {
          this.storagePositions = [];
        }
      },
      error: (error) => {
        console.log(error);
      }
    })
  }

  closeModal() {
    $("#addModal").modal('hide');
  }

  updateShipComponent() {
    const formData = new FormData();
    formData.append('data', JSON.stringify(this.updateCompForm.value));
    this.shipmasterService.AddShipPmsComponentMaster(formData)
      .subscribe(data => {
        if (data.message == "data added") {
          this.swal.success('Added successfully.');
          this.closeModal();
          this.GetPMSFootPrint();
        }
        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.closeModal();
          this.GetPMSFootPrint();
        }
        else if (data.message == "exist") {
          this.swal.info('Data already exist.');
        }
        else if (data.message == "extra") {
          this.swal.info('Extra components are deleted successfully.');
          this.GetPMSFootPrint();
        }
        else {
        }
      });
  }


  updateShipComp(shipComponentId) {
    this.shipmasterService.GetShipPmsComponentyId(shipComponentId).subscribe({
      next: (response) => {
        if (response.status) {
          this.updateCompForm.patchValue(response.data);
          this.updateCompForm.get('installationdate')?.patchValue(this.formatDate(response.data.installationDate));
        }
      },
      error: (error) => {
      }
    });
  }

  private formatDate(date) {
    const d = new Date(date);
    let month = '' + (d.getMonth() + 1);
    let day = '' + d.getDate();
    const year = d.getFullYear();
    if (month.length < 2) month = '0' + month;
    if (day.length < 2) day = '0' + day;
    return [day, month, year].join('-');
  }
  GetLinkedSpares(id) {
    this.pmsHierarchyService.ShipLinkedSpares(id).subscribe({
      next: (response) => {
        if (response.status) {
          this.linkedSpare = response.data;
        }
        else {
          this.linkedSpare = [];
        }
      },
      error: (error) => {
      }
    });
  }

  updateShipSpare(Id) {
    this.pmsHierarchyService.shipSparesById(Id).subscribe({
      next: (response) => {
        if (response.status) {
          this.updateSpareForm.patchValue(response.data);
        }
      },
      error: (error) => {
      }
    });
  }

  closeSpareModal() {
    $("#addSpareModal").modal('hide');
  }

  updateSpareData() {
    const formData = new FormData();
    formData.append('data', JSON.stringify(this.updateSpareForm.value));
    this.pmsHierarchyService.AddShipSpare(formData)
      .subscribe(data => {
        if (data.message == "data added") {
          this.swal.success('Data has been updated successfully.');
          this.closeSpareModal();
          this.GetLinkedSpares(this.shipComponentId);
        }
        else if (data.message == "exist") {
          this.swal.info('Data already exist.');

        }
        else {
        }
      });
  }


  //#region update Maintennance
  UpdateMaintenanceData(id, shipComponentId) {
    this.shipmasterService.GetComponentJobLinkById(id).subscribe({
      next: (response) => {
        if (response.status) {
          this.JobEditForm.patchValue(response.data);
          this.JobEditForm.controls.jobName.setValue(response.data.maintenance?.jobName);
          if (response.data.lastDoneDate != null && response.data.lastDoneDate != undefined)
            this.JobEditForm.controls.lastDoneDate.setValue(response.data.lastDoneDate.split("T")[0]);

          if (response.data.nextScheduleDate != null && response.data.nextScheduleDate != undefined)
            this.JobEditForm.controls.nextScheduleDate.setValue(response.data.nextScheduleDate.split("T")[0]);

          if (response.data.estScheduleDate != null && response.data.estScheduleDate != undefined)
            this.JobEditForm.controls.estScheduleDate.setValue(response.data.estScheduleDate.split("T")[0]);
        }
      },
      error: (error) => {
      }
    });
    //  $("#editJobModal").modal('show');
    this.loadCounterName(shipComponentId);
  }
  closeJobEditModal() {
    $("#editJobModal").modal('hide');
  }

  // calculatewindowsday(value) {
  //   if (value == "frequency") {
  //     var ftype = this.frequencytype;
  //     var fq = this.frequency;
  //     if (ftype == "Weekly" && fq != 0) {
  //       var total = fq * 7;
  //       var finaldays = total * 5 / 100;
  //       this.frequencywps = finaldays;
  //       this.frequencywpe = finaldays;
  //       this.nonrvalue = total * this.nonRoutinelimit / 100;
  //     }
  //     else if (ftype == "Monthly" && fq != 0) {
  //       var total = fq * 30;
  //       var finaldays = total * 5 / 100;
  //       this.frequencywps = finaldays;
  //       this.frequencywpe = finaldays;
  //       this.nonrvalue = total * this.nonRoutinelimit / 100;
  //     }
  //     else if (ftype == "Yearly" && fq != 0) {
  //       var total = fq * 365;
  //       var finaldays = total * 5 / 100;
  //       this.frequencywps = finaldays;
  //       this.frequencywpe = finaldays;
  //       this.nonrvalue = total * this.nonRoutinelimit / 100;
  //     }
  //     this.windowperiodstart = this.frequencywps;
  //     this.windowperiodend = this.frequencywpe;
  //   }
  //   else {
  //     var fq = this.alternatefrequency;
  //     var finaldays = fq * 3 / 100;
  //     this.alternatefrequencywps = finaldays;
  //     this.alternatefrequencywpe = finaldays;
  //     this.windowperiodstart = this.alternatefrequencywps;
  //     this.windowperiodend = this.alternatefrequencywpe;
  //     this.nonrfvalue = fq * this.nonRoutinelimit / 100;
  //   }
  //   if (this.frequencywps != 0 && this.alternatefrequencywps != 0) {
  //     this.windowperiodstart = this.frequencywps + '(' + this.alternatefrequencywps + ')';
  //     this.windowperiodend = this.frequencywpe + '(' + this.alternatefrequencywpe + ')';
  //     this.nonroutinevalue = this.nonrvalue + '(' + this.nonrfvalue + ')';
  //   }
  //   else if (this.frequencywps != 0) {
  //     this.windowperiodstart = this.frequencywps;
  //     this.windowperiodend = this.frequencywpe;
  //     this.nonroutinevalue = this.nonrvalue;
  //   }
  //   else if (this.alternatefrequencywps != 0) {
  //     this.windowperiodstart = this.alternatefrequencywps;
  //     this.windowperiodend = this.alternatefrequencywpe;
  //     this.nonroutinevalue = this.nonrfvalue;
  //   }

  //   this.calculateDue();
  // }

  calculatewindowsday(value) {
    if (this.alternatefrequencytype == 'null') {
      this.alternatefrequencywps = 0;
      this.alternatefrequency = 0;
    }
    else {
      if (this.alternatefrequency > 0) {

        var fq = this.alternatefrequency;
        var finaldays = (fq * 3 / 100) / 24;
        this.alternatefrequencywps = Math.ceil(finaldays);
        this.nonrfvalue = Math.ceil((fq * this.nonRoutinelimit / 100) / 24);
      }
      else {
        this.alternatefrequencywps = 0;
      }
    }
    if (this.frequencytype == 'null') {
      this.frequencywps = 0;
      this.frequency = 0;
    }
    else {
      var ftype = this.frequencytype;
      var fq = this.frequency;
      if (ftype == "Weekly" && fq != 0) {
        var total = fq * 7;
        var finaldays = total * 5 / 100;
        this.frequencywps = Math.ceil(finaldays);
        this.nonrvalue = Math.ceil(total * this.nonRoutinelimit / 100);
      }
      if (ftype == "Monthly" && fq != 0) {
        var total = fq * 30;
        var finaldays = total * 5 / 100;
        this.frequencywps = Math.ceil(finaldays);
        this.nonrvalue = Math.ceil(total * this.nonRoutinelimit / 100);
      }
      if (ftype == "Yearly" && fq != 0) {
        var total = fq * 365;
        var finaldays = total * 5 / 100;
        this.frequencywps = Math.ceil(finaldays);
        this.nonrvalue = Math.ceil(total * this.nonRoutinelimit / 100);
      }
    }

    if (this.frequencywps != 0 && this.alternatefrequencywps != 0) {
      this.windowperiodstart = (this.frequencywps > this.alternatefrequencywps) ? this.alternatefrequencywps : this.frequencywps;
      this.windowperiodend = (this.frequencywps > this.alternatefrequencywps) ? this.alternatefrequencywps : this.frequencywps;
      this.nonroutinevalue = (this.nonrvalue > this.nonrfvalue) ? this.nonrfvalue : this.nonrvalue;
    }
    else if (this.frequencywps != 0) {
      this.windowperiodstart = this.frequencywps;
      this.windowperiodend = this.frequencywps;
      this.nonroutinevalue = this.nonrvalue;
    }
    else if (this.alternatefrequencywps != 0) {
      this.windowperiodstart = this.alternatefrequencywps;
      this.windowperiodend = this.alternatefrequencywps;
      this.nonroutinevalue = this.nonrfvalue;
    }
    else {
      this.windowperiodstart = 0;
      this.windowperiodend = 0;
      this.nonroutinevalue = 0;
    }
  }
  loadResponsibility() {
    this.userManagementService.getUserPostions(0).subscribe({
      next: (response) => {
        if (response.status) {
          this.responsibilities = response.data;
        } else {
          this.responsibilities = [];
        }
      },
      error: (error) => {
        console.log(error);
      }
    })
  }

  onComponentJobEditSubmit() {
    this.loader.start();
    const formData = new FormData();
    formData.append('data', JSON.stringify(this.JobEditForm.value));
    this.shipmasterService.AddComponentJobLink(formData)
      .subscribe(data => {
        if (data.message == "data added") {
          this.swal.success('Added successfully.');
          this.loader.stop();
          this.JobEditForm.reset();
          this.closeJobEditModal();
          this.GetLinkedJobs(this.shipComponentId);
        }
        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.loader.stop();
          this.JobEditForm.reset();
          this.closeJobEditModal();
          this.GetLinkedJobs(this.shipComponentId);
        }
        else if (data.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
          this.loader.stop();
          this.GetLinkedJobs(this.shipComponentId);
        }
        else if (data.message == "not found") {
          this.swal.info('Data exist not exist');
          this.loader.stop();
          this.GetLinkedJobs(this.shipComponentId);
        }
        else {
        }

      });
      this.loader.stop();
  }
  //#endregion

  loadSpareAssembly() {
    this.shipmasterService.getspareAssembly(0).subscribe({
      next: (response) => {
        if (response.status) {
          this.spareAssemblies = response.data;
        } else {
          this.spareAssemblies = [];
        }
      },
      error: (error) => {
        console.log(error);
      }
    })
  }

  //#region Calculate

  // calculateDue() {
  //   var dueDate;
  //   var lastDonedate = new Date(this.JobEditForm.controls.lastDoneDate.value);
  //   var frqType = this.JobEditForm.controls.frequencyType.value;
  //   var frq = this.JobEditForm.controls.frequency.value;
  //   if (frqType == 'Weekly') {
  //     dueDate = moment(new Date(lastDonedate)).add(7*frq,'d').format("YYYY-MM-DD").toString();
  //   }
  //   else if (frqType == 'Monthly') {
  //     dueDate = moment(new Date(lastDonedate)).add(1*frq,'M').format("YYYY-MM-DD").toString();
  //   }
  //   else {
  //     dueDate =  moment(new Date(lastDonedate)).add(1*frq,'y').format("YYYY-MM-DD").toString();     
  //   }
  //   this.JobEditForm.controls.nextScheduleDate.setValue(dueDate);

  // }
  calculateDue() {
    var dueDate;
    var lastDonedate = new Date(this.JobEditForm.controls.lastDoneDate.value);
    var frqType = this.JobEditForm.controls.frequencyType.value;
    var frq = this.JobEditForm.controls.frequency.value;
    if (frqType == 'Weekly') {
      dueDate = moment(new Date(lastDonedate)).add(7 * frq, 'd').format("YYYY-MM-DD").toString();
    }
    else if (frqType == 'Monthly') {
      dueDate = moment(new Date(lastDonedate)).add(1 * frq, 'M').format("YYYY-MM-DD").toString();
    }
    else {
      dueDate = moment(new Date(lastDonedate)).add(1 * frq, 'y').format("YYYY-MM-DD").toString();
    }
    this.JobEditForm.controls.nextScheduleDate.setValue(dueDate);


    var estDueDate;
    var altFrq = this.JobEditForm.controls.alternateFrequency.value;
    if (this.startupAvg <= 0 || this.startupAvg == undefined) {
      this.errorMsg = 'Counter based due date cannot be calculated as startup avg is missing.';
    }
    else {
      if (altFrq > 0) {
        var days = altFrq / this.startupAvg;
        estDueDate = moment(new Date(lastDonedate)).add(days, 'd').format("YYYY-MM-DD").toString();
        this.JobEditForm.controls.estScheduleDate.setValue(estDueDate);
      }
    }
  }

  getDue(nextScheduleDate, estScheduleDate) {
    if (nextScheduleDate != '1970-01-01T00:00:00' && nextScheduleDate != null && estScheduleDate != null && estScheduleDate != '1970-01-01T00:00:00' && (nextScheduleDate < estScheduleDate)) {
      return nextScheduleDate;
    }
    else if ((nextScheduleDate == '1970-01-01T00:00:00' || nextScheduleDate == null) && (estScheduleDate != null && estScheduleDate != '1970-01-01T00:00:00'))
      return estScheduleDate;
    else if ((estScheduleDate == '1970-01-01T00:00:00' || estScheduleDate == null) && (nextScheduleDate != null && nextScheduleDate != '1970-01-01T00:00:00'))
      return nextScheduleDate;
  }


  loadCounterName(shipComponentId) {
    this.shipmasterService.GetCounterName(0, shipComponentId).subscribe({
      next: (response) => {
        if (response.status) {
          this.startupAvg = response.data.map(item => item.counter.startupAverage);
        }
      },
      error: (error) => {
        console.log(error);
      }
    })
  }

  //#endregion
  //manual Window Period
  setManualWindow(event) {
    if (event.currentTarget.checked == true) {
      $("#windowStart").attr("readonly", false);
      $("#windowEnd").attr("readonly", false);
    }
    else {
      $("#windowStart").attr("readonly", true);
      $("#windowEnd").attr("readonly", true);
    }
  }
  checkData() {
    const start = this.JobEditForm.controls.windowStart.value;
    const result = Math.ceil(start)
    this.JobEditForm.controls.windowStart.setValue(result)
  }
  checkEnd() {
    const start = this.JobEditForm.controls.windowEnd.value;
    const result = Math.ceil(start)
    this.JobEditForm.controls.windowEnd.setValue(result)
  }

  checkAsRequired() {
    if (this.JobEditForm.controls.asRequired.value == true) {
      this.JobEditForm.controls.frequency.disable();
      this.JobEditForm.controls.frequency.reset();
      this.JobEditForm.controls.frequencyType.disable();
      this.JobEditForm.controls.frequencyType.reset();
      this.JobEditForm.controls.alternateFrequencyType.disable();
      this.JobEditForm.controls.alternateFrequencyType.reset();
      this.JobEditForm.controls.alternateFrequency.disable();
      this.JobEditForm.controls.alternateFrequency.reset();

      this.JobEditForm.controls.manualWindow.setValue(false);
      this.windowperiodstart = 0;
      this.windowperiodend = 0;
      this.nonroutinevalue = 0;
    }
    else {
      this.JobEditForm.controls.frequency.enable();
      this.JobEditForm.controls.frequencyType.enable();
      this.JobEditForm.controls.alternateFrequencyType.enable();
      this.JobEditForm.controls.alternateFrequency.enable();
    }
  }


  //  filterParentNode(node: ExampleGroupFlatNode): boolean {
  //   if (
  //     !this.searchString ||
  //     node.groupName.toLowerCase().indexOf(this.searchString?.toLowerCase()) !==
  //       -1
  //   ) {
  //     return false
  //   }
  //   const descendants = this.treeControl.getDescendants(node)

  //   if (
  //     descendants.some(
  //       (descendantNode) =>
  //         descendantNode.groupName
  //           .toLowerCase()
  //           .indexOf(this.searchString?.toLowerCase()) !== -1
  //     )
  //   ) {
  //     return false
  //   }

  //   return true
  // }

  // search filter logic start
  filterLeafNode(node: ExampleGroupFlatNode): boolean {
    if (!this.searchString) {
      return false
    }
    return node.groupName.toLowerCase()
      .indexOf(this.searchString?.toLowerCase()) === -1

  }
}
