import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NavigationEnd, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { administrationNavEnum, moduleEnum } from 'src/app/Pages/Shared/rights-enum';
import { AuthStatusService } from 'src/app/services/guards/auth-status.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { environment } from 'src/environments/environment';

export enum IdleUserTimes {
  IdleTime = 240000,
  CountdownTime = 5000
}

declare let Swal, $: any;
@Component({
  selector: 'app-administration-layout',
  templateUrl: './administration-layout.component.html',
  styleUrls: ['./administration-layout.component.css']
})
export class AdministrationLayoutComponent implements OnInit {
  userId: any;
  moduleAccess: any;
  changePassForm: FormGroup;
  masterMenus: string[] = Object.keys(administrationNavEnum).map(key => administrationNavEnum[key]);
  PMS_View: boolean = false;
  QHSE_View: boolean = false;
  Administration_View: boolean = false;
  Purchase_View: boolean = false;
  Crewlink_View: boolean = false;
  private modules: any[] = [];
  mouse_Enter: boolean = false;
  rights: RightsModel[] = [];
  userName: any;
  notMatched: boolean = false;
  fullName: any;
  JoiningDate: any;
  userCode: any;
  DOB: any;
  MobileNumber: any;
  location: any;
  email: any;
  companyName: any;
  administrationView: boolean = false;
  designation: any;


  //#region  User Fleet 
  selectVessel: string[] = [];
  dropdownVesselSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
  vesselss: any;
  userFleetForm: FormGroup;
  objProcR: any;
  userFleetdataSource: any[];
  displayedColumns: string[] = ['fleetName', 'vessels'];
  vesselIds: any;
  vesselsName: any;
  selectedVessel: string[] = [];
  notifications: any;
  //#endregion

  //#region UserTimeLog Data sets

  LogInTime: any;
  usertimelogForm: FormGroup;
  loaction: any;
  Countryname: any;
  Ip: any;
  City: any;
  Minutues: any;
  //#endregion

  routeUrl: any; sepValid: boolean = false; private timeoutId: any; private countdownId: any; private countdownValue: number;
  userInactive: Subject<any> = new Subject(); isConfigSection: boolean = false; isAdminSection: boolean = false; accountUrl: string;
  qhseUrl: string; techUrl: string; Account_View: boolean = false; purchaseUrl: string; targetLoc: string;

  constructor(private authStatusService: AuthStatusService, private userManagementService: UserManagementService, private router: Router,
    private vesselManagementService: VesselManagementService, private swal: SwalToastService, private fb: FormBuilder) {
    
    var url = window.location.href;
    this.routeUrl = url.split('//')[1].split('/')[1].toString();
    if (this.sepValid) {
      this.startIdleTimer();
    }
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        const url = event.urlAfterRedirects;
        this.isConfigSection = url.includes('/administration/adminstrationPages') ||
          url.includes('/administration/roleAccess') ||
          url.includes('/administration/userAcess') ||
          url.includes('/administration/dataSynLog') ||
          url.includes('/administration/UseractiveLog');

        this.isAdminSection = url.includes('/administration/vesselRegister') ||
          url.includes('/administration/addvessel') ||
          url.includes('/administration/codeList') ||
          url.includes('/administration/department') ||
          url.includes('/administration/position') ||
          url.includes('/administration/designationRoles') ||
          url.includes('/administration/companyType') ||
          url.includes('/administration/company') ||
          url.includes('/administration/addcompany') ||
          url.includes('/administration/users') ||
          url.includes('/administration/addUsers') ||
          url.includes('/administration/log');
      }
    })
  }

  ngOnInit(): void {
    this.userManagementService.startHeartbeat();
    this.targetLoc = environment.location;
    this.purchaseUrl = environment.purl;
    this.accountUrl = environment.aurl;
    this.qhseUrl = environment.qurl;
    this.techUrl = environment.turl;
    this.userId = this.authStatusService.userId();
    this.changePassForm = this.fb.group({
      userId: [this.userId],
      oldPass: ['', Validators.required],
      newpassword: ['', [Validators.required, Validators.pattern(/^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[!@#\$%\^&\*])(?=.{8,})/), Validators.minLength(8), Validators.maxLength(20)]],
      confirmpassword: ['', [Validators.required, Validators.pattern(/^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[!@#\$%\^&\*])(?=.{8,})/), Validators.minLength(8), Validators.maxLength(20)]]
    })
    this.userFleetForm = this.fb.group({
      userFleetId: [0],
      userId: [this.userId],
      fleetName: ['', [Validators.required]],
      vessels: [''],
    });
    this.dropdownVesselSetting = {
      singleSelection: false,
      idField: 'vesselId',
      textField: 'vesselName',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
      allowSearchFilter: true
    };

    this.usertimelogForm = this.fb.group({
      userActiveRecordId: [0],
      userId: [''],
      module: ["PMS"],
      loginTime: [''],
      city: [''],
      country: [''],
      ip: [''],
      timespent: [''],
      logOutTime: [''],
      minutes: [''],
    });


    this.loadRights();
    this.loadModules();
    this.loadName();
    this.loadDesignation();
    this.loadNotifications();
    this.getLocation();
  }
  get fm() { return this.changePassForm.controls };
  get uflfm() { return this.userFleetForm.controls };
  get utfm() { return this.usertimelogForm.controls };

  startIdleTimer() {
    if (!this.sepValid) return; // Ensure timer doesn't start if sepValid is false
    this.timeoutId = setTimeout(() => {
      console.log('Inactivity detected');
      this.startCountdown();
    }, IdleUserTimes.IdleTime);
  }

  startCountdown() {
    this.countdownValue = IdleUserTimes.CountdownTime / 1000;
    this.countdownId = setInterval(() => {
      this.countdownValue--;
      console.log('You will logout in:', this.countdownValue, 'seconds');
      if (this.countdownValue <= 0) {
        clearInterval(this.countdownId);
        console.log('User idle');
        this.userInactive.next(true);
        localStorage.clear();
        location.reload();
      }
    }, 1000);
  }

  getLocation() {
    // this.userManagementService.getloaction().subscribe((data) => {
    //   debugger
    //   this.loaction=data;
    //   this.Countryname=this.loaction.country_name;
    //   this.Ip=this.loaction.ip;
    //   this.City=this.loaction.city;

    // });
  }
  loadNotifications() {
    const modules = 'PMS,Purchase';
    this.userManagementService.getNotifications(modules)
      .subscribe({
        next: (response) => {
          this.notifications = response.data;
        },
        error: (error) => {
          console.log(error);
        }
      })
  }
  loadRights() {
    this.userManagementService.checkAccessRightByUrlList(moduleEnum.ADMINISTRATION, this.masterMenus.join(',')).subscribe((response) => {
      if (response.status) {
        this.rights = response.data;
        if (this.rights.find(x => x.viewRight) === undefined) {
          this.administrationView = false;
        } else {
          this.administrationView = true;
        }
      }
    }, (error) => {
      console.log(error);
    })
  }

  loadModules() {
    let role = this.authStatusService.ModuleAccess();
    this.modules = role.split(',');

    if (this.modules.includes('PMS')) {
      this.PMS_View = true;
    }

    if (this.modules.includes(' QHSE')) {
      this.QHSE_View = true;
    }

    if (this.modules.includes('Administration')) {
      this.Administration_View = true;
    }
    if (this.modules.includes('Purchase')) {
      this.Purchase_View = true;
    }
    if (this.modules.includes('Crewlink')) {
      this.Crewlink_View = true;
    }

  }

  loadName() {

    let userName = this.authStatusService.FullName();

    // console.log(userName)
  }
  loadDesignation() {

    let designation = this.authStatusService.Designation();

  }
  mouseEnter(div: string) {
    this.fullName = this.authStatusService.FullName();
    this.userName = this.authStatusService.FullName();
    this.designation = this.authStatusService.Designation();
    this.mouse_Enter = true;
    this.companyName = this.authStatusService.companyName();
    this.userCode = this.authStatusService.userCode();
    this.JoiningDate = this.authStatusService.JoiningDate();
    this.DOB = this.authStatusService.DOB();
    this.MobileNumber = this.authStatusService.MobileNumber();
    this.location = this.authStatusService.location();
    this.email = this.authStatusService.Email();
  }

  resetpassword(userId) {
    Swal.fire({
      title: 'Are you sure?',
      text: 'you want to reset Password',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'No'
    }).then((result) => {
      if (result.value) {
        this.userManagementService.resetPassword(userId)
          .subscribe((response) => {
            if (response.status) {
              this.swal.success('Mail send of Password change successfully')
              //this.loadData(0);
              this.router.navigateByUrl("/login");
            }
          },
            (error) => {
              console.log(error);
            })
      }
    })
  }
  // logout() {
  //   var title = "";
  //   Swal.fire({
  //     title: 'Are you sure to logout?',
  //     text: title,
  //     icon: 'warning',
  //     showCancelButton: true,
  //     confirmButtonText: 'Yes',
  //     cancelButtonText: 'No'
  //   }).then((result)=>{
  //     if (result.value){
  //       this.userManagementService.logout();
  //     }
  //     else {
  //       // this.swal.info('Select at least one row')
  //     }
  //   })
  // }

  logout() {  
    this.userManagementService.logoutRecord();
    this.clearLocalStorage();
    this.router.navigateByUrl('/login');
  }
  
  logoutOld() {
    const currentDate = new Date();
    const logInTime = localStorage.getItem(Keys.logInTime);
    const logoutTime = currentDate.toLocaleTimeString();
    const logInDate = new Date(`${currentDate.toLocaleDateString()} ${logInTime}`);
    const logoutDate = new Date(`${currentDate.toLocaleDateString()} ${logoutTime}`);
    this.utfm.loginTime.setValue(logInTime);
    this.utfm.logOutTime.setValue(logoutTime);
    const timeSpentMilliseconds = logoutDate.getTime() - logInDate.getTime();
    const minutes = Math.floor(timeSpentMilliseconds / 60000);
    this.Minutues = minutes;
    const seconds = Math.floor((timeSpentMilliseconds % 60000) / 1000);
    const timespan = { minutes, seconds };
    this.UpdateusereEntryylog(timespan);
    this.clearLocalStorage();
    this.router.navigateByUrl('/login');
  }

  UpdateusereEntryylog(timespan: { minutes: number, seconds: number }) {

    this.utfm.timespent.setValue(timespan);
    this.utfm.city.setValue(this.City);
    this.utfm.country.setValue(this.Countryname);
    this.utfm.ip.setValue(this.Ip);
    this.utfm.userId.setValue(this.userId);
    this.utfm.minutes.setValue(this.Minutues);
    const formattedTime = `${timespan.minutes}:${timespan.seconds < 10 ? '0' + timespan.seconds : timespan.seconds}`;
    const formData = new FormData();
    formData.append('data', JSON.stringify({
      ...this.usertimelogForm.value,
      timespent: formattedTime
    }));

    this.userManagementService.UpdateUserActiveRecord(formData)
      .subscribe(
        response => {
          console.log('Response:', response);
        },
        error => {
          console.error('Error:', error);
          this.closeModal();
        }
      );
  }


  clearLocalStorage() {
    // Clear only the specific items instead of clearing everything
    localStorage.removeItem(Keys.token);
    localStorage.removeItem(Keys.refreshtoken);
    localStorage.removeItem(Keys.logInTime);
    localStorage.removeItem("isLocked"); // for locker folder
  }



  addHandler() {
    if (this.changePassForm.invalid) {
      return;
    }
    //this.password(this.changePassForm.value);

    if (this.fm.newpassword.value != this.fm.confirmpassword.value) {
      this.swal.error('Confirm password not match');
    }
    else {
      const formData = new FormData();
      formData.append('data', JSON.stringify(this.changePassForm.value));

      this.userManagementService.changeUserPassword(formData)
        .subscribe((response) => {

          if (response.messageForRejection == "Incorrect old Password") {
            Swal.fire('', 'The Password You Entered Is Incorrect. Please Try Again', "error");
          }

          else if (response.status) {
            // this.employees = response.data;
            localStorage.setItem(Keys.token, response.token);
            localStorage.setItem(Keys.refreshtoken, response.refreshToken);
            this.swal.success('Password Updated');
            this.closeModal();
          }
        },
          (error) => {
            console.log(error);
          })
      //}
    }
  }
  closeModal() {
    $("#changePassModal").modal('hide');
  }
  comparePwd() {
    if (this.fm.newpassword.value != this.fm.confirmpassword.value)
      this.notMatched = true;
    else
      this.notMatched = false;
  }

  //#region  User Fleet

  loadVessels() {
    this.vesselManagementService.getVessels(0)
      .subscribe((response) => {
        if (response.status) {
          this.vesselss = response.data;
          this.vesselsName = response.data.vesselName;
        } else {
          this.vesselss = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }


  openFleetModal() {
    $("#userFleetModal").modal('show'); this.loadVessels();
    this.loadUserFleetData(0);
  }


  close() {
    this.clear();
    this.userFleetForm.reset();
    this.userFleetForm.controls.userFleetId.setValue(0);
    this.selectVessel = [];
    //this.userFleetForm.controls.vessels.setValue('');
    (document.getElementById('collapseFleet') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapseFleet') as HTMLElement).classList.remove("show");
  }

  onSubmitUserFleet(form: any) {
    this.uflfm.userId.setValue(this.userId);
    this.uflfm.vessels.setValue(this.selectVessel.join(','));
    let formValues = form.value;
    //   formValues.vessels = this.selectVessel.join(',');
    const fmdata = new FormData();
    fmdata.append('data', JSON.stringify(formValues));
    this.userManagementService.addUserFleet(fmdata)
      .subscribe(data => {

        if (data.message == "data added") {
          this.swal.success('Added successfully.');
          this.clear();
          (document.getElementById('collapseFleet') as HTMLElement).classList.remove("show");
          this.loadUserFleetData(0);
        }
        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.clear();
          (document.getElementById('collapseFleet') as HTMLElement).classList.remove("show");
          this.loadUserFleetData(0);
        }
        else if (data.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
          this.loadUserFleetData(0);
        }
        else if (data.message == "not found") {
          this.swal.info('Data exist not exist');
          this.loadUserFleetData(0);
        }
        else {

        }
      });
  }

  loadUserFleetData(status: number) {
    this.userManagementService.loadUserFleet(0, this.userId)
      .subscribe(response => {
        this.userFleetdataSource = response.data;
        this.clear();
        (document.getElementById('collapseFleet') as HTMLElement).classList.remove("show");
      });
  }

  getvessels(ids) {
    var vesselData: any[] = ids.split(',');
    var vessel = this.vesselss.filter(x => vesselData.includes(x.vesselId.toString()));
    return vessel.map(x => x.vesselName).join(',');
  }
  clear() {
    this.userFleetForm.reset();
    this.userFleetForm.controls.userFleetId.setValue(0);
    this.uflfm.vessels.setValue('');
    this.selectVessel.length = 0;
    this.selectVessel = [];
    this.selectedVessel = [];
    // (document.getElementById('abc') as HTMLElement).focus();
  }


  Updatedata(id) {
    (document.getElementById('collapseFleet') as HTMLElement).classList.remove("collapse");
    (document.getElementById('collapseFleet') as HTMLElement).classList.add("show");
    this.userManagementService.getUserFleetById(id)
      .subscribe((response) => {
        if (response.status) {
          this.userFleetForm.patchValue(response.data);
          var objDocR = [];
          this.selectedVessel = [];
          if (response.data.vessels != '' && response.data.vessels != null) {
            objDocR = response.data.vessels.split(',');
            this.selectVessel = response.data.vessels.split(',');
            objDocR.forEach((item) => {
              this.selectedVessel.push(this.vesselss.filter(x => x.vesselId.toString() == item));
            })
            const merge3 = this.selectedVessel.flat(1);
            this.selectedVessel = merge3;
          }
        }
      },
        (error) => {

        });
  }

  //#endregion

  //#region  Vessle Multi-Select-Dropdown
  onvesselSelect(event: any) {
    let isSelect = event.vesselId;
    if (isSelect) {
      this.selectVessel.push(event.vesselId);
    }
  }
  onVesselSelectAll(event: any) {
    if (event)
      this.selectVessel = event.map((x: { vesselId: any; }) => x.vesselId);
  }
  onVesselDeSelect(event: any) {
    let rindex = this.selectVessel.findIndex(vesselId => vesselId == event.vesselId);
    if (rindex != -1) {
      this.selectVessel.splice(rindex, 1)
    }
  }
  onVesselDeSelectAll(event: any) {
    this.selectVessel.length = 0;
    // this.selectedCountries.splice(0, this.selectedCountries.length);
  }


  getLink(Id) {
    return `${btoa(Id)}`;
  }
  //#endregion


  //#region Route To Different Modules
  routeToQHSE() {
    const token = localStorage.getItem('jwtToken');
    const userId = localStorage.getItem('userId');
    const userName = localStorage.getItem('userName');
    const refreshToken = localStorage.getItem('refreshToken');
    if (token && refreshToken) {
      const baseUrl = this.qhseUrl + 'eForm/eFormsExplorer';
      const url = `${baseUrl}?jwtToken=${encodeURIComponent(token || '')}&userId=${userId}&userName=${encodeURIComponent(userName || '')}
        &refreshToken=${encodeURIComponent(refreshToken || '')}`;
      window.open(url);
    }
  }

  routeToPurchase() {
    const token = localStorage.getItem('jwtToken');
    const userId = localStorage.getItem('userId');
    const userName = localStorage.getItem('userName');
    const refreshToken = localStorage.getItem('refreshToken');

    if (token && refreshToken) {
      const baseUrl = this.purchaseUrl + 'Requisition/RequisitionTracking';
      const url = `${baseUrl}?jwtToken=${encodeURIComponent(token || '')}&userId=${userId}&userName=${encodeURIComponent(userName || '')}
        &refreshToken=${encodeURIComponent(refreshToken || '')}`;
      window.open(url, '_blank');
    }
  }
  //#endregion

}
