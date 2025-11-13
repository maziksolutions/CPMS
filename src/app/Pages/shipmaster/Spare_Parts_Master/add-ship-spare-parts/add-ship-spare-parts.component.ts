import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { moduleEnum, shipMasterEnum } from 'src/app/Pages/Shared/rights-enum';
import { PmsgroupService } from 'src/app/services/pmsgroup.service';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { environment } from 'src/environments/environment';
import { NgxUiLoaderService } from 'ngx-ui-loader';

declare let Swal, $: any;
@Component({
  selector: 'app-add-ship-spare-parts',
  templateUrl: './add-ship-spare-parts.component.html',
  styleUrls: ['./add-ship-spare-parts.component.css']
})
export class AddShipSparePartsComponent implements OnInit {
  flag; pkey: number = 0; VesselId: any; ShipSpareId: any;
  componentdataSource: any[];
  dataSourceAss: any[]; selected: any[];
  dataSource: any[]; @ViewChild('attachments') fileInput: ElementRef;
  shipSparePartsForm: FormGroup; otherfrm: FormGroup;
  componentName: any; page: number = 1; isMultiSelectDisable: boolean;
  componentSearchForm: FormGroup;
  PageTotal: number; componentPageTotal: number;
  spareAssemblies: any; userData: any[];
  listOfFiles: any[] = []; fileToUpload: File; fileUrl;
  fileList: File[] = []; myFiles: string[] = []; FileName: string = "Choose file";
  selection: any[];
  positions: any; categories: any;
  priorities: any;
  inventoryName: any;
  rights: RightsModel; Criticaltoggle: boolean = false; Hazardoustoggle: boolean = false; EnvironmentlyCriticaltoggle: boolean = false; Inactivetoggle: boolean = false; Toolstoggle: boolean = false;
  Instrumenttoggle: boolean = false; FFAtoggle: boolean = false; LSAtoggle: boolean = false; PPEtoggle: boolean = false; AutoReOrder: boolean = false; OwnerEssential: boolean = false;
  Assettoggle: boolean = false; selectionattachment: any[];
  attachmentdataSource: any[]; attachmenttypelist: any; attachmentfrm: FormGroup;
  VesselName: any;
  pageNumber: number = 0;
  rows: number = 200;
  atttachmentTotal: any;
  constructor(private fb: FormBuilder, private route: ActivatedRoute, private unitmasterService: UnitmasterService,
    private pmsService: PmsgroupService, private userManagementService: UserManagementService, private router: Router,
    public typemasterservice: TypemasterService, private swal: SwalToastService, private shipmasterService: ShipmasterService,
    private vesselManagementService: VesselManagementService, private loader: NgxUiLoaderService) { }

  ngOnDestroy() {
    $('#sparePartsMaster').removeClass('active');
  }
  ngAfterViewInit() {
    setTimeout(() => {
      $('#sparePartsMaster').addClass('active');
    }, 500)
  }
  ngOnInit(): void {

    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    }
    this.ShipSpareId = atob(this.route.snapshot.paramMap.get('id')!);
    this.VesselId = atob(this.route.snapshot.paramMap.get('vesselId')!);
    this.shipSparePartsForm = this.fb.group({
      shipSpareId: [0],
      vesselId: [this.VesselId],
      spareId: [''],
      inventoryCode: [''],
      inventoryName: ['', [Validators.required]],
      shipSpareAssemblyId: [''],
      makerReference: [''],
      referenceCode1: [''],
      referenceCode2: [''],
      referenceCode3: [''],
      minimumLevel: ['', [Validators.required]],
      rob: [''],
      locationId: [''],
      reservedQuantity: [''],
      capacity: [''],
      priorityId: [''],
      reOrderQty: [''],
      electronicCode: [''],  // readonly field
      categoryId: [''],
      partNo: [''],
      availableQty: [''],
      critical: [''],
      hazardous: [''],
      environmentlyCritical: [''],
      inactive: [''],
      tools: [''],
      instrument: [''],
      ffa: [''],
      lsa: [''],
      ppe: [''],
      autoReOrder: [''],
      isOwnerEssential: [''],
      partPositionNumber: [''],
      spareAssemblyName: [''],
    });
    this.otherfrm = this.fb.group({
      shipSpareId: [0],
      accountCode: [''],
      costCenter: [''],
      assetCost: [''],
      asset: [''],
    });
    this.attachmentfrm = this.fb.group({
      shipAttachmentId: [0],
      attachmentTypeId: ['', [Validators.required]],
      tableName: ['tblShipSpareMaster'],
      tablePkeyId: [this.ShipSpareId],
      pageName: ['Ship Spare Master'],
      attachment: [''],
      description: [''],
      vesselId: [this.VesselId]
    });
    this.componentSearchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      shipSpareId: [this.ShipSpareId]
    });

    this.loadRights();
    this.getVesselDetails();
    this.loadSpareAssembly();
    this.loadPosition();
    this.loadPriority();
    this.loadCategory();
    this.loadAttachmenttype();
    this.getdataById(this.ShipSpareId);
    this.loadComponentSpare();
    this.loadattachment(0);
    if (this.ShipSpareId > 0) {
      this.getdataById(this.ShipSpareId);
      //this.cancelEditComponent();
    }
  }
  get fm() { return this.shipSparePartsForm.controls };
  get cfm() { return this.componentSearchForm.controls };
  loadSpareAssembly() {
    this.shipmasterService.getspareAssemblyByVessel(0, this.VesselId)
      .subscribe((response) => {
        if (response.status) {
          this.spareAssemblies = response.data;
          (document.getElementById('abc') as HTMLElement).focus();
        } else {
          this.spareAssemblies = [];
          (document.getElementById('abc') as HTMLElement).focus();
        }
      },
        (error) => {
          console.log(error);
        })
  }
  clearSearchInput() {
    this.cfm.keyword.setValue('');
    this.ComponentfilteredData()
  }
  loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, shipMasterEnum.sparePartsMaster).subscribe((response) => {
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
  getVesselDetails() {
    this.vesselManagementService.getVesselById(atob(this.route.snapshot.paramMap.get('vesselId')!))
      .subscribe((response) => {
        if (response.status) {
          this.VesselName = response.data["vesselName"];
        } else {
          this.VesselName = "";
        }
      },
        (error) => {
          console.log(error);
        })
  }
  loadPosition() {
    this.shipmasterService.getVesselPositions(atob(this.route.snapshot.paramMap.get('vesselId')!))
      .subscribe((response) => {
        if (response.status) {
          this.positions = response.data;
        } else {
          this.positions = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  loadPriority() {
    this.typemasterservice.getPriorityList(0)
      .subscribe((response) => {
        if (response.status) {
          this.priorities = response.data.filter(x => x.priorityType == 'Inventory');
        } else {
          this.priorities = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  loadCategory() {
    this.typemasterservice.GetcategoryList(0)
      .subscribe((response) => {
        if (response.status) {
          this.categories = response.data.filter(x => x.categoryType == 'Inventory');
        } else {
          this.categories = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  getdataById(id) {
    this.shipmasterService.getSparePartsbyid(id)
      .subscribe((response) => {
        if (response.status) {
          this.shipSparePartsForm.patchValue(response.data);
          this.pkey = response.data.shipSpareId;
          this.otherfrm.patchValue(response.data);
          this.fm.spareAssemblyName.setValue(response.data.spareAssembly.spareAssembly);
          this.cancelEditComponent();
        }
      },
        (error) => {

        });
  }

  loadAttachmenttype() {
    this.typemasterservice.getAttachmentTypes(0)
      .subscribe(response => {
        if (response.status) {
          this.attachmenttypelist = response.data;
        } else {
          this.attachmenttypelist = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  onSubmitOther(form: any) {
    this.loader.start();
    let formValues = form.value;
    formValues.shipSpareId = this.ShipSpareId;
    const fmdata = new FormData();
    fmdata.append('data', JSON.stringify(formValues));
    this.shipmasterService.AddShipSparePartsOther(fmdata)
      .subscribe(res => {

        if (res.message == "data added") {
          this.swal.success('Added successfully.');
          this.loader.stop();
          this.cancelEditComponent();
        }
        else if (res.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.loader.stop();
          this.cancelEditComponent();
        }
        else if (res.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
          this.loader.stop();
        }
        else if (res.message == "not found") {
          this.swal.info('Data exist not exist');
          this.loader.stop();
        }
        else {
          (error) => {

          }

        }
      });
    this.loader.stop();
  }
  onSubmit() {
    this.loader.start();
    const formData = new FormData();
    // if(this.fm.vesselId.value==0){
    //   this.swal.error('Please select the vessel from list page then click om add button')
    //   return;
    // }
    formData.append('data', JSON.stringify(this.shipSparePartsForm.value));
    this.shipmasterService.AddShipSpareParts(formData)
      .subscribe(data => {
        this.componentName = this.fm.inventoryName.value;
        if (data.message == "data added") {
          this.swal.success('Added successfully.');
          this.loader.stop();
          this.ShipSpareId = data.componentId;
          this.cancelEditComponent();
        }

        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.loader.stop();
          //  this.ComponentId = data.componentId;
          this.cancelEditComponent();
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
          (error) => {

          }
        }
      });
    this.loader.stop();
  }
  ComponentfilteredData() {
    this.page = 1; this.pageNumber = 0;
    this.loadComponentSpare();
  }

  loadComponentSpare() {
    this.cfm.pageNumber.setValue(this.pageNumber);
    this.cfm.pageSize.setValue(this.rows);
    // this.pageSize = this.cfm.pageSize.value;
    this.cfm.shipSpareId.setValue(this.ShipSpareId);
    this.shipmasterService.GetComponentSpareList(this.componentSearchForm.getRawValue())
      .subscribe(response => {
        // this.inventoryName = this.fm.inventoryName.value;
        this.dataSource = response.data;
        this.componentPageTotal = response.total;
      });
  }

  //#region Attachment

  loadattachment(status: number) {
    this.selectionattachment = [];
    this.shipmasterService.getmattachment(status, 'Ship Spare Master', this.ShipSpareId)
      .subscribe(response => {
        this.inventoryName = this.fm.inventoryName.value;
        this.flag = status;
        this.attachmentdataSource = response.data;
        this.atttachmentTotal = response.total;
      });
    this.loadUser();
  }

  loadUser() {
    this.userManagementService.getLineManagers(0)
      .subscribe(response => {
        // console.log(response.data)
        this.userData = response.data;
      });
  }
  getUserName(userId) {
    var UserName = this.userData.filter(x => x.userId == userId);
    return UserName[0]?.firstName + ' ' + UserName[0]?.lastName;
  }

  Deleteattachment() {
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
    const numSelected = this.attachmentdataSource.filter((val) => this.selectionattachment?.includes(val));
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
          this.shipmasterService.archiveattachments(numSelected).subscribe(result => {
            this.selectionattachment = [];
            this.swal.success(message);
            this.loadattachment(this.flag);
          })
        }
      })
    } else {
      this.swal.info('Select at least one row');
    }
  }
  UnArchiveDataattachment() {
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
    const numSelected = this.attachmentdataSource.filter((val) => this.selectionattachment?.includes(val));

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
          this.shipmasterService.UnArchiveattachments(numSelected).subscribe(result => {
            this.selectionattachment = [];
            this.swal.success(message);
            this.loadattachment(this.flag);
          })

        }
      })

    } else {
      this.swal.info('Select at least one row')
    }


  }

  addAttachmentCollapse() {
    this.attachmentfrm.controls.shipAttachmentId.setValue(0);
    this.attachmentfrm.controls.attachmentTypeId.setValue('');
    this.fileUrl = undefined;
    this.myFiles = []; this.listOfFiles = [];
  }

  submitattachmentfrm(form: any) {

    if (this.ShipSpareId == 0) {
      this.swal.error('Please add (select) the maintenance ');
      return;
    }
    if (this.myFiles.length === 0 && this.fileUrl == undefined) {
      this.swal.error('Please add attachment.');
      return;
    }
    let formValues = form.value;
    formValues.shipSpareId = this.ShipSpareId;
    formValues.tablePkeyId = this.ShipSpareId;
    // this.attachmentfrm.controls.tablePkeyId.setValue(this.ShipSpareId);

    this.loader.start();
    const fmdata = new FormData();
    fmdata.append('data', JSON.stringify(formValues));
    if (this.fileToUpload != null) {
      this.myFiles.forEach((f) => fmdata.append('attachment', f));
      //fmdata.append('attachment', this.myFiles);
    }
    this.shipmasterService.addattachment(fmdata)
      .subscribe(res => {
        if (res.message == "data added") {
          this.swal.success('Added successfully.');
          this.loader.stop();
          this.clearattachmentfrm(); this.loadattachment(0);
          this.myFiles.length === 0;
          this.fileInput.nativeElement.value = null;
        }
        else if (res.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.loader.stop();
          this.clearattachmentfrm();
          this.loadattachment(0);
          this.myFiles.length === 0;
          this.fileInput.nativeElement.value = null;
        }
        else if (res.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
          this.loader.stop();
        }
        else if (res.message == "not found") {
          this.swal.info('Data exist not exist');
          this.loader.stop();
        }
        else {
          (error) => {

          }
        }
      });
    this.loader.stop();
  }
  clearattachmentfrm() {
    this.myFiles = []; this.listOfFiles = [];
    this.attachmentfrm.controls.attachmentTypeId.setValue('');
    this.attachmentfrm.controls.description.setValue('');
    (document.getElementById('collapse3') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse3') as HTMLElement).classList.remove("show");
  }

  FileSelect(event) {
    if (event.target.files.length > 0) {
      const file = event.target.files[0];
      this.fileToUpload = file;
      this.FileName = file.name;
      for (var i = 0; i <= event.target.files.length - 1; i++) {
        this.myFiles.push(event.target.files[i]);
        var selectedFile = event.target.files[i];
        if (this.listOfFiles.indexOf(selectedFile.name) === -1) {
          this.fileList.push(selectedFile);
          this.listOfFiles.push(selectedFile);
        }
      }
    } else {
      this.FileName = "Choose file";
    }
  }
  removeSelectedFile(index) {
    // Delete the item from fileNames list
    this.listOfFiles.splice(index, 1);
    // delete file from FileList
    this.fileList.splice(index, 1);
  }

  Updatesttachment(id) {
    (document.getElementById('collapse3') as HTMLElement).classList.remove("collapse");
    (document.getElementById('collapse3') as HTMLElement).classList.add("show");
    this.shipmasterService.GetattachmentById(id)
      .subscribe((response) => {
        if (response.status) {
          this.attachmentfrm.patchValue(response.data);
          this.fileUrl = response.data.filePath;
          this.pkey = response.data.shipAttachmentId;
        }
      },
        (error) => {

        });
  }

  //#endregion


  cancelEditComponent() {
    this.isMultiSelectDisable = true;
    $("#tab1 :input").attr("disabled", true);
    $("#tab3 :input").attr("disabled", true);
    $("#btnSubmit").attr("disabled", false);
    $("#btnEdit").attr("disabled", false);
    $("#btnEdit").show();
    $("#btnSubmit").hide();

    //$("#attachmentType").attr("disabled", false);
    $("#btnSubmit2").attr("disabled", false);
    $("#btnEdit2").attr("disabled", false);
    $("#btnEdit2").show();
    $("#btnSubmit2").hide();

  }
  editComponent() {

    this.isMultiSelectDisable = false;
    $("#tab1 :input").attr("disabled", false);
    $("#btnSubmit").attr("disabled", false);
    $("#btnEdit").attr("disabled", false);

    $("#btnSubmit").show();
    $("#btnEdit").hide();
  }
  editOtherComponent() {
    $("#tab3 :input").attr("disabled", false);
    $("#btnSubmit2").attr("disabled", false);
    $("#btnEdit2").attr("disabled", false);
    $("#btnSubmit2").show();
    $("#btnEdit2").hide();
  }
  showAttachment(filePath) {
    if (filePath.indexOf(".") !== -1) {
      window.open(environment.url + filePath);
    }
    else {
      this.swal.info('No attachment found');
    }
    $('.tooltip').remove();
  }
  onPageChange(event: any) {
    if (event == undefined) {

    }
    else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loadComponentSpare();
    }
  }
  onPageChangeAttach(event: any) {
    if (event == undefined) {

    }
    else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loadattachment(this.flag);
    }
  }

  searchSpareAssembly($event: any) {
    if (this.fm.vesselId.value == '') {
      this.swal.error('Please select vessel');
      return;
    }
    this.shipmasterService.loadShipSpareAssemblyautodata($event.query, this.fm.vesselId.value).subscribe(
      (response) => {
        this.selected = response;
      }
    );
  }

  getEngPosts(event) {
    this.fm.shipSpareAssemblyId.setValue(event.shipSpareAssemblyId);
    this.shipSparePartsForm.controls.shipSpareAssemblyId.setValue(event.shipSpareAssemblyId);
    this.shipSparePartsForm.controls.shipSpareAssemblyId.setValue(event.shipSpareAssemblyId);
  }
  getLink(Id) {
    return `${btoa(Id)}`;
  }

}
