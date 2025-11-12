import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { moduleEnum, shipMasterEnum } from 'src/app/Pages/Shared/rights-enum';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { environment } from 'src/environments/environment';
import { NgxUiLoaderService } from 'ngx-ui-loader';
declare let Swal, $: any;
@Component({
  selector: 'app-add-ship-maintenance-procedure',
  templateUrl: './add-ship-maintenance-procedure.component.html',
  styleUrls: ['./add-ship-maintenance-procedure.component.css']
})
export class AddShipMaintenanceProcedureComponent implements OnInit {
  shipMaintenanceProcedureForm: FormGroup; attachmentfrm: FormGroup;
  VesselId: any; flag; fileUrl; userData: any[];
  listOfFiles: any[] = [];
  dataSource: any[]; selection: any[]; VesselName: any; attachmentdataSource: any[]; fileList: File[] = [];
  ProcedureId: any; pkey: number = 0;
  myFiles: string[] = []; fileToUpload: File; FileName: string = "Choose file";
  selectionattachment: any[]; attachmenttypelist: any;
  @ViewChild('attachments') fileInput: ElementRef; rights: RightsModel;
  pageNumber: number = 0;

  rows: number = 200;
  atttachmentTotal: any;
  constructor(private fb: FormBuilder, private route: ActivatedRoute, private shipmasterService: ShipmasterService,
    private swal: SwalToastService, private userManagementService: UserManagementService, public typemasterservice: TypemasterService,
    private router: Router, private loader: NgxUiLoaderService,) { }

  ngOnDestroy() {
    $('#shipMaintenanceProcedure').removeClass('active');
  }
  ngAfterViewInit() {
    setTimeout(() => {
      $('#shipMaintenanceProcedure').addClass('active');
    }, 500)
  }
  ngOnInit(): void {
    this.ProcedureId = atob(this.route.snapshot.paramMap.get('id')!);
    this.VesselId = atob(this.route.snapshot.paramMap.get('vesselId')!);
    //this.VesselName = atob(this.route.snapshot.paramMap.get('vesselName')!);

    this.shipMaintenanceProcedureForm = this.fb.group({
      shipProcedureId: [0],
      procedure: ['', [Validators.required]],
      procedureCode: ['', [Validators.required]],
      description: [''],
      vesselId: [this.VesselId]
    });
    this.attachmentfrm = this.fb.group({
      shipAttachmentId: [0],
      attachmentTypeId: ['', [Validators.required]],
      tableName: ['tblShipMaintenanceProcedure'],
      tablePkeyId: [''],
      pageName: ['Ship Maintenance Procedure'],
      description: [''],
      attachment: [''],
      vesselId: [this.VesselId]
    });
    this.loadRights();
    this.fillattachmenttype();
    this.getdatabyProcedure(this.ProcedureId);
    this.loadattachment(0);
    if (parseInt(this.ProcedureId) > 0) {
      this.Updatedata(this.ProcedureId);
      this.cancelEditComponent();
    }
    else {
      this.editComponent();
    }
  }
  get fm() { return this.shipMaintenanceProcedureForm.controls };
  get afm() { return this.attachmentfrm.controls };


  loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, shipMasterEnum.shipMaintenanceProcedure).subscribe((response) => {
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
  getdatabyProcedure(id) {
    this.shipmasterService.getMaintenanceProcedureById(id)
      .subscribe((response) => {
        if (response.status) {
          this.shipMaintenanceProcedureForm.patchValue(response.data);
          this.pkey = response.data.shipProcedureId;
        }
      },
        (error) => {

        });
  }
  onSubmit(form: any) {
    this.loader.start();
    if (this.ProcedureId > 0)
      this.shipMaintenanceProcedureForm.controls.shipProcedureId.setValue(this.ProcedureId);
    this.shipmasterService.addShipMaintenanceProcedure(form.value)
      .subscribe(res => {
        if (res.message == "data added") {
          this.ProcedureId = res.shipProcedureId;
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
  Updatedata(id) {
    this.shipmasterService.getMaintenanceProcedureById(id)
      .subscribe((response) => {
        if (response.status) {
          this.shipMaintenanceProcedureForm.patchValue(response.data);
          this.pkey = response.data.shipProcedureId;
          this.cancelEditComponent();
        }
      },
        (error) => {

        });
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

    $("#btnSubmit").attr("disabled", false);
    $("#btnEdit").attr("disabled", false);

    $("#btnSubmit").show();
    $("#btnEdit").hide();
  }

  getUserName(userId) {
    var UserName = this.userData.filter(x => x.userId == userId);
    return UserName[0]?.firstName + ' ' + UserName[0]?.lastName;
  }

  //#region  Attachment

  loadattachment(status: number) {
    this.selectionattachment = [];
    this.afm.tablePkeyId.setValue(this.ProcedureId);
    this.shipmasterService.getmattachment(status, 'Ship Maintenance Procedure', this.ProcedureId)
      .subscribe(response => {
        this.flag = status;
        this.attachmentdataSource = response.data;
        this.atttachmentTotal = response.total;
        (document.getElementById('abc') as HTMLElement).focus();
        this.loadUser();
      });
  }
  loadUser() {
    this.userManagementService.getLineManagers(0)
      .subscribe(response => {
        // console.log(response.data)
        this.userData = response.data;
      });

  }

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
  showAttachment(filePath) {
    if (filePath.indexOf(".") !== -1) {
      window.open(environment.url + filePath);
    }
    else {
      this.swal.info('No attachment found');
    }
    $('.tooltip').remove();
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
  removeSelectedFile(index) {
    // Delete the item from fileNames list
    this.listOfFiles.splice(index, 1);
    // delete file from FileList
    this.fileList.splice(index, 1);
  }
  clearattachmentfrm() {
    this.myFiles = []; this.listOfFiles = [];
    this.attachmentfrm.controls.attachmentTypeId.setValue('');
    this.attachmentfrm.controls.description.setValue('');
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

  addAttachmentCollapse() {
    this.attachmentfrm.controls.shipAttachmentId.setValue(0);
    this.attachmentfrm.controls.attachmentTypeId.setValue('');
    this.fileUrl = undefined;
    this.myFiles = []; this.listOfFiles = [];
  }
  submitattachmentfrm() {

    if (this.ProcedureId == 0 || this.ProcedureId == undefined) {
      this.swal.error('Firstly please add (select) the SpareAssembly');
      return;
    }
    if (this.myFiles.length === 0 && this.fileUrl == undefined) {
      this.swal.error('Firstly please add attachment ');
      return;
    }
    this.afm.tablePkeyId.setValue(this.ProcedureId);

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
          this.loader.stop();
          this.clearattachmentfrm(); this.loadattachment(0);
          // this.router.navigateByUrl('/master/spareAssembly');  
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
            // this.loader.stop();
          }
        }
      });
    this.loader.stop();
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
  getLink(Id) {
    return `${btoa(Id)}`;
  }

}
