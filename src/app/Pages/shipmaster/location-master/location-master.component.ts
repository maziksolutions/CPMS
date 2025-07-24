import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ExampleGroupFlatNode, ExampleLocationFlatNode, LocationTree } from '../../Models/response-model';
import { RightsModel } from '../../Models/page-rights';
import { Router } from '@angular/router';
import { PmsgroupService } from 'src/app/services/pmsgroup.service';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { PMSHierarchyService } from 'src/app/services/pmshierarchy.service';
import { environment } from 'src/environments/environment';
import { Keys } from '../../Shared/localKeys';
import { moduleEnum, shipMasterEnum } from '../../Shared/rights-enum';
import { TreeNode } from 'primeng/api';
import { NgxUiLoaderService } from 'ngx-ui-loader';
declare let Swal, $: any;
@Component({
  selector: 'app-location-master',
  templateUrl: './location-master.component.html',
  styleUrls: ['./location-master.component.css']
})
export class LocationMasterComponent implements OnInit{
  @ViewChild('searchInput') searchInput: ElementRef;
  @ViewChild('searchInputComp') searchInput2: ElementRef;
  selectionPositions:any[];
  searchForm: FormGroup; componentSearchForm: FormGroup;spareSearchForm: FormGroup;
  positionForm: FormGroup;
  selectedIndex: number;PositionId:any;
  parentSource: any;
  dataSource:any[];
  dataSourcePos:any[];vessels: any;
  page: number = 1; PageTotal: number=0;groupFrm: FormGroup;
  departments: any;PageTotalComp: number=0;PageTotalSpares: number=0;
  type: any;dataSourceChild:any[];
  dataSpareSource:any[];
  public dataSourceTree: any; shipId: any; ComponentId: any; footPrint: any; activeNode: any;
  hasChild = (_: number, node: ExampleGroupFlatNode) => node.expandable;
  alldepartments: any;
  locationGroupId: any;
  positionId: any;
  site: any;
  isChecked: boolean = true;
  location: any;
  vesselDepartments: any;
  locationName: any;
  isParent: boolean = false;
  targetLoc: string;
  rights:RightsModel;
  VesseId: any;
  VesselId: any;
  SelectedShipId: any;
  pageNumber: number = 0; pageNumberComp: number = 0; pageNumberSpare: number = 0;
  rows: number = 200; rowsComp: number = 200; rowsSpare: number = 200;
  constructor(private swal: SwalToastService, private pmsService: PmsgroupService, private router:Router,
    private pmsHierarchyService: PMSHierarchyService, private shipmasterService: ShipmasterService, private vesselManagementService: VesselManagementService,
    private userManagementService: UserManagementService,private fb: FormBuilder, private loader: NgxUiLoaderService,
  ){}

  ngOnInit(): void {
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined)
    {
     this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    }

    this.targetLoc = environment.location;
    this.selectedIndex = -1;
    this.groupFrm = this.fb.group({
      locationGroupId: [0],
      group: ['', [Validators.required]],
      site: [''],
      vesselId: [''],
      departmentId: [''],
      parentGroupId: [''],
      location: [''],
      asPosition: ['']
    });

    this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      vesselId: ['0'],
      componentId: ['0'],
      type: [''],
      location: [''],
      departmentId: ['']
    });
    this.componentSearchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rowsComp],
      status: ['0'],
      vesselId: ['0'],
      positionId: ['0'],
      keyword: [''],
    });
    this.spareSearchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rowsSpare],
      status: ['0'],
      vesselId: ['0'],
      positionId: ['0'],
      keyword: [''],
    });
    this.positionForm = this.fb.group({
      locationPositionId: [0],
      locationGroupId: ['0'],
      positionId: ['0'],
      vesselId: [''],
      positionIds: [''],
    })
    this.searchForm.controls.type.setValue('Vessel');
    this.searchForm.controls.location.setValue('Work');
    // this.loadPositions();
    //this.loadLocationTree('Default');

    if (this.targetLoc == 'Vessel')
      this.searchForm.controls.vesselId.setValue(environment.vesselId);


      
     // this.searchForm.controls.vesselId.patchValue(JSON.parse(localStorage.getItem('searchVessel') as string));
this.loadRights();
    this.loadDepartment();
    this.loadVessels();
    



  }

  ngAfterViewInit() {
    if (this.targetLoc == 'Vessel') {
      this.searchForm.controls.vesselId.setValue(environment.vesselId);
      this.searchForm.controls.vesselId.disable();
    }
    {
      if(localStorage.getItem('searchVessel')){
    this.searchForm.controls.vesselId.patchValue(JSON.parse(localStorage.getItem('searchVessel') as string));
      this.VesselId = localStorage.getItem('searchVessel');
      // this.loadData(0);
    }
      else{
        this.VesselId =null;
      }
    }
  }
  get pofm() { return this.positionForm.controls };
  get fm() { return this.groupFrm.controls };
  get sfm() { return this.searchForm.controls };
  get csfm() { return this.componentSearchForm.controls };
  get ssfm() { return this.spareSearchForm.controls };
  loadVessels() {
    this.vesselManagementService.getVessels(0)
      .subscribe((response) => {
        if (response.status) {
          this.vessels = response.data;
        } else {
          this.vessels = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }


  loadRights(){
    this.userManagementService.checkAccessRight(moduleEnum.PMS,shipMasterEnum.locationMaster).subscribe((response)=>{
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

 //#region   Manage Groups
 submitGroup() {
  this.VesselId = localStorage.getItem('searchVessel');
  if (this.VesselId <= 0) {
    this.swal.info("Please select vessel first.")
  }
  else {
    this.groupFrm.controls.vesselId.setValue(this.VesselId)
    this.groupFrm.controls.departmentId.setValue(this.searchForm.controls.departmentId.value)
    this.groupFrm.controls.location.setValue(this.location);
    if (this.isParent == true)
      this.groupFrm.controls.site.setValue('Peer');

    this.groupFrm.controls.parentGroupId.setValue(this.locationGroupId);

    this.loader.start();

    this.shipmasterService.addLocationGroup(this.groupFrm.value)
      .subscribe(data => {
        if (data.message == "data added") {
          this.swal.success('Added successfully.');
          this.loader.stop();
          this.loadLocationTree(this.location, 'Vessel');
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
   
}
openFleetModal() {
  this.VesselId = localStorage.getItem('searchVessel');
  if (this.VesselId <= 0) {
    this.swal.info("Please select vessel first.")
  }
  else {
    this.clear();
    this.LoadParentGroup();
    $("#addModal").modal('show');
  }
}
closeModal() {
  this.isParent = false;
  // this.locationGroupId=null;
  // this.locationName=null;    
  $('#addModal').modal('hide');
}

clear() {
  this.groupFrm.reset();
  $('#parentCheck').prop('checked', false);
  this.groupFrm.controls.locationGroupId.setValue(0);
  (document.getElementById('abc') as HTMLElement).focus();
}

loadDepartment() {
  this.userManagementService.getDepartment(0)
    .subscribe((response) => {
      if (response.status) {
        this.alldepartments = response.data;
        this.vesselDepartments = this.alldepartments.filter(x => x.siteDepartment == 'Vessel');
      } else {
        this.alldepartments = [];
        this.vesselDepartments = [];
      }
    },
      (error) => {
        console.log(error);
      })
}

LoadParentGroup() {
  this.departments = this.alldepartments.filter(x => x.siteDepartment == this.site);
  this.shipmasterService.getParentGroups(this.shipId, this.location)
    .subscribe((response) => {
      if (response.status) {
        this.parentSource = response.data;
        this.groupFrm.controls.parentGroupId.setValue('');
      } else {
        this.parentSource = [];
      }
    },
      (error) => {
        console.log(error);
      })
}
//#endregion

  // define method
  loadLocationTree(location, Site) {
    this.LoadPositions();
    this.VesselId = localStorage.getItem('searchVessel');
    // localStorage.setItem('searchVessel',this.VesselId)
    this.isParent = false;
    this.locationGroupId = null;
    this.locationName = null;
    this.dataSource = [];
    this.dataSourceChild = [];
    this.dataSourcePos = [];
    this.dataSpareSource = [];
    this.dataSourceTree = [];
    var departmentId = this.searchForm.controls.departmentId.value;
    if (this.VesselId <= 0) this.swal.info('Select vessel.');
    else if (Site == "") this.swal.info('Select site.');
    else if (departmentId <= 0 || departmentId == null) this.swal.info('Select departmnent.');
    else {
      this.shipId = this.VesselId;
      this.site = Site;
      this.location = location;
      this.shipmasterService.getLocationTree(this.VesselId, Site, location, departmentId)
        .subscribe((data: LocationTree[]) => {
          this.dataSourceTree=this.transformData(data);
        });
    }
  }

  transformData(data: LocationTree[]): TreeNode[] {
    // Your transformation logic here
    return data.map(node => {
      const treeNode: TreeNode = {
        label: node.group,
        data: {
          locationGroupId: node.locationGroupId,
          department: node.department,
          site: node.site,
          group: node.group,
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
  GetPositionLinking(id, name, type) {
    this.selectedIndex = -1;
    this.locationGroupId = id;
    this.locationName = name;
    if (this.isChecked) {
      this.type = type;
      this.dataSourceChild = [];
      this.dataSourcePos = [];
      this.dataSpareSource = [];
      this.shipmasterService.getLocationPositions(id)
        .subscribe(response => {
          this.dataSource = response.data;
          this.PageTotal = response.total;
          // this.dataSource = response.total;
        });
    }
    else {
      this.type = type;
      this.dataSource = [];
      this.dataSourceChild = [];
      this.dataSourcePos = [];
      this.dataSpareSource = [];

      this.locationGroupId = id;
      this.shipmasterService.ComponentsLocation(id, this.shipId)
        .subscribe((response) => {
          this.dataSourceChild = response.data;
        },
          (error) => {
            console.log(error);
          })

      //Get Spares by position
      this.shipmasterService.SparesByLocation(id, this.shipId)
        .subscribe((response) => {
          this.dataSpareSource = response.data;
        },
          (error) => {
            console.log(error);
          })
    }
  }
  openModalPos() {
    this.VesselId = localStorage.getItem('searchVessel');
    if (this.VesselId <= 0) {
      this.swal.info("Please select vessel first.")
    }
    else if (this.locationGroupId <= 0) {
      this.swal.info("Please select location to link positions.")
    }
    else {
      this.clearPositions();
      this.LoadPositions();
      $("#addModalPos").modal('show');
    }
  }
  closeModalPos() {
    this.clear();
    // this.spareParts=[];   
    $("#addModalPos").modal('hide');
  }

  clearPositions() {
    this.positionForm.reset();
    this.selectionPositions=[];
  }

  applyFilter(filterValue: string) {
    filterValue = filterValue.trim();
    filterValue = filterValue.toLowerCase();
    // this.dataSourcePos.filter = filterValue;
  }
  onPositionLinkSubmit() {
    this.VesselId = localStorage.getItem('searchVessel');
    const numSelected = this.dataSourcePos.filter((val) => this.selectionPositions?.includes(val));
    if (numSelected.length <= 0) {
      this.swal.error('There is no position selected');
      return;
    }
      this.loader.start();
    const formData = new FormData();
    if (this.VesselId > 0) {
      this.positionForm.controls.vesselId.setValue(this.VesselId);
      this.positionForm.controls.positionId.setValue(0);
      this.positionForm.controls.locationPositionId.setValue(0);
      this.positionForm.controls.locationGroupId.setValue(this.locationGroupId);
      this.positionForm.controls.positionIds.setValue(numSelected.map(x => x.positionId).join(','));
      formData.append('data', JSON.stringify(this.positionForm.value));
      this.shipmasterService.AddLocationPosition(formData)
        .subscribe(data => {
          if (data.message == "data added") {
            this.swal.success('Added successfully.');
              this.loader.stop();
            this.clearPositions();
            this.closeModalPos();
            this.GetPositionLinking(this.locationGroupId, this.locationName, this.type);
          }
          else if (data.message == "updated") {
            this.swal.success('Data has been updated successfully.');
              this.loader.stop();
            this.clearPositions();
            this.closeModalPos();
            this.GetPositionLinking(this.locationGroupId, this.locationName, this.type);
          }
          else if (data.message == "duplicate") {
            this.swal.info('Data already exist. Please enter new data');
              this.loader.stop();
            this.GetPositionLinking(this.locationGroupId, this.locationName, this.type);
          }
          else if (data.message == "not found") {
            this.swal.info('Data exist not exist');
              this.loader.stop();
            this.GetPositionLinking(this.locationGroupId, this.locationName, this.type);
          }
          else {
          }
        });
         
    }
     this.loader.stop();
  }
  GetComponentData(positionId, locationPositionId) {
    this.selectedIndex = locationPositionId;
this.PositionId = positionId;
this.VesselId = localStorage.getItem('searchVessel');
    //Get Componets by Position
    this.csfm.positionId.setValue(positionId);
    this.csfm.vesselId.setValue(this.VesselId);
    this.csfm.pageNumber.setValue(this.pageNumberComp);
    this.csfm.pageSize.setValue(this.rowsComp);
    this.shipmasterService.ComponentsPositions(this.componentSearchForm.value)
      .subscribe((response) => {
        this.dataSourceChild = response.data;
        this.PageTotalComp = response.total;
      },
        (error) => {
          console.log(error);
        })
    //Get Spares by position
    this.ssfm.positionId.setValue(positionId);
    this.ssfm.vesselId.setValue(this.VesselId);
    this.ssfm.pageNumber.setValue(this.pageNumberSpare);
    this.ssfm.pageSize.setValue(this.rowsSpare);
    this.shipmasterService.SparesByPositions(this.spareSearchForm.value)
      .subscribe((response) => {
        this.dataSpareSource = response.data;
        this.PageTotalSpares = response.total;

      },
        (error) => {
          console.log(error);
        })
  }
  ArchivePosition(locationPositionId) {
    Swal.fire({
      title: 'Are you sure?',
      text: 'Do you want to remove this position from this location.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'No'
    }).then((result) => {
      if (result.value) {
        this.shipmasterService.RemovePositionLink(locationPositionId)
          .subscribe((response) => {
            if (response.status) {
              this.swal.success('Location position is removed successfully.');
              this.GetPositionLinking(this.locationGroupId, this.locationName, this.type);
            }
            else
              this.swal.error('Error in data.')
          });
      }
    });
  }

//Remove groups only if no Child under it / No position added for it.
removeLocationGroup() {
  if (this.locationGroupId <= 0 || this.locationGroupId == undefined || this.locationGroupId == null) {
    this.swal.error('Please select location group');
  }
  else if (this.dataSource.length > 0) {
    this.swal.error('You cannot archive/remove this location. Positions are added under this location.')
  }
  else if (this.type == 'Parent') {
    this.swal.error('You cannot archive/remove this parent location.')
  }
  else {

    Swal.fire({
      title: 'Are you sure?',
      text: 'Do you want to remove this position from this location.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'No'
    }).then((result) => {
      if (result.value) {

        this.shipmasterService.RemoveLocationGroup(this.locationGroupId)
          .subscribe((response) => {
            if (response.status) {
              this.swal.success('Location position is removed successfully.');
             // this.loadLocationTree(this.shipId, this.location, this.site);
            }
            else
              this.swal.error('Error in data.')
          });
      }
    });
  }

}

applyComponentLinksFilter() {
  this.page = 1; this.pageNumberComp = 0;
  // this.dataSourceChild.filter = filterValue;
  this.GetComponentData(this.PositionId,this.selectedIndex)
}

applySpareFilter() {
  this.page = 1; this.pageNumberSpare = 0;
  // this.dataSpareSource.filter = filterValue;
  this.GetComponentData(this.PositionId,this.selectedIndex)
}


clearComponentSearchInput() {
this.csfm.keyword.setValue('');
  this.applyComponentLinksFilter()
}

clearSearchInput() {
  this.ssfm.keyword.setValue('');
  this.applySpareFilter();
}

LoadPositions() {
  var location = this.searchForm.controls.location.value;  
this.SelectedShipId = this.sfm.vesselId.value;

  this.shipmasterService.getPositionsLink(this.SelectedShipId)
    .subscribe(response => {
      this.dataSourcePos = response.data.filter(x => x.type == location);
    });
}
showPosition(event) {
  if (event.currentTarget.checked == true) {
    $('#div3').removeClass("col-lg-9");
    $('#div2').removeClass("d-none");
    $('#div3').addClass("col-lg-6");
    this.isChecked = true;
  }
  else {
    $('#div2').addClass("d-none");
    $('#div3').removeClass("col-lg-6");

    $('#div3').addClass("col-lg-9");

    this.isChecked = false;
  }
}
SetParent(event) {
  if (event.currentTarget.checked == true) {
    this.isParent = true;
  }
  else {
    this.isParent = false;
  }
}
onPageChange(event: any) {
  if (event == undefined) {

  }
  else {
  this.rows =  event.rows;
  this.pageNumber =  event.page;
  this.GetPositionLinking(this.locationGroupId,this.locationName,this.type);
  }
}
onPageChangeComponent(event: any) {
  if (event == undefined) {

  }
  else {
  this.rows =  event.rows;
  this.pageNumber =  event.page;
  this.GetComponentData(this.positionId,this.selectedIndex);
  }
}
  onPageChangeSpare(event: any) {
    if (event == undefined) {
  
    }
    else {
    this.rows =  event.rows;
    this.pageNumber =  event.page;
    this.GetComponentData(this.positionId,this.selectedIndex);
    }
}
}
