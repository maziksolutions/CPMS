import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { configurationEnum, LibraryNavEnum, MachineryNavEnum, moduleEnum, pmsMasterNavEnum, pmsOverviewEnum, pmsStepEnum, registerNavEnum, shipMasterEnum, VesselLevelNavEnum } from 'src/app/Pages/Shared/rights-enum';
import { AuthStatusService } from 'src/app/services/guards/auth-status.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { environment } from 'src/environments/environment';
import { VendorService } from 'src/app/services/vendor.service';
import { RouteService } from 'src/app/services/route.service';

export enum IdleUserTimes {
  IdleTime = 240000,
  CountdownTime = 5000
}

declare let Swal, PerfectScrollbar: any, $: any;
@Component({
  selector: 'app-site-layout',
  templateUrl: './site-layout.component.html',
  styleUrls: ['./site-layout.component.css']
})
export class SiteLayoutComponent implements OnInit {
  isDropdownEnabled: boolean = false; userId: any; moduleAccess: any; PMS_View: boolean = false; QHSE_View: boolean = false;
  masterMenus: string[] = Object.keys(registerNavEnum).map(key => registerNavEnum[key]);
  pmsMasterMenus: string[] = Object.keys(pmsMasterNavEnum).map(key => pmsMasterNavEnum[key]);
  pmsConfigEnums: string[] = Object.keys(configurationEnum).map(key => configurationEnum[key]);
  pmsOverviewEnum: string[] = Object.keys(pmsOverviewEnum).map(key => pmsOverviewEnum[key]);
  shipMasterMenus: string[] = Object.keys(shipMasterEnum).map(key => shipMasterEnum[key]);
  libraryMenus: string[] = Object.keys(LibraryNavEnum).map(key => LibraryNavEnum[key]);
 machineryMenus: string[] = Object.keys(MachineryNavEnum).map(key => MachineryNavEnum[key]);
vesselLevelMenus: string[] = Object.keys(VesselLevelNavEnum).map(key => VesselLevelNavEnum[key]);


  pmsSetupMenus: string[] = Object.keys(pmsStepEnum).map(key => pmsStepEnum[key]);
  Administration_View: boolean = false; Purchase_View: boolean = false; Crewlink_View: boolean = false;
  private modules: any[] = []; rights: RightsModel[] = []; pmsMasterRights: RightsModel[] = [];
libraryRights: RightsModel[] = [];machineryRights: RightsModel[] = [];
  pmsOverViewRights: RightsModel[] = [];vesselLevelRights: RightsModel[] = [];
  pmsConfig: RightsModel[] = [];
  shipPMS: RightsModel[] = [];

  pmsSetupRights: RightsModel[] = []; masterView: boolean = false; notMatched: boolean = false; userName: any;
  designation: any; changePassForm: FormGroup; mouse_Enter: boolean = false; fullName: any; JoiningDate: any; userCode: any;
  DOB: any; MobileNumber: any; location: any; email: any; companyName: any; currentRoute: string; xyzForm: FormGroup;
  routeUrl: any; abUrl: string; crUrl: string; selectVessel: string[] = [];
  dropdownVesselSetting: {
    singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string;
    itemsShowLimit: number; allowSearchFilter: boolean;
  };
  vesselss: any; vesselNull: string; userFleetForm: FormGroup; objProcR: any; userFleetdataSource: any[];
  displayedColumns: string[] = ['fleetName', 'vessels']; vesselIds: any; vesselsName: any; selectedVessel: string[] = [];
  userLoc: any; targetLoc: string; VesselId: any; myFleet: any; defaultFleetId: any; vessels: any; fullVesselList: any;
  purchaseUrl: string; accountUrl: string; sepValid: boolean = false; sepPassForm: FormGroup; userActivity; City: any; Minutues: any;
  userInactive: Subject<any> = new Subject(); LogInTime: any; usertimelogForm: FormGroup; loaction: any; Countryname: any; Ip: any;
  activeRouteResult: boolean = false; isConfigSection: boolean = false; isRegisterSection: boolean = false; isPmsMasterSection: boolean = false;isLibrarySection: boolean = false;isMachinerySection: boolean = false;
  isVesselLevelSection: boolean = false;
  //#endregion

  private timeoutId: any; private countdownId: any; private countdownValue: number;

  alertForm: FormGroup; alert: any; alertText: boolean = false; selectedAlerts: any[] = []; notifications: any[] = [];
  selectedNotifications: any[]; qhseUrl: string; techUrl: string; Account_View: boolean = false; REST_View: boolean = false;
  Tech_View: boolean = false; STEP_View: boolean = false;
  pmsOverview: boolean;
  showAlerts: boolean;
companies: { companyId: number; companyName: string }[] = [];allData: any[] = [];fleets: { fleetId: number; fleetName: string }[] = [];
vessellist: any[] = [];
  constructor(private authStatusService: AuthStatusService, private userManagementService: UserManagementService,
    private ActivatedRoute: ActivatedRoute, private vendorService: VendorService, private activeRoute: RouteService,
    private vesselManagementService: VesselManagementService, private swal: SwalToastService, private router: Router, private fb: FormBuilder) {
    const path = this.router.url;
    const parts = path.split('/').filter(x => x);
    const keywords = ['dashboard', 'defectchart', 'pmsdashboardcomponent'];
    if (keywords.some(k => path.toLowerCase().includes(k))) {
      this.routeUrl = 'dashboard';
    } else {
      this.routeUrl = parts[0] || '';
    }

    if (this.sepValid) {
      this.startIdleTimer();
    }
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        const url = event.urlAfterRedirects;
        this.isConfigSection = url.includes('/master/logs') ||
          url.includes('/master/pages') ||
          url.includes('/master/pagecategory') ||
          url.includes('/master/roleBasedAccessRights') ||
          url.includes('/master/userBasedAccessRights') ||
          url.includes('/master/FileExplorer') ||
          url.includes('/master/configureemail') ||
          url.includes('/master/certificateScheduler') ||
          url.includes('/master/defectChartConfiguration');

        this.isRegisterSection = url.includes('/master/jobType') ||
          url.includes('/master/inventorytype') ||
          url.includes('/master/attachmentType') ||
          url.includes('/master/componentType') ||
          url.includes('/master/componentCondition') ||
          url.includes('/master/category') ||
          url.includes('/master/defectType') ||
          url.includes('/master/jobGroup') ||
          url.includes('/master/cause') ||
          url.includes('/master/unitmaster') ||
          url.includes('/master/reasonMaster') ||
          url.includes('/master/priority') ||
          url.includes('/master/classificationsociety') ||
          url.includes('/master/maintenanceReference') ||
          url.includes('/master/addmaintenanceReference') ||
          url.includes('/master/maintenanceProcedure') ||
          url.includes('/master/addmaintenanceProcedure') ||
          url.includes('/master/makerMaster') ||
          url.includes('/master/defectClassification') ||
          url.includes('/master/flagState') ||
          url.includes('/master/vesselCertificate') ||
          url.includes('/master/issuedBy') ||
          url.includes('/master/overdueActivityRatio')

        this.isPmsMasterSection = url.includes('/PMSmaster/spareAssembly/') ||
          url.includes('/PMSmaster/addSpareAssembly/') ||
          url.includes('/PMSmaster/classificationSurvey') ||
          url.includes('/PMSmaster/groupMaster') ||
          url.includes('/PMSmaster/listmaintenance') ||
          url.includes('/PMSmaster/addmaintenance') ||
          url.includes('/PMSmaster/component') ||
          url.includes('/PMSmaster/addComponent') ||
          url.includes('/PMSmaster/spareparts') ||
          url.includes('/PMSmaster/addspare') ||
          url.includes('/PMSmaster/stores') ||
          url.includes('/PMSmaster/addstore')


 this.isLibrarySection = url.includes('/library/componentLibrary') ||
url.includes('/library/maintenanceLibrary') ||
url.includes('/library/spareLibrary') ||
url.includes('/library/addcomponentLinkLibrary') ||
url.includes('/library/positionLibrary') ||
url.includes('/library/spareAssemblyLibrary')
      }
    })
  }

  isMasterSectionActive(): string {
    if (this.router.url.startsWith('/master')) {
      return 'master';
    } else if (this.router.url.startsWith('/PMSmaster')) {
      return 'PMSmaster';
    } else {
      return '';
    }
  }

  @HostListener('window:mousemove')
  @HostListener('window:click')
  @HostListener('window:keypress')
  @HostListener('window:DOMMouseScroll')
  @HostListener('window:mousewheel')
  @HostListener('window:touchmove')
  @HostListener('window:MSPointerMove')
  onUserActivity() {
    this.reset();
  }

  @HostListener('window:keydown', ['$event'])
  onKeydown(event: KeyboardEvent) {
    this.reset(); // Reset timer for any key press
  }


  reset() {
    clearTimeout(this.timeoutId);
    clearTimeout(this.countdownId);
    if (this.sepValid) {
      this.startIdleTimer(); // Restart the idle timer only if sepValid is true
    }
  }

  startIdleTimer() {
    if (!this.sepValid) return; // Ensure timer doesn't start if sepValid is false

    this.timeoutId = setTimeout(() => {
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
        this.userInactive.next(true);
        localStorage.clear();
        location.reload();

      }
    }, 1000);
  }

  ngOnInit(): void {

    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        setTimeout(() => {
          this.reinitializeTheme();
        }, 100);
      }
    });

    setTimeout(() => {
      this.reinitializeTheme();
    }, 500);

    this.manualNavbarInit();

    this.userManagementService.startHeartbeat();
    this.showAlerts = false
    $(".disable-class").attr("disabled", false);
    this.targetLoc = environment.location;
    this.purchaseUrl = environment.purl;
    this.accountUrl = environment.aurl;
    this.qhseUrl = environment.qurl;
    this.techUrl = environment.turl;
    this.userLoc = localStorage.getItem(Keys.site);
    this.userId = this.authStatusService.userId();

    this.activeRoute.getCurrentRoute().subscribe((currentRoute) => {
      this.activeRouteResult = this.router.url === '/Requisition/Requisitionslist' ||
        this.router.url === '/Requisition/RequisitionTracking' || this.router.url === '/Requisition/Rfqlist';
    })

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
    this.xyzForm = this.fb.group({
      vesselId: [''],
      fleetId: [''],
      companyId: [''],
    });
this.xyzForm.get('vesselId')!.valueChanges.subscribe(() => this.filteredData());
    this.sepPassForm = this.fb.group({
      userId: [this.userId],
      sepPassword: ['', [Validators.required, Validators.pattern(/^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[!@#\$%\^&\*])(?=.{8,})/), Validators.minLength(8), Validators.maxLength(20)]],

    })

    this.dropdownVesselSetting = {
      singleSelection: false,
      idField: 'vesselId',
      textField: 'vesselName',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
      allowSearchFilter: true
    };
    // this.getLocation();
    this.loadDropdowns();
    // this.loadVesselss();
    this.loadModules();
    this.loadName();
    this.loadDesignation();
    this.loadNotifications();
    this.loadRightsPmsOverView();
    this.loadRightsShipPms();
    this.loadRightsConfig();
    this.loadRightsPms();
    this.loadRightsSetUp();
    this.loadRights();
    this.loadSepValidation();
    this.loadAlert();
    this.loadRightsLibrary();
    this.loadRightsMachinery();
    this.loadRightsVesselLevel();
    //#region UserTimeLog form


    //#endregion

  }


  // getLocation() {
  //   this.userManagementService.getloaction().subscribe((data) => {
  //     this.loaction = data;
  //     this.Countryname = this.loaction.country_name;
  //     this.Ip = this.loaction.ip;
  //     this.City = this.loaction.city;
  //   });
  // }


  get fm() { return this.changePassForm.controls };
  get sfm() { return this.xyzForm.controls };
  get uflfm() { return this.userFleetForm.controls };
  get utfm() { return this.usertimelogForm.controls };

  reinitializeTheme() {
    if (window['reinitializeNavbar']) {
      window['reinitializeNavbar']();
    }
  }
  manualNavbarInit() {
    const toggleButton = document.querySelector('.navbar-vertical-toggle');
    const html = document.documentElement;

    if (toggleButton && toggleButton.parentNode) {
      const newToggleButton = toggleButton.cloneNode(true) as HTMLElement;
      toggleButton.parentNode.replaceChild(newToggleButton, toggleButton);

      newToggleButton.addEventListener('click', function () {
        html.classList.toggle('navbar-vertical-collapsed');

        const isCollapsed = html.classList.contains('navbar-vertical-collapsed');
        localStorage.setItem('isNavbarVerticalCollapsed', isCollapsed.toString());
      });

      const wasCollapsed = localStorage.getItem('isNavbarVerticalCollapsed') === 'true';
      if (wasCollapsed) {
        html.classList.add('navbar-vertical-collapsed');
      }
    } else {
      console.warn('Toggle button or its parent not found');
    }
  }

  ngAfterViewInit() {
    // this.getLocation();
    if (this.targetLoc == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.xyzForm.controls.vesselId.setValue(this.VesselId);
      this.xyzForm.controls.vesselId.disable();

      localStorage.setItem('searchVessel', environment.vesselId.toString());
    }
    else {
      this.loadUserFleetDatas();
      if (localStorage.getItem('searchVessel')) {
        this.xyzForm.controls.vesselId.setValue(localStorage.getItem('searchVessel'));
        this.VesselId = localStorage.getItem('searchVessel');
      }
      else {
        this.xyzForm.controls.vesselId.setValue(0);
        this.VesselId = null;
      }
    }
  }

  refreshVessel() {
    // this.loadUserFleetDatas();
    this.vesselNull = '0';
    localStorage.removeItem('searchVessel');
    this.xyzForm.controls.vesselId.setValue(0);
    this.VesselId = null;
    window.location.reload();
  }

  loadSepValidation() {
    if (localStorage.getItem('sepValid')) {
      this.sepValid = Boolean(localStorage.getItem('sepValid'));
    }
  }

  filteredData() {
    localStorage.removeItem('searchCompany');
    this.VesselId = this.sfm.vesselId.value;
    localStorage.setItem('searchVessel', this.sfm.vesselId.value);
    window.location.reload();
  }

  loadUserFleetDatas() {
    this.userManagementService.loadUserFleet(0, parseInt(this.userId)).subscribe({
      next: response => {
        this.myFleet = response.data;
        if (localStorage.getItem('searchFleet')) {
          this.sfm.fleetId.setValue(localStorage.getItem('searchFleet'));
          this.VesselId = null;
          var Ids = localStorage.getItem('searchFleet');
          var vesselList = this.myFleet.filter(x => x.userFleetId == Ids)[0]["vessels"];
          if (vesselList != null && vesselList != undefined) {
            if (this.fullVesselList != null && this.fullVesselList != undefined) {
              localStorage.setItem('vesselList', vesselList);
              this.vessels = this.fullVesselList.filter(x => vesselList.split(",").includes(x.vesselId.toString()));
            }
            else {
              this.vesselManagementService.getVessels(0).subscribe((response) => {
                if (response.status) {
                  this.vessels = response.data.filter(x => vesselList.split(",").includes(x.vesselId.toString()));
                  this.fullVesselList = response.data;
                }
              });
            }
          }
        }
        else {
          if (response.data.filter(x => x.fleetName == 'Default Vessels').length > 0) {
            this.defaultFleetId = response.data.filter(x => x.fleetName == 'Default Vessels')[0]['userFleetId'];
            var Id = response.data.filter(x => x.fleetName == 'Default Vessels')[0]['userFleetId'];
            this.sfm.fleetId.setValue(Id);
            localStorage.setItem('searchFleet', Id);
            this.VesselId = null;
            var vesselList = this.myFleet.filter(x => x.userFleetId == Id)[0]["vessels"];
            if (vesselList != null && vesselList != undefined) {
              localStorage.setItem('vesselList', vesselList);
              this.vessels = this.fullVesselList.filter(x => vesselList.split(",").includes(x.vesselId.toString()));
            }
          }
        }
      },
      error: (error) => {
        console.log(error)
      }
    });
  }

  filteredVessels(id) {
    localStorage.removeItem('searchCompany');
    this.sfm.fleetId.setValue(id);
    localStorage.setItem('searchFleet', id);
    localStorage.removeItem('searchVessel');
    this.VesselId = null;
    var vesselList = this.myFleet.filter(x => x.userFleetId == id)[0]["vessels"];
    if (vesselList != null && vesselList != undefined && this.fullVesselList.length > 0) {
      localStorage.setItem('vesselList', vesselList);
      this.vessels = this.fullVesselList.filter(x => vesselList.split(",").includes(x.vesselId.toString()));
    }
    window.location.reload();
  }
  loadVesselss() {
    if (localStorage.getItem('vessels')) {
      this.vessels = localStorage.getItem('vessels');
    }
    else {
      this.vesselManagementService.getVessels(0).subscribe({
        next: (response) => {
          if (response.status) {
            this.vessels = response.data;
            localStorage.setItem('vessels', response.data);
            this.fullVesselList = response.data;
          } else {
            this.vessels = [];
            this.fullVesselList = [];
          }
        },
        error: (error) => {
          console.log(error);
        }
      })
    }
  }
  loadRights() {
    var masterUrls = this.masterMenus.join(',');
    this.userManagementService.registerAccess().subscribe({
      next: (response) => {
        if (response.status) {
          this.rights = response.data;
          this.masterView = true;
          // if (this.rights.find(x => x.viewRight) === undefined) {
          //   this.masterView = false;
          // } else {
          //   this.masterView = true;
          // }
        }
      },
      error: (error) => {
        console.log(error);
      }
    })
  }
  loadRightsPms() {
    this.userManagementService.checkAccessRightByUrlListNew(moduleEnum.PMS, this.pmsMasterMenus.join(',')).subscribe({
      next: (response) => {
        if (response.status) {
          this.pmsMasterRights = response.data;
          this.masterView = true;
          // if (this.pmsMasterRights.find(x => x.viewRight) === undefined) {
          //    this.masterView = false;
          // } else {
          //    this.masterView = true;
          // }
        }
      },
      error: (error) => {
        console.log(error);
      }
    })
  }

 loadRightsLibrary() {
    this.userManagementService.checkAccessRightByUrlListNew(moduleEnum.PMS, this.libraryMenus.join(',')).subscribe({
      next: (response) => {
        if (response.status) {
          this.libraryRights = response.data;
          this.masterView = true;
          // if (this.pmsMasterRights.find(x => x.viewRight) === undefined) {
          //    this.masterView = false;
          // } else {
          //    this.masterView = true;
          // }
        }
      },
      error: (error) => {
        console.log(error);
      }
    })
  }

loadRightsMachinery() {
    this.userManagementService.checkAccessRightByUrlListNew(moduleEnum.PMS, this.machineryMenus.join(',')).subscribe({
      next: (response) => {
        if (response.status) {
          this.machineryRights = response.data;
          this.masterView = true;
          // if (this.pmsMasterRights.find(x => x.viewRight) === undefined) {
          //    this.masterView = false;
          // } else {
          //    this.masterView = true;
          // }
        }
      },
      error: (error) => {
        console.log(error);
      }
    })
  }


  loadRightsVesselLevel() {
    this.userManagementService.checkAccessRightByUrlListNew(moduleEnum.PMS, this.vesselLevelMenus.join(',')).subscribe({
      next: (response) => {
        if (response.status) {
          this.vesselLevelRights = response.data;
          this.masterView = true;
          // if (this.pmsMasterRights.find(x => x.viewRight) === undefined) {
          //    this.masterView = false;
          // } else {
          //    this.masterView = true;
          // }
        }
      },
      error: (error) => {
        console.log(error);
      }
    })
  }


  loadRightsShipPms() {
    this.userManagementService.checkAccessRightByUrlListNew(moduleEnum.PMS, this.shipMasterMenus.join(',')).subscribe({
      next: (response) => {
        if (response.status) {
          this.shipPMS = response.data;
          // this.masterView = true;
          // if (this.pmsMasterRights.find(x => x.viewRight) === undefined) {
          //    this.masterView = false;
          // } else {
          //    this.masterView = true;
          // }
        }
      },
      error: (error) => {
        console.log(error);
      }
    })
  }

  loadRightsPmsOverView() {
    this.userManagementService.checkAccessRightByUrlListNew(moduleEnum.PMS, this.pmsOverviewEnum.join(',')).subscribe({
      next: (response) => {
        if (response.status) {
          this.pmsOverViewRights = response.data;
          this.pmsOverview = true;
          // if (this.pmsMasterRights.find(x => x.viewRight) === undefined) {
          //    this.masterView = false;
          // } else {
          //    this.masterView = true;
          // }
        }
      },
      error: (error) => {
        console.log(error);
      }
    })
  }

  loadRightsSetUp() {
    this.userManagementService.checkAccessRightByUrlListNew(moduleEnum.PMS, this.pmsSetupMenus.join(',')).subscribe({
      next: (response) => {
        if (response.status) {
          this.pmsSetupRights = response.data;
          if (this.pmsSetupRights.find(x => x.viewRight) === undefined) {
            // this.masterView = false;
          } else {
            // this.masterView = true;
          }
        }
      },
      error: (error) => {
        console.log(error);
      }
    })
  }

  loadRightsConfig() {
    this.userManagementService.checkAccessRightByUrlListNew(moduleEnum.PMS, this.pmsConfigEnums.join(',')).subscribe({
      next: (response) => {
        if (response.status) {
          this.pmsConfig = response.data;
          if (this.pmsSetupRights.find(x => x.viewRight) === undefined) {
            // this.masterView = false;
          } else {
            // this.masterView = true;
          }
        }
      },
      error: (error) => {
        console.log(error);
      }
    })
  }

  loadNotifications() {
    const modules = 'PMS,Purchase';
    this.userManagementService.getNotifications(modules).subscribe({
      next: (response) => {
        if (response.status === true) {
          (document.getElementById('navbarDropdownNotification') as HTMLElement).classList.add("notification-indicator");
          this.notifications = response.data;
        } else {
          (document.getElementById('navbarDropdownNotification') as HTMLElement).classList.remove("notification-indicator");
          this.notifications = response.data
        }
      },
      error: (error) => {
        console.log(error);
      }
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
    if (this.modules.includes('Account')) {
      this.Account_View = true;
    }
    if (this.modules.includes('STEP')) {
      this.STEP_View = true;
    }
    if (this.modules.includes('Technical')) {
      this.Tech_View = true;
    }
    if (this.modules.includes('RestHours')) {
      this.REST_View = true;
    }
  }
  loadName() {
    let userName = this.authStatusService.FullName();
  }
  loadDesignation() {
    let designation = this.authStatusService.Designation();
  }
  mouseEnter(div: string) {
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
        this.userManagementService.resetPassword(userId).subscribe({
          next: (response) => {
            if (response.status) {
              this.swal.success('Mail send of Password change successfully')
              //this.loadData(0);
              this.router.navigateByUrl("/login");
            }
          },
          error: (error) => {
            console.log(error);
          }
        })
      }
    })
  }

  logout() {
    this.userManagementService.logoutRecord();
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

    this.userManagementService.UpdateUserActiveRecord(formData).subscribe({
      next: (res) => {

      },
      error: (error) => {
        console.error('Error:', error);
        this.closeModal();
      }
    });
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
      this.userManagementService.changeUserPassword(formData).subscribe({
        next: (response) => {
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
        error: (error) => {
          console.log(error);
        }
      })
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
    this.vesselManagementService.getVessels(0).subscribe({
      next: (response) => {
        if (response.status) {
          this.vesselss = response.data;
          this.vesselsName = response.data.vesselName;
        } else {
          this.vesselss = [];
        }
      },
      error: (error) => {
        console.log(error);
      }
    })
  }

  addSEPHandler(): void {
    if (this.sepPassForm.invalid) {
      Swal.fire('Error', 'Please enter the password.', 'error');
      return;
    }

    const enteredPassword = this.sepPassForm.get('sepPassword')?.value;
    const staticPassword = 'Admin@123';

    if (enteredPassword === staticPassword) {
      this.sepValid = true;
      let isSepValid = 'true';
      localStorage.setItem('sepValid', isSepValid)
      this.closeSEPModal();
    }
    else {
      this.swal.error("Password is incorrect.");
    }
    // const formData = new FormData();
    // formData.append('data', JSON.stringify(this.sepPassForm.value));

    // this.userManagementService.sEPPassword(formData).subscribe(
    //   (response) => {
    //     if (response.messageForRejection === 'Incorrect old Password') {
    //       Swal.fire('', 'The Password You Entered Is Incorrect. Please Try Again', 'error');
    //     } else if (response.status) {
    //       this.sepValid = true;
    //       localStorage.setItem('token', response.token);
    //       localStorage.setItem('refreshtoken', response.refreshToken);
    //       Swal.fire('Success', 'Password Updated Successfully.', 'success');
    //       this.closeSEPModal();
    //     }
    //   },
    //   (error) => {
    //     console.error(error);
    //     Swal.fire('Error', 'Something went wrong. Please try again later.', 'error');
    //   }
    // );
  }

  closeSEPModal() {
    $("#SEPPassModal").modal('hide');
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
    this.userManagementService.loadUserFleet(status, parseInt(this.userId)).subscribe({
      next: response => {
        // var objProcR = [];
        this.userFleetdataSource = response.data;
        // var objProcR = [];
        // this.selectVessel = [];
        // objProcR = response.data.vessels.split(',');
        // console.log(objProcR)
        // objProcR.forEach((item)=>{
        //   this.selectVessel.push(this.vesselss.filter(x => x.vesselId == item));
        // })
        // this.vesselNames = 
        this.clear();
        (document.getElementById('collapseFleet') as HTMLElement).classList.remove("show");
      },
      error: (err) => {
        console.log(err)
      }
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
    this.userManagementService.getUserFleetById(id).subscribe({
      next: (response) => {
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
      error: (error) => {
        console.log(error)
      }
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

  // #region  Alert & Notification
  goToApprovalPage(data) {
    if (data && data.moduleName && data.pageUrl) {
      const modifiedUrl = data.pageUrl.replace('Requisition', 'pmsOverview');
      this.router.navigate([modifiedUrl, data.tableId]);
    }
  }
  clearAlert() {
    if (this.selectedAlerts.length > 0) {
      this.vendorService.archiveAlerts(this.selectedAlerts).subscribe(res => {
        if (res) {
          // this.selectedNotifications.length = 0
          this.loadAlert()
        }
      })
    }
  }
  loadAlert() {
    this.alert = []
    this.vendorService.getAlert('Purchase', 'tblPMRequisitions').subscribe(res => {
      if (res.status === true) {
        (document.getElementById('navbarDropdownAlert') as HTMLElement).classList.add("notification-indicator");
        this.alert = res.data;
      } else {
        (document.getElementById('navbarDropdownAlert') as HTMLElement).classList.remove("notification-indicator");
      }
    })
  }
  goToNotificationPage(data) {
    this.vendorService.updateNotification(data.notificationId).subscribe(res => {
      if (res.status === true) {
        this.loadNotifications();
      }
    })
  }
  clearNotification() {
    if (this.selectedNotifications !== undefined) {
      if (this.selectedNotifications.length > 0) {
        this.vendorService.archiveNotifications(this.selectedNotifications).subscribe(res => {
          if (res) {
            this.selectedNotifications.length = 0
            this.loadNotifications()
          }
        })
      }
    } else {
      this.swal.error('Please Select Notification...');
    }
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


loadDropdowns() {
  if (this.targetLoc != 'Office') return;   // vessel login has a fixed vessel

  this.userManagementService.getUserVesselHierarchy().subscribe(res => {
    const data = res?.data ?? [];
    const complete = data.filter((x: any) => x.companyId && x.fleetId);

    this.allData    = data;
    this.companies  = this.distinct(complete, 'companyId', 'companyName');
    this.fleets     = [];
    this.vessellist = [];

    if (this.companies.length === 0) return;

    // searchVessel can now be "5" or "5,7,9"
    const savedVessels: number[] = (localStorage.getItem('searchVessel') ?? '')
      .split(',')
      .map(Number)
      .filter(n => n > 0);
    const savedFleet = +(localStorage.getItem('searchFleet') ?? 0);
    const savedComp  = +(localStorage.getItem('searchCompany') ?? 0);

    const vRow = savedVessels.length
      ? this.allData.find(x => x.vesselId === savedVessels[0])
      : null;
    const fRow = savedFleet ? this.allData.find(x => x.fleetId === savedFleet) : null;

    if (vRow) {
      // restore company + fleet, then only the saved vessels that belong to that fleet
      this.selectCompany(vRow.companyId, vRow.fleetId);
      const valid = this.vessellist
        .map(v => v.vesselId)
        .filter(id => savedVessels.includes(id));
      this.xyzForm.patchValue({ vesselId: valid }, { emitEvent: false });
    } else if (fRow) {
      this.selectCompany(fRow.companyId, fRow.fleetId);
    } else if (savedComp && this.companies.find(c => c.companyId === savedComp)) {
      this.selectCompany(savedComp);
    } else {
      this.selectCompany(this.companies[0].companyId);
    }

    this.filteredData();   // saves the selection and calls setVessel
  });
}

onCompanyChange(companyId: any) {
  this.selectCompany(+companyId);
  this.filteredData();
}

onFleetChange(fleetId: any) {
  this.selectFleet(+fleetId);
  this.filteredData();
}

private selectCompany(companyId: number, fleetId?: number) {
  const byCompany = this.allData.filter(x => x.companyId == companyId);
  this.fleets = this.distinct(byCompany, 'fleetId', 'fleetName');
  this.xyzForm.patchValue({ companyId }, { emitEvent: false });

  if (this.fleets.length > 0) {
    this.selectFleet(fleetId ?? this.fleets[0].fleetId);
  } else {
    this.vessellist = [];
    this.xyzForm.patchValue({ fleetId: '', vesselId: [] }, { emitEvent: false });
  }
}

private selectFleet(fleetId: number) {
  this.vessellist = this.allData.filter(x => x.fleetId == fleetId);
  // default: first vessel selected. Use [] instead to default to "all vessels"
  const first = this.vessellist.length > 0 ? [this.vessellist[0].vesselId] : [];
  this.xyzForm.patchValue({ fleetId, vesselId: first }, { emitEvent: false });
}

private distinct<T extends Record<string, any>>(
  list: T[],
  idKey: keyof T,
  nameKey: keyof T
): any[] {
  const map = new Map<any, any>();
  list.forEach(x => {
    if (x[idKey] != null && !map.has(x[idKey])) {
      map.set(x[idKey], { [idKey]: x[idKey], [nameKey]: x[nameKey] });
    }
  });
  return Array.from(map.values());
}
}
