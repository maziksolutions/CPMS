import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { moduleEnum, pmsMasterNavEnum } from 'src/app/Pages/Shared/rights-enum';
import { PmsgroupService } from 'src/app/services/pmsgroup.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { environment } from 'src/environments/environment';
import { NgxUiLoaderService } from 'ngx-ui-loader';
declare let Swal: any;
declare let $: any;
@Component({
  selector: 'app-add-spare-assembly',
  templateUrl: './add-spare-assembly.component.html',
  styleUrls: ['./add-spare-assembly.component.css']
})
export class AddSpareAssemblyComponent implements OnInit {
  spareAssemblyForm: FormGroup; SpareAssemblyId: any; searchForm: FormGroup;
  attachmentfrm: FormGroup; page: number = 1;
  fileToUpload: File; attachmentdataSource: any[]; pageNumber: number = 0;
  listOfFiles: any[] = []; attachmenttypelist: any;
  flag; fileUrl; FileName: string = "Choose file";
  userData: any[]; pkey: number = 0;
  @ViewChild('attachments') fileInput: ElementRef;
  rights: RightsModel; selectionattachment: any[];
  dataSource: any[]; dataSourceSpare: any[]; selection: any[];
  myFiles: string[] = [];
  fileList: File[] = []; PageTotal: any; PageTotalAttach: any;
  rows: number = 200;
  constructor(private fb: FormBuilder, private route: ActivatedRoute,
    private userManagementService: UserManagementService, private router: Router, private unitmasterService: UnitmasterService, public typemasterservice: TypemasterService, public pmsService: PmsgroupService, private swal: SwalToastService, private loader: NgxUiLoaderService,) { }

  ngOnDestroy() {
    $('#spareAssembly').removeClass('active');
  }
  ngAfterViewInit() {
    setTimeout(() => {
      $('#spareAssembly').addClass('active');
    }, 500)
  }

  ngOnInit(): void {
    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    }
    this.SpareAssemblyId = atob(this.route.snapshot.paramMap.get('id')!);
   
    this.spareAssemblyForm = this.fb.group({
      spareAssemblyId: [0],
      spareAssembly: ['', [Validators.required]],
      description: ['', [Validators.required]],
    });
    this.attachmentfrm = this.fb.group({
      attachmentId: [0],
      attachmentTypeId: ['', [Validators.required]],
      tableName: ['tblSpareAssemblys'],
      tablePkeyId: [''],
      pageName: ['Spare Assembly'],
      description: ['', [Validators.required]],
      attachment: [''],
    })
    this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      spareAssemblyId: ['']
    });

    this.fillattachmenttype();
    this.Updatedata(this.SpareAssemblyId);
    this.loadattachment(0);
    this.getdatabyspareAssembly(this.SpareAssemblyId);
    this.loadLinkedSpare();
    this.loadRights();
    if (parseInt(this.SpareAssemblyId) > 0) {
      this.Updatedata(this.SpareAssemblyId);
      this.cancelEditComponent();
    }
    else {
      this.editComponent();
    }
  }
  get fm() { return this.spareAssemblyForm.controls };
  get sfm() { return this.attachmentfrm.controls };
  get Searchfm() { return this.searchForm.controls };

  getdatabyspareAssembly(id) {
    this.unitmasterService.getSpareAssemblyById(id)
      .subscribe((response) => {
        if (response.status) {
          this.spareAssemblyForm.patchValue(response.data);
          this.pkey = response.data.spareAssemblyId;
        }
      },
        (error) => {

        });
  }

  loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, pmsMasterNavEnum.spareAssembly).subscribe((response) => {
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
  // addButton(){
  //   this.SpareAssemblyId=0;
  //   this.spareAssemblyForm.reset();
  //   this.router.navigate(['PMSmaster/addSpareAssembly/'+  this.SpareAssemblyId])
  //   // /PMSmaster/addSpareAssembly',0
  // }
  onSubmit(form: any) {
    this.loader.start();
    if (this.SpareAssemblyId > 0)
      this.spareAssemblyForm.controls.spareAssemblyId.setValue(this.SpareAssemblyId);
    this.unitmasterService.addSpareAssembly(form.value)
      .subscribe(res => {
        if (res.message == "data added") {
          this.SpareAssemblyId = res.spareAssemblyId;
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
            //  this.loader.stop();
          }
        }

      });
    this.loader.stop();
  }
  Updatesttachment(id) {
    (document.getElementById('collapse1') as HTMLElement).classList.remove("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.add("show");
    this.unitmasterService.GetattachmentById(id)
      .subscribe((response) => {
        if (response.status) {
          this.attachmentfrm.patchValue(response.data);
          this.fileUrl = response.data.filePath;
          //this.myFiles = response.data.filename;
          this.pkey = response.data.attachmentId;
        }
      },
        (error) => {

        });
  }

  clear() {
    this.spareAssemblyForm.reset();
    this.spareAssemblyForm.controls.spareAssemblyId.setValue(0);
  }
  close() {
    this.spareAssemblyForm.reset();
    this.spareAssemblyForm.controls.spareAssemblyId.setValue(0);
    this.router.navigateByUrl('/PMSmaster/spareAssembly');
    //  (document.getElementById('collapse1') as HTMLElement).classList.add("collapse");
    //  (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
  }
  addAttachmentCollapse() {
    this.attachmentfrm.controls.attachmentId.setValue(0);
    this.attachmentfrm.controls.attachmentTypeId.setValue('');
    this.fileUrl = undefined;
    this.myFiles = []; this.listOfFiles = [];
  }
  submitattachmentfrm() {

    if (this.SpareAssemblyId == 0 || this.SpareAssemblyId == undefined) {
      this.swal.error('Please add (select) the SpareAssembly.');
      return;
    }
    if (this.myFiles.length === 0 && this.fileUrl == undefined) {
      this.swal.error('Please add attachment.');
      return;
    }

    this.sfm.tablePkeyId.setValue(this.SpareAssemblyId);

    this.loader.start();
    const fmdata = new FormData();
    fmdata.append('data', JSON.stringify(this.attachmentfrm.value));
    if (this.fileToUpload != null) {
      this.myFiles.forEach((f) => fmdata.append('attachment', f));

    }

    this.unitmasterService.addattachment(fmdata)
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
          this.clearattachmentfrm();
          this.loadattachment(0);
          this.myFiles.length === 0;
          this.fileInput.nativeElement.value = null;
          // this.router.navigateByUrl('/master/spareAssembly');          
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
            //  this.loader.stop();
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
          this.unitmasterService.archiveattachments(numSelected).subscribe(result => {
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
          this.unitmasterService.UnArchiveattachments(numSelected).subscribe(result => {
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

  removeSelectedFile(index) {
    // Delete the item from fileNames list
    this.listOfFiles.splice(index, 1);
    // delete file from FileList
    this.fileList.splice(index, 1);
  }
  loadattachment(status: number) {
    this.sfm.tablePkeyId.setValue(this.SpareAssemblyId);
    this.unitmasterService.getmattachment(status, 'Spare Assembly', this.SpareAssemblyId)
      .subscribe(response => {
        this.flag = status;
        this.attachmentdataSource = response.data;
        this.PageTotalAttach = response.total;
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
  getUserName(userId) {
    var UserName = this.userData.filter(x => x.userId == userId);
    return UserName[0]?.firstName + ' ' + UserName[0]?.lastName;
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
  editComponent() {
    $("#tab1 :input").attr("disabled", false);

    $("#btnSubmit").attr("dirty", false);
    $("#btnEdit").attr("disabled", false);

    $("#btnSubmit").show();
    $("#btnEdit").hide();
  }

  cancelEditComponent() {
    $("#tab1 :input").attr("disabled", true);

    $("#btnSubmit").attr("disabled", false);
    $("#btnEdit").attr("disabled", false);

    $("#btnEdit").show();
    $("#btnSubmit").hide();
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
  Updatedata(id) {
    // (document.getElementById('collapse1') as HTMLElement).classList.remove("collapse");
    // (document.getElementById('collapse1') as HTMLElement).classList.add("show");
    this.unitmasterService.getSpareAssemblyById(id)
      .subscribe((response) => {
        if (response.status) {
          this.spareAssemblyForm.patchValue(response.data);
          this.pkey = response.data.spareAssemblyId;
          this.cancelEditComponent();
        }
      },
        (error) => {

        });
  }

  loadLinkedSpare() {
    this.Searchfm.pageNumber.setValue(this.pageNumber);
    this.Searchfm.pageSize.setValue(this.rows);
    this.Searchfm.spareAssemblyId.setValue(this.SpareAssemblyId)
    this.pmsService.GetAssemblySparesByDTO(this.searchForm.value)
      .subscribe(response => {
        this.dataSourceSpare = response.data;
        this.PageTotal = response.total;
      });
  }
  clearSearchInput() {
    this.Searchfm.keyword.setValue('');
    this.applyFilter()
  }
  applyFilter() {
    this.page = 1; this.pageNumber = 0;
    this.loadLinkedSpare();
    // this.pageChanged(this.pageEvent);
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

  CloseAttachmentFrm() {
    this.attachmentfrm.reset();
    this.sfm.attachmentId.setValue(0);
    this.sfm.attachmentTypeId.setValue('');
    this.sfm.description.setValue('');
    this.sfm.attachment.setValue('');
  }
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
