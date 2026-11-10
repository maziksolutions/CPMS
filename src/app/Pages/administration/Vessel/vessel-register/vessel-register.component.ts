import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { RightsModel } from '../../../Models/page-rights';
import { ActivatedRoute, Router } from '@angular/router';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { administrationNavEnum, moduleEnum } from '../../../Shared/rights-enum';
import { DialogService } from 'primeng/dynamicdialog';
import { ImportDataComponent } from '../../../common/import-data/import-data.component';
declare let Swal, $: any;
@Component({
  selector: 'app-vessel-register',
  templateUrl: './vessel-register.component.html',
  styleUrls: ['./vessel-register.component.css'],
  providers: [DialogService]
})
export class VesselRegisterComponent implements OnInit{
  status: number = 0;
  shipTypes:any;@ViewChild('searchInput') searchInput: ElementRef;
  classifications:any;page: number = 1;engineTypes:any; searchForm: FormGroup; 
  engineModels:any;  PageTotal: number;
  ecdis:any;VesselId: any;
  rights:RightsModel;
  deletetooltip:any;
  vesselForm: FormGroup; flag; pkey: number = 0;
  dataSource:any[];
  selection:any[];Id: any;
  pageNumber: number = 0;
  rows: number = 20;
  constructor(private fb: FormBuilder,
    private exportExcelService: ExportExcelService, private route: ActivatedRoute,public dialog: DialogService, private swal: SwalToastService,private vesselManagementService:VesselManagementService,
    private router:Router, private userManagementService: UserManagementService, private unitMasterService:UnitmasterService) {  
    //     this.dataSource.filterPredicate = (data, filter: string) => {
    //   const accumulator = (currentTerm, key) => {
    //     return this.nestedFilterCheck(currentTerm, data, key);
    //   };
    //   const dataStr = Object.keys(data).reduce(accumulator, '').toLowerCase();
    //   // Transform the filter by converting it to lowercase and removing whitespace.
    //   const transformedFilter = filter.trim().toLowerCase();
    //   return dataStr.indexOf(transformedFilter) !== -1;
    // };   

  }
  nestedFilterCheck(search, data, key) {
    if (typeof data[key] === 'object') {
      for (const k in data[key]) {
        if (data[key][k] !== null) {
          search = this.nestedFilterCheck(search, data[key], k);
        }
      }
    } else {
      search += data[key];
    }
    return search;
  }
  ngOnInit(): void {  
    this.VesselId =atob(this.route.snapshot.paramMap.get('id')!);
      this.Id =atob(this.route.snapshot.paramMap.get('id')!);
    this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      excel: ['']
    });
    this.loadRights();
    this.loadData(0);
    this.loadShipTypes();
    this.loadClassifications();
    this.loadEngineTypes();
    this.loadEngineModels();
    this.loadECDISs();
  } 
  get sfm() { return this.searchForm.controls };
  loadRights(){
    this.userManagementService.checkAccessRight(moduleEnum.ADMINISTRATION,administrationNavEnum.vesselRegister).subscribe((response)=>{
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
  
  loadData(status: number) {
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('False');
    this.vesselManagementService.getVesselss(this.searchForm.value)
      .subscribe(response => {
        this.flag = status;
        this.dataSource = response.data;
        this.PageTotal = response.total;
      });
  }

  loadShipTypes() {
    this.vesselManagementService.getShipTypes(this.status)
      .subscribe((response) => {
        if (response.status) {
          this.shipTypes = response.data;
        } else {
          this.shipTypes = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  loadClassifications() {
    this.unitMasterService.getClassificationList(this.status)
      .subscribe((response) => {
        if (response.status) {
          this.classifications = response.data;
        } else {
          this.classifications = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  loadEngineTypes() {
    this.vesselManagementService.getEngineTypes(this.status)
      .subscribe((response) => {
        if (response.status) {
          this.engineTypes = response.data;
        } else {
          this.engineTypes = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  loadEngineModels() {
    this.vesselManagementService.getEngineModels(this.status)
      .subscribe((response) => {
        if (response.status) {
          this.engineModels = response.data;
        } else {
          this.engineModels = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  loadECDISs() {
    this.vesselManagementService.getECDIS(this.status)
      .subscribe((response) => {
        if (response.status) {
          this.ecdis = response.data;
        } else {
          this.ecdis = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }


  // onSubmit(form: any) {
  //   this.vesselManagementService.addVessel(form.value)
  //     .subscribe(data => {
  //       if (data.message == "data added") {
  //         this.swal.success('Added successfully.');
  //         this.clear();
  //         this.loadData(0);
  //       }

  //       else if (data.message == "updated") {
  //         this.swal.success('Data has been updated successfully.');
  //         this.clear();
  //         this.loadData(0);
  //       }
  //       else if (data.message == "duplicate") {
  //         this.swal.info('Data already exist. Please enter new data');
  //         this.loadData(0);
  //       }
  //       else if (data.message == "not found") {
  //         this.swal.info('Data exist not exist');
  //         this.loadData(0);
  //       }
  //       else {

  //       }
        
  //     });
  // }

  Updatedata(id) {
    // (document.getElementById('collapse1') as HTMLElement).classList.remove("collapse");
    // (document.getElementById('collapse1') as HTMLElement).classList.add("show");
    
    this.vesselManagementService.getVesselById(id)
      .subscribe((response) => {
        if (response.status) {
          this.vesselForm.patchValue(response.data);
          this.pkey = response.data.vesselId;
        }
      },
        (error) => {

        });
  }



  DeleteData() {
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
    const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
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
          this.vesselManagementService.archiveVessel(numSelected).subscribe(result => {
            this.selection=[];
            this.swal.success(message);
            this.loadData(this.flag);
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
    const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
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
          this.vesselManagementService.UnArchiveVessel(numSelected).subscribe(result => {
            this.selection=[];
            this.swal.success(message);
            this.loadData(this.flag);
          })

        }
      })

    } else {
      this.swal.info('Select at least one row')
    }


  }

  applyFilter() {
    this.page = 1; this.pageNumber = 0;
    this.loadData(this.flag);
  }
  clearSearchInput(){
    this.sfm.keyword.setValue('');
    this.applyFilter()
 }
 clear() {
  this.vesselForm.reset();
  this.vesselForm.controls.vesselId.setValue(0);
  this.vesselForm.controls.shipId.setValue(0);
  this.vesselForm.controls.fleetId.setValue(0);
  this.vesselForm.controls.classificationId.setValue(0);
  this.vesselForm.controls.engineTypeId.setValue(0);
  this.vesselForm.controls.engineModelId.setValue(0);
  this.vesselForm.controls.eCDIS1.setValue(0);
}
generateExcel() {
  this.sfm.pageNumber.setValue(this.pageNumber);
  this.sfm.pageSize.setValue(this.rows);
  this.sfm.excel.setValue('True');
  this.vesselManagementService.getVesselss(this.searchForm.value)
  .subscribe((response) => {
    if (response.data.length == 0)
    this.swal.info('No data to Export');
  else
  this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

  });
}
exportAsXLSX(data: any[]): void {
  data = data.map(item => ({
    Vessel: item.vesselName ,  Code: item.vesselCode, Owners: item.company?.companyName,ShipType: item.shipType.type,Flag: item.countryMaster.countryName, CallSign: item.callSign,IMO: item.imo,Status: item.isActive?'Active':'InActive'
  }));
  // data.forEach((item) => {
  //   delete item.engineTypeId,delete item.engineSubTypeId,delete item.engineModelId,delete item.vesselId,delete item.engineModel,
  //  delete item.classification,delete item.company, delete item.countryMaster, delete item.ecdis, delete item.engineType, delete item.shipType,
  //  delete item.shipId,delete item.classificationId,delete item.ownerId,delete item.disponentOwnerId,delete item.principalId,
  //  delete item.keelLaid,delete item.launched,delete item.launched,delete item.delivery,delete item.takeoverDate,delete item.handoverDate,
  //  delete item.builderId,delete item.commercialManager1,delete item.commercialManager2,delete item.crewmanager1,delete item.crewmanager2,
  //  delete item.techManager1,delete item.techManager2,delete item.bunkermanager1,delete item.bunkermanager2,delete item.suez,
  //  delete item.isHighVoltageEquipment,delete item.mainEngine,delete item.mCR,delete item.aauxEngine1,delete item.auxKw1,
  //  delete item.panama,delete item.pi,delete item.hm,delete item.deductible1,delete item.deductible2,delete item.serviceSpeed,
  //     delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
  // })
  this.exportExcelService.exportAsExcelFile(data, 'Vessel Register', 'Vessel Register');
}

exportLoadSheet() {
  var data;
  const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
  if (numSelected.length > 0) {
    data = numSelected;
    data.forEach((item) => {
      delete item.engineTypeId,delete item.engineSubTypeId,delete item.engineType,item.engineModelId,item.vesselId,
        delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
    })
  }
  else
    data = [{ vesselName: '' }];
  this.exportExcelService.LoadSheet(data, 'VesselLoadSheet', 'Vessel Load Sheet',1);
}

openModal() {   
  const dialogRef = this.dialog.open(ImportDataComponent, {
    width: '500px',
    header: "Import Vessel",data:{modalTitle:"",tablename:"tblVessel",columname:"vesselName"},
  });
  dialogRef.onClose.subscribe(result => {
    if (result === 'success') {
      
    }
  });
}
onPageChange(event: any) {
  if (event == undefined) {

  }
  else {
  this.rows =  event.rows;
  this.pageNumber =  event.page;
  this.loadData(this.flag);
  }
}
getLink(Id)
{
  return `${btoa(Id)}`; 
}
}
