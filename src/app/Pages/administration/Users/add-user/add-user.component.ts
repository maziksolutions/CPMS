import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { TreeNode } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { ExampleFlatNode, PrincipalListTree, response } from 'src/app/Pages/Models/response-model';
import { administrationNavEnum, moduleEnum } from 'src/app/Pages/Shared/rights-enum';
import { ImportDataComponent } from 'src/app/Pages/common/import-data/import-data.component';
import { CompressImageService } from 'src/app/services/compress-image.service';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { NgxUiLoaderService } from 'ngx-ui-loader';

declare let $,Swal: any;
@Component({
  selector: 'app-add-user',
  templateUrl: './add-user.component.html',
  styleUrls: ['./add-user.component.css'],
  providers: [DialogService]
})
export class AddUserComponent implements OnInit{
  userForm: FormGroup;  flag;searchForm: FormGroup;
  userMapForm: FormGroup;
  userVesselForm: FormGroup;submitted = false;
  submittedForUserMAp = false;  selectedAccess: string[] = ['PMS', 'Crewlink', 'Purchase', 'Administration', ' QHSE','STEP','Account','RestHours','Technical'];PageTotal:any=0;
  dataSource:any[]; operatingVessels: any[] = [];
  selection:any[]; companies: any;page: number = 1;
  moduleAccessByComp: any[] = [];
  companyModuleAccess: any;
  status: number = 0;
  PhotoFile: File;private selectedAccessModules: any[] = [];
  uploadPhoto: string = "Choose Image";
  photoName: string = '';lineManagers: any;
  backUpPersons: any;
  UserId: any;departments: any;
  companyDepartments: any;
  designations: any;
  userName: any;
  mAcess: any;
  rights:RightsModel;companyId: any;
  hasChild = (_: number, node: ExampleFlatNode) => node.expandable;
  oldAccessRight: any;
  pageNumber: number = 0;
  rows: number = 20; audToggle: boolean = false;
  constructor(private fb: FormBuilder,public dialog: DialogService,
    private exportExcelService: ExportExcelService, private compressImage: CompressImageService,
    private userManagementService: UserManagementService, private swal: SwalToastService, private router: Router, private route: ActivatedRoute, private loader: NgxUiLoaderService) {

  }
  ngOnDestroy() {
    $('#users').removeClass('active');
  }
  ngOnInit(): void {
    $('#users').addClass('active');
    this.UserId = atob(this.route.snapshot.paramMap.get('id')!);
    // backUpPersons.sort((a, b) => a.firstName.localeCompare(b.firstName));
    this.userForm = this.fb.group({
      userId: [0],
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      userName: ['', [Validators.required]],
      password: [''],    //  Auto generated(Hashed Password), later usrer'll change
      userCode: ['', [Validators.required]],   // //  User Input (3 letter code)
      companyId: ['', [Validators.required]],
      site: ['', [Validators.required]],
      dob: ['', [Validators.required]],
      joiningDate: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      mobileNumber: ['', [Validators.required]],
      photo: [''],
      moduleAccess: [''],    // PMS, Crewlink, Purchase etc. (Comma separate data save)
      lineManagerId: [''],
      backUpPersonId: [''],
      designation: [''],
      accessRights: ['Role Based'],
      token: ['0'],
      batchName: [''],
      isAuditor:[''],
      refreshTokenExpiryTime: [''],
    });

    this.userMapForm = this.fb.group({
      userRoleId: [0],
      companyId: ['0'],
      userId: ['0'],
      departmentId: ['', [Validators.required]],
      roleId: ['', [Validators.required]]
    });

    this.userVesselForm = this.fb.group({
      UserVesselId: [0],
      userId: ['0'],
      vessels: ['']
    });
    this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      excel: [''],
      userId:[this.UserId]
    });
    this.loadCompany();   
    this.loadDepartment();
    this.loadDesignationRoles();   
    this.loadLinemanagers();
    this.loadRights();  
    this.onChangeCompany();
   
    if (parseInt(this.UserId) > 0) {
      this.Updatedata(this.UserId);
      this.loadData(0);
    }
    this.loadPrincipalListTree();
    this.GetUserVessels();
  }
  get fm() { return this.userForm.controls };
  get umfm() { return this.userMapForm.controls };
  get sfm() { return this.searchForm.controls };
  loadRights(){
    this.userManagementService.checkAccessRight(moduleEnum.ADMINISTRATION,administrationNavEnum.users).subscribe((response)=>{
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

  generatebatchname()
  {

  }

  loadData(status: number) {
    this.sfm.pageNumber.setValue(this.pageNumber);
      this.sfm.pageSize.setValue(this.rows);
      this.sfm.excel.setValue('False');
    this.userManagementService.getUserRoles(this.searchForm.value)
      .subscribe(response => {
        this.flag = status;
        this.dataSource = response.data;
        this.PageTotal = response.total;
      });


  }
  loadCompany() {
    this.userManagementService.getAllCompanies(this.status)
      .subscribe((response) => {
        if (response.status) {
          this.companies = response.data;
        } else {
          this.companies = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  loadDepartment() {
    this.userManagementService.getDepartment(this.status)
      .subscribe((response) => {
        
        if (response.status) {
          this.departments = response.data;
          (document.getElementById('abc') as HTMLElement).focus();
        } else {
          this.departments = [];
          (document.getElementById('abc') as HTMLElement).focus();
        }
      },
        (error) => {
          console.log(error);
        })
  }
  loadDesignationRoles() {
    this.userManagementService.getDesignationRole(this.status)
      .subscribe((response) => {
        if (response.status) {
          this.designations = response.data;
        } else {
          this.designations = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  loadLinemanagers() {
    this.userManagementService.getLineManagers(this.status)
      .subscribe(response => {
        if (response.status) {
          this.lineManagers = response.data.filter(x => x.userId != this.UserId);
          this.backUpPersons = response.data.filter(x => x.userId != this.UserId);
          // this.backUpPersons = this.dropdownSort;
        } else {
          this.lineManagers = [];
          this.backUpPersons = [];
        }
        // this.flag = status;
      });
  }

  onPhotoSelect(event) {
    if (event.target.files.length > 0) {
      const file = event.target.files[0];
      this.compressImage.compress(file)
        .pipe().subscribe(compressedImage => {
          this.PhotoFile = compressedImage;
          this.photoName = file.name;
          this.fm.photo.setValue(file.name);
          this.uploadPhoto = file.name;
          // now you can do upload the compressed image 
        })
    }
    else {
      this.uploadPhoto = "Choose User Photo";
    }
  }
  updateCheckbox(event: any) {
    let isChecked = event.target.checked;

    if (isChecked) {
      this.selectedAccessModules.push(event.target.value);
    } else {
      let rindex = this.selectedAccessModules.findIndex(rank => rank == event.target.value);
      if (rindex != -1) {
        this.selectedAccessModules.splice(rindex, 1)
      }
    }
    //remove empty elements from array Like ="", null, ,,,,
    const arrFiltered = this.selectedAccessModules.filter(el => { return el != null && el != ''; });
    this.selectedAccessModules = Array.from(new Set(arrFiltered)); //remove duplicate array
  }
  getChecked(item: string) {
    let index = this.selectedAccessModules.findIndex(x => x == item);
    if (index != -1) {
      return true;
    }
    else {
      return false;
    }
  }
  checkDateOfBirth() {
    var dob = this.parseDate(this.fm.dob.value, 'dd-mm-yyyy');
    var today = this.parseDate2(new Date().toISOString().split('T')[0]);
    var diff = (today.getTime() - dob.getTime()) / 1000;
    diff /= (60 * 60 * 24);
    if (Math.abs(Math.round(diff / 365.25)) <= 18)
    
    return false;
    
    else
      return true;
  }

  parseDate(input, format) {
    format = format || 'dd-mm-yyyy'; // default format
    var parts = input.match(/(\d+)/g),
      i = 0, fmt = {};
    // extract date-part indexes from the format
    format.replace(/(yyyy|dd|mm)/g, function (part) { fmt[part] = i++; });

    return new Date(parts[fmt['yyyy']], parts[fmt['mm']] - 1, parts[fmt['dd']]);
  }
  parseDate2(input) {
    var parts = input.match(/(\d+)/g);
    // new Date(year, month [, date [, hours[, minutes[, seconds[, ms]]]]])
    return new Date(parts[0], parts[1] - 1, parts[2]); // months are 0-based
  }


  onSubmit(form: any) {
    this.submitted = true;
  

    if (this.fm.dob.value != "" && !this.checkDateOfBirth()) {
      this.swal.error('Date of birth can not be less then 18');
      return;
    }
    // var dob = this.fm.dob.value;
    // var joiningDate = this.fm.joiningDate.value;

    var from = Date.parse(this.fm.dob.value);
    var to   = Date.parse(this.fm.joiningDate.value);

if(from>=to || from == to)
{
  this.swal.error(' Joining date cannot be less than or equal to DOB.');
  return;
}


    this.fm.password.setValue("AAA");
    this.fm.moduleAccess.setValue(this.selectedAccessModules.join(','));
    const formData = new FormData();
    if (this.PhotoFile != null) {
      formData.append('photofile', this.PhotoFile, this.PhotoFile.name);
    }

    if (this.userForm.valid == false) {
      this.swal.error('Please enter data in required fields.')
      return;
    }

    if (this.fm.accessRights.value == 'Role Based' && this.oldAccessRight=='User Based') {
      Swal.fire({
        title: 'Do you want to change access rights? It will remove all user specific rights of this user & role based access rights will be applicable. Please confirm if you want to proceed!',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes',
        cancelButtonText: 'No'
      }).then((response) => {
        if (response.value) {
          this.fm.accessRights.setValue('Role Based')
          formData.append('data', JSON.stringify(this.userForm.value));
          this.userManagementService.addUser(formData)
            .subscribe(data => {
              if (data.message == "data added") {
                this.swal.success('Added successfully.');
                this.UserId = data.UserId;
                this.companyId = this.userForm.controls.companyId.value;
                this.filterDepartment(this.companyId);
                this.onChangeCompany();
              }
              else if (data.message == "updated") {
                this.swal.success('Data has been updated successfully.');
                this.UserId = data.UserId;
                this.companyId = this.userForm.controls.companyId.value;
                this.filterDepartment(this.companyId);
                this.onChangeCompany();
              }
              else if (data.message == "duplicate") {
                this.swal.info('Data already exist. Please enter new data');
              }
            
              else if (data.message == "not found") {
                this.swal.info('Data exist not exist');
              }
              else {
              }
            });
        }
      })

    }
    else{      
      if(from>=to || from == to)
{
  this.swal.error(' Joining date cannot be less than or equal to DOB.');
  return;
}

if (this.fm.dob.value != "" && !this.checkDateOfBirth()) {
      this.swal.error('Date of birth can not be less then 18');
      return;
    }
      formData.append('data', JSON.stringify(this.userForm.value));
      this.userManagementService.addUser(formData)
        .subscribe(data => {
          if (data.message == "data added") {
            this.swal.success('Added successfully.');
            this.UserId = data.UserId;
            this.companyId = this.userForm.controls.companyId.value;
            this.filterDepartment(this.companyId);
            this.onChangeCompany();
          }
          else if (data.message == "updated") {
            this.swal.success('Data has been updated successfully.');
            this.UserId = data.UserId;
            this.companyId = this.userForm.controls.companyId.value;
            this.filterDepartment(this.companyId);
            this.onChangeCompany();
          }
          else if (data.message == "duplicate") {
            this.swal.info('Data already exist. Please enter new data');
          }
          else if (data.message == "not found") {
            this.swal.info('Data exist not exist');
          }
          else {
          }
        });

    }

  }
  applyFilter() {
    this.page = 1; this.pageNumber = 0;
    this.sfm.keyword.setValue(this.sfm.keyword.value)
    this.loadData(this.flag);
  }
  UpdateUserRoledata(id) {
    (document.getElementById('collapse2') as HTMLElement).classList.remove("collapse");
    (document.getElementById('collapse2') as HTMLElement).classList.add("show");
    this.userManagementService.getUserRoleById(id)
      .subscribe((response) => {
        if (response.status) {
          this.userMapForm.patchValue(response.data);

        }
      },
        (error) => {

        });
  }
  Updatedata(id) {
    this.userManagementService.getUserById(id)
      .subscribe((response) => {
        if (response.status) {
          $("html, body").animate({ scrollTop: 0  }, "fast");
          this.companyId = response.data.companyId;
          if (response.data.moduleAccess != null) {
            this.selectedAccessModules = response.data.moduleAccess.split(',');

          }
          else
            this.selectedAccessModules = [];
          
        this.oldAccessRight=response.data['accessRights'];
          this.userForm.patchValue(response.data);
          this.fm.dob.setValue(response.data.dob.split('T')[0], 'dd-MMM-yyyy');
          this.fm.joiningDate.setValue(response.data.joiningDate.split('T')[0], 'dd-MMM-yyyy');
          this.filterDepartment(response.data.companyId);
          this.onChangeCompany();
        }
      },
        (error) => {

        });
  }
  close() {
    this.userForm.reset();
    this.userForm.controls.userId.setValue(0);
    this.userForm.controls.companyId.setValue('');
    this.userForm.controls.lineManagerId.setValue('');
    this.userForm.controls.backUpPersonId.setValue('');
    this.selectedAccessModules = [];
    this.router.navigateByUrl('/administration/users/'+btoa('0'));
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
          this.userManagementService.archiveUserRole(numSelected).subscribe(result => {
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
          this.userManagementService.UnArchiveUserRole(numSelected).subscribe(result => {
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

  generateExcel() {
    if (this.dataSource.length == 0)
      this.swal.info('No data to Export');
    else
      this.exportAsXLSX(JSON.parse(JSON.stringify(this.dataSource)));
  }
  exportAsXLSX(data: any[]): void {
    data.forEach((item) => {
      delete item.userRoleId, delete item.userId, delete item.site
    })
    this.exportExcelService.exportAsExcelFile(data, 'User Role Mapping', 'User Role Mapping');
  }

  exportLoadSheet() {
    var data;
    const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
    if (numSelected.length > 0) {
      data = numSelected;
      data.forEach((item) => {
        delete item.userRoleId
      })
    }
    else {
      data = [{ Department: '', Role: '', Company: '' }];
    }
    this.exportExcelService.LoadSheet(data, 'UserRoleLoadSheet', 'User Role Load Sheet',3);
  }
  openModal() {
    const dialogRef = this.dialog.open(ImportDataComponent, {
      width: '500px',
      data: { modalTitle: "Import User Role", tablename: "tblUserRoleMapping" },
    });
    dialogRef.onClose.subscribe(result => {
      if (result === 'success') {
        this.loadData(this.flag);
      }
    });
  }

  clear() {
    this.userMapForm.reset();
    this.userMapForm.controls.departmentId.setValue('');
    this.userMapForm.controls.companyId.setValue('');
    this.userMapForm.controls.userRoleId.setValue(0);
    this.userMapForm.controls.roleId.setValue('');
    this.selectedAccessModules = [];
  }

  closeUserRole() {
    this.userMapForm.reset();
    this.userMapForm.controls.userRoleId.setValue(0);
    this.userMapForm.controls.roleId.setValue('');
    this.userMapForm.controls.departmentId.setValue('');
    this.userMapForm.controls.companyId.setValue(0);
    (document.getElementById('collapse2') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse2') as HTMLElement).classList.remove("show");
  }
  onUserRoleSubmit() {
    this.submittedForUserMAp = true;
    if (this.UserId <= 0) {
      this.swal.error('Please add User first.');
    }
    if (this.userMapForm.valid == false) {
      this.swal.error('Please enter data in required fields.')

      return;
    }
    else {
      this.userMapForm.controls.userId.setValue(this.UserId);
      this.userManagementService.addUserRole(this.userMapForm.value)
        .subscribe(data => {
          if (data.message == "data added") {
            this.swal.success('Added successfully.');
            this.clear();
            this.loadData(0);
          }

          else if (data.message == "updated") {
            this.swal.success('Data has been updated successfully.');
            this.clear();
            this.loadData(0);
          }
          else if (data.message == "duplicate") {
            this.swal.info('Data already exist. Please enter new data');
            this.loadData(0);
          }
          else if (data.message == "not found") {
            this.swal.info('Data exist not exist');
            this.loadData(0);
          }
          else {

          }

        });
    }
  }

  filterDepartment(companyId: any) {
    var departments = this.companies.filter(x => x.companyId == companyId)[0].departmentIds.split(',');
    this.companyDepartments = this.departments.filter(x => departments.indexOf(parseInt(x.departmentId).toString()) != -1);   
  }

  onChangeCompany() {

    if (this.fm.companyId.value == 0 || this.fm.companyId.value == null) {
      // console.log(this.selectedAccess)
      this.selectedAccess;
    }
    if (this.fm.companyId.value > 0) {

      var mAcess = this.companies.filter(x => x.companyId == this.fm.companyId.value)[0].moduleAccess;

      return this.selectedAccess = mAcess.split(',');
      // this.moduleAccessByComp.push(this.selectedAccess);
      // this.selectedAccess = this.moduleAccessByComp;    
    }
    //this.selectedAccess = this.companies.filter(x=> mAcess.indexOf(parseInt(x.moduleAccess).toString())!=-1);
    //return this.selectedAccess = (mAcess)[0].split(',');
    // return  this.selectedAccess=this.mAcess[this.fm.moduleAccess.value].mAcess.split(',');
  }

  saveVesselMap() {
    this.loader.start();
    this.userVesselForm.controls.userId.setValue(this.UserId);
    this.userVesselForm.controls.vessels.setValue(this.operatingVessels.join(',').toString());
    this.userManagementService.vesselMap(this.userVesselForm.value)
      .subscribe((response) => {
        if (response.message == "data added") {
          this.swal.success('Added successfully.');
          this.loader.stop();
          this.GetUserVessels();
        }
        else if (response.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.loader.stop();
          this.clear();
          this.loadData(0);
          // window.location.reload();
        }
      },
        (error) => {
          console.log(error);
        });
  }
  getVesselsChecked(vesselId: number) {

    let index = this.operatingVessels.findIndex(vessel => vessel == vesselId);
    console.log("...........", index);
    if (index != -1) {
      return true;
    }
  }

  GetUserVessels() {
    this.userManagementService.getUserVessels(this.UserId)
      .subscribe((response) => {
        if (response.status) {

          this.operatingVessels = response.data['vessels'].split(',');
        } else {
          this.operatingVessels = [];
        }
      },
        (error) => {
          console.log(error);
        })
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

loadPrincipalListTree() {
  this.userManagementService.getPrincipalTree()
    .subscribe((data: PrincipalListTree[]) => {
      this.dataSourceTree=this.transformData(data);
      console.log("data yaha hai bhai",this.dataSourceTree);
    });
}

public dataSourceTree: any;

transformData(data: PrincipalListTree[]): TreeNode[] {
  // Your transformation logic here
  return data.map(node => {
    const treeNode: TreeNode = {
      data: {
      expandable: !!node.vesselTree && node.vesselTree.length > 0,
      principal: node.principal,
      vesselName: node.vesselName,
      vesselId: node.vesselId,
      // level: level
      },      
    };

    console.log("data", treeNode);

    if (node.principal) { // Handle both object and array cases for subGroup
      if (typeof node.principal === 'object' && !Array.isArray(node.principal)) {
        treeNode.children = this.transformData(Object.values(node.principal));
      } else {
        treeNode.children = this.transformData(node.vesselTree);
      }
    }
    return treeNode;
  });
}

updateOperatingVessels(event, vesselId: number) {
  let isChecked = event.target.checked;
  if (isChecked) {
    this.operatingVessels.push(vesselId);
    console.log("Vessel added:", isChecked);
  } else {
    let rindex = this.operatingVessels.findIndex(x => x.includes(vesselId));
    if (rindex != -1) {
      this.operatingVessels.splice(rindex, 1)
    }
  }
  this.operatingVessels = Array.from(new Set(this.operatingVessels)); //remove duplicate array 
}
// bindData(data: any) {
//   this.dataSourceTree = new MatTreeFlatDataSource(this.treeControl, this.treeFlattener);
//   this.dataSourceTree.data = data;
// }
}
