import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { moduleEnum, shipMasterEnum } from 'src/app/Pages/Shared/rights-enum';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { environment } from 'src/environments/environment';
import { NgxUiLoaderService } from 'ngx-ui-loader';

declare let Swal, $: any;
@Component({
  selector: 'app-add-spare-assemblys',
  templateUrl: './add-spare-assemblys.component.html',
  styleUrls: ['./add-spare-assemblys.component.css']
})
export class AddSpareAssemblysComponent implements OnInit {
  @ViewChild('attachments') fileInput: ElementRef;
  spareAssemblyForm: FormGroup; attachmentfrm: FormGroup;
  ShipSpareAssemblyId: any; searchForm: FormGroup; page: number = 1;
  VesselId: any; VesselName: any; dataSource: any[];
  dataSourceSpare: any[]; PageTotal: any; pkey: number = 0;
  selection: any[]; rights: RightsModel; attachmentdataSource: any[];
  userData: any[];
  atttachmentTotal: number; FileName: string = "Choose file";
  flag; myFiles: string[] = [];
  fileList: File[] = [];
  selectionattachment: any[];
  fileToUpload: File; attachmenttypelist: any;
  listOfFiles: any[] = []; fileUrl;
  pageNumber: number = 0;
  rows: number = 200;
  constructor(private route: ActivatedRoute, private fb: FormBuilder, private shipmasterService: ShipmasterService,
    private userManagementService: UserManagementService, private router: Router, private swal: SwalToastService,
    public typemasterservice: TypemasterService, private vesselManagementService: VesselManagementService,
    private loader: NgxUiLoaderService,) { }

  ngOnDestroy() {
    $('#spareAssemblysList').removeClass('active');
  }
  ngAfterViewInit() {
    setTimeout(() => {
      $('#spareAssemblysList').addClass('active');
    }, 500)
  }
  ngOnInit(): void {
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    }

    this.ShipSpareAssemblyId = atob(this.route.snapshot.paramMap.get('id')!);
    this.VesselId = atob(this.route.snapshot.paramMap.get('vesselId')!);
    //this.VesselName = this.route.snapshot.paramMap.get('vesselName');

    this.spareAssemblyForm = this.fb.group({
      shipSpareAssemblyId: [0],
      spareAssembly: ['', [Validators.required]],
      description: ['', [Validators.required]],
      vesselId: [this.VesselId]
    });
    this.attachmentfrm = this.fb.group({
      shipAttachmentId: [0],
      attachmentTypeId: ['', [Validators.required]],
      tableName: ['tblShipSpareAssemblys'],
      tablePkeyId: [''],
      pageName: ['Ship Spare Assembly'],
      attachment: [''],
      description: [''],
      vesselId: [this.VesselId]
    });
    this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      shipSpareAssemblyId: [this.ShipSpareAssemblyId]
    });
    this.loadRights();
    this.loadattachment(0);
    this.getVesselDetails();
    this.fillattachmenttype();
    this.getdatabyspareAssembly(this.ShipSpareAssemblyId);
    this.Updatedata(this.ShipSpareAssemblyId);
    this.loadLinkedSpare();
    if (parseInt(this.ShipSpareAssemblyId) > 0) {
      this.Updatedata(this.ShipSpareAssemblyId);
      this.cancelEditComponent();
    }
    else {
      this.editComponent();
    }

  }
  get fm() { return this.spareAssemblyForm.controls };
  get sfm() { return this.searchForm.controls };
  get afm() { return this.attachmentfrm.controls };
  getdatabyspareAssembly(id) {
    this.shipmasterService.getSpareAssemblyById(id)
      .subscribe((response) => {
        if (response.status) {
          this.spareAssemblyForm.patchValue(response.data);
          this.pkey = response.data.shipSpareAssemblyId;
        }
      },
        (error) => {

        });
  }

  applyFilter() {
    this.page = 1; this.pageNumber = 0;
    this.loadLinkedSpare();
  }
  clearSearchInput() {
    this.sfm.keyword.setValue('');
    this.applyFilter();
  }
  loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, shipMasterEnum.spareAssemblysList).subscribe((response) => {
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
          (document.getElementById('abc') as HTMLElement).focus();
        } else {
          this.VesselName = "";
          (document.getElementById('abc') as HTMLElement).focus();
        }
      },
        (error) => {
          console.log(error);
        })
  }

  onSubmit(form: any) {
    this.loader.start();
    if (this.ShipSpareAssemblyId > 0)
      this.spareAssemblyForm.controls.shipSpareAssemblyId.setValue(this.ShipSpareAssemblyId);
    this.shipmasterService.addSpareAssembly(form.value)
      .subscribe(res => {
        if (res.message == "data added") {
          this.ShipSpareAssemblyId = res.spareAssemblyId;
          // this.router.navigate(['master/addSpareAssembly/'+ res.spareAssemblyId])
          this.swal.success('Added successfully.');
          this.loader.stop();
          this.cancelEditComponent();
        }
        else if (res.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.loader.stop();
          this.cancelEditComponent();
          // this.clear();
          // this.router.navigateByUrl('/master/spareAssembly');
        }
        else if (res.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
          this.loader.stop();
          //this.loadData(0);
        }
        else if (res.message == "not found") {
          this.swal.info('Data exist not exist');
          this.loader.stop();
          //this.loadData(0);
        }
        else {
          (error) => {

          }
        }
      });
    this.loader.stop();
  }
  cancelEditComponent() {
    $("#tab1 :input").attr("disabled", true);

    $("#btnSubmit").attr("disabled", false);
    $("#btnEdit").attr("disabled", false);

    $("#btnEdit").show();
    $("#btnSubmit").hide();
  }
  editComponent() {
    $("#tab1 :input").attr("disabled", false);

    $("#btnSubmit").attr("dirty", false);
    $("#btnEdit").attr("disabled", false);

    $("#btnSubmit").show();
    $("#btnEdit").hide();
  }
  Updatedata(id) {
    // (document.getElementById('collapse1') as HTMLElement).classList.remove("collapse");
    // (document.getElementById('collapse1') as HTMLElement).classList.add("show");
    this.shipmasterService.getSpareAssemblyById(id)
      .subscribe((response) => {
        if (response.status) {
          this.spareAssemblyForm.patchValue(response.data);
          this.pkey = response.data.shipSpareAssemblyId;
          this.cancelEditComponent();
        }
      },
        (error) => {

        });
  }

  //#region  Attachment
  fillattachmenttype() {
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
  loadattachment(status: number) {
    this.selectionattachment = [];
    this.afm.tablePkeyId.setValue(this.ShipSpareAssemblyId);
    this.shipmasterService.getmattachment(status, 'Ship Spare Assembly', this.ShipSpareAssemblyId)
      .subscribe(response => {
        this.flag = status;
        this.attachmentdataSource = response.data;
        this.atttachmentTotal = response.total;

      });
    this.loadUser();
  }

  loadUser() {
    this.userManagementService.getLineManagers(0)
      .subscribe(response => {
        this.userData = response.data;
      });
  }
  getUserName(userId) {
    if (userId != null && userId != undefined) {
      var UserName = this.userData.filter(x => x.userId == userId);
      return UserName[0]?.firstName + ' ' + UserName[0]?.lastName;
    }
    else
      return '';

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
  UnArchiveData() {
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
  showAttachment(filePath) {
    if (filePath.indexOf(".") !== -1) {
      window.open(environment.url + filePath);
    }
    else {
      this.swal.info('No attachment found');
    }
    $('.tooltip').remove();
  }
  addAttachmentCollapse() {
    this.attachmentfrm.controls.shipAttachmentId.setValue(0);
    this.attachmentfrm.controls.attachmentTypeId.setValue('');
    this.fileUrl = undefined;
    this.myFiles = []; this.listOfFiles = [];
  }
  submitattachmentfrm() {
    if (this.ShipSpareAssemblyId == 0 || this.ShipSpareAssemblyId == undefined) {
      this.swal.error('Firstly please add (select) the SpareAssembly');
      return;
    }
    if (this.myFiles.length === 0 && this.fileUrl == undefined) {
      this.swal.error('Firstly please add attachment ');
      return;
    }
    this.afm.tablePkeyId.setValue(this.ShipSpareAssemblyId);

    this.loader.start();
    const fmdata = new FormData();
    fmdata.append('data', JSON.stringify(this.attachmentfrm.value));
    if (this.fileToUpload != null) {
      this.myFiles.forEach((f) => fmdata.append('attachment', f));

    }
    this.shipmasterService.addattachment(fmdata)
      .subscribe(res => {
        if (res.message == "data added") {
          this.swal.success('Added successfully.');
          this.loader.stop();
          this.clearattachmentfrm();
          this.removeSelectedFile(0);
          this.loadattachment(0);
          this.myFiles.length === 0;
          this.fileInput.nativeElement.value = null;
          //this.router.navigateByUrl('/master/spareAssembly');
          // this.swal.success('Added successfully.');     
          // this.router.navigateByUrl('/master/spareAssembly');
        }
        else if (res.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.clearattachmentfrm();
          this.loader.stop();
          this.loadattachment(0);
          this.myFiles.length === 0;
          this.fileInput.nativeElement.value = null;
          // this.router.navigateByUrl('/master/spareAssembly');          
        }
        else if (res.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
        }
        else if (res.message == "not found") {
          this.swal.info('Data exist not exist');
        }
        else {

        }
      });
    this.loader.stop();
  }

  clearattachmentfrm() {
    this.myFiles = []; this.listOfFiles = [];
    this.attachmentfrm.controls.attachmentTypeId.setValue('');
    this.attachmentfrm.controls.description.setValue('');
    (document.getElementById('collapse1') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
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
    (document.getElementById('collapse1') as HTMLElement).classList.remove("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.add("show");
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

  //#region  SpareLink
  loadLinkedSpare() {
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows)
    this.sfm.shipSpareAssemblyId.setValue(this.ShipSpareAssemblyId)
    this.shipmasterService.GetAssemblySpares(this.searchForm.value)
      .subscribe(response => {
        this.dataSourceSpare = response.data;
        this.PageTotal = response.total;
      });
  }

  //#endregion

  onPageChange(event: any) {
    if (event == undefined) {

    }
    else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loadattachment(this.flag);
    }
  }
  onPageChangeSpare(event: any) {
    if (event == undefined) {

    }
    else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loadLinkedSpare();
    }
  }
  getLink(Id) {
    return `${btoa(Id)}`;
  }

}
