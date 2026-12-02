import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { RightsModel } from '../../Models/page-rights';
import { ActivatedRoute, Router } from '@angular/router';
import { DialogService } from 'primeng/dynamicdialog';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { Keys } from '../../Shared/localKeys';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { configurationEnum, moduleEnum, pmsOverviewEnum } from '../../Shared/rights-enum';
import { UserManagementService } from 'src/app/services/user-management.service';
import * as moment from 'moment';
import { environment } from 'src/environments/environment';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { AuthStatusService } from 'src/app/services/guards/auth-status.service';
declare let Swal, $: any;
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { LazyLoadEvent } from 'primeng/api';
import { TableLazyLoadEvent } from 'primeng/table';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-certificate-explorer',
  templateUrl: './certificate-explorer.component.html',
  styleUrls: ['./certificate-explorer.component.css'],
  providers: [DialogService]
})
export class CertificateExplorerComponent implements OnInit {
  HeaderName: string[] = ['VesselName', 'GroupName', 'CertificateName', 'Type', 'DoneDate', 'DueDate', 'DuePeriod', 'CertificateNumber', 'Location', 'Remarks']; displayDialog: boolean = false;
  @ViewChild('searchInput') searchInput: ElementRef; SearchPagination: string; selected: any[];
  flag; pkey: number = 0; targetLoc: string; InNext: boolean = false; urlSafe: SafeResourceUrl;
  otherToggle: boolean = false; VesselId: any = 0; isSearch: boolean = false; LocationPortList: any[] = [];
  dataSource: any[]; rights: RightsModel; searchForm: FormGroup; pageSizeS = 200; filteredCountries: any[];
  deletetooltip: any; pageNumber: number = 0; CertificateExplorerSearchForm: FormGroup; remarkstoShow: any;
  rows: number = 200; page: number = 1; categories: any[]; pageTotal: number = 0; pageSize = 200;
  selection: any[]; PageTotal: any; OverDue: boolean = false; currentPageS = 0; urlToOpen: any = ""; xza
  certificateGroups: any[]; Due: boolean = false; attachmentData: any[];
  FleetId: any; FilterToggle: string = '9'; certificateExplorers: any[]; ShowDate: boolean = false;
  dropdowncertificateGroupsSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
  dropdowncertificateExplorerSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
  dropdownTypesSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; }; flags: any[];
  dropdownFlagsSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };
  selectCertificateGroup: string[] = []; selectedLocationPort: { locationId: number, fullName: string }[] = [];
  selectCertificateExplorer: string[] = []; ShowFlagDropdown: boolean = false;
  selectType: string[] = []; ShowComponentDropdown: boolean = false;
  selectFlag: string[] = []; ShowPortDropdown: boolean = false;
  modifiycolumnList: any[]; ClickPdf: any = ""; CertificateExplorerId: any; certificateGroup: any;
  types: any = [
    { typeId: 3, typeName: 'Annual' },
    { typeId: 5, typeName: 'Definitive' },
    { typeId: 4, typeName: 'Intermediate' },
    { typeId: 1, typeName: 'Interim' },
    { typeId: 2, typeName: 'Short Term' }


  ];

  Id: any; certificateData: any[]; vesselName: string;
  VesselCertificateId: any; vessels: any[];
  showVessel: any;

  request: any = {
  sortfield: '',
  sortorder: 1
};

  constructor(private fb: FormBuilder, public dialog: DialogService, private swal: SwalToastService, private ngxUiLoaderService: NgxUiLoaderService
    , private exportExcelService: ExportExcelService, private router: Router, public sanitizer: DomSanitizer, private shipmasterService: ShipmasterService, private userManagementService: UserManagementService, private authStatusService: AuthStatusService, private route: ActivatedRoute,) { }
  ngOnDestroy() {
    $('#certificateExplorer').removeClass('active');
  }
  ngOnInit(): void {
    $('#certificateExplorer').addClass('active');
    this.Id = atob(this.route.snapshot.paramMap.get('id')!);
    this.VesselCertificateId = atob(this.route.snapshot.paramMap.get('id')!).toString();

    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp("Your session has expired. please log in again to continue");
      this.router.navigateByUrl('/login');
    }
    this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      excel: [''],
      type: ['Default'],
      certType: [''],
      vesselId: [this.VesselId],
      pdfType: [''],
      allData: [],
    });
    this.CertificateExplorerSearchForm = this.fb.group({
      filterType: [''],
      location: [''],
      vessel: [''],
      vesselIds: [''],
      pageNumber: [''],
      pageSize: [this.pageSizeS],
      dateType: [''],
      dateTypeInput: [0],
      fromDate: [''],
      toDate: [''],
      certificateGroups: [''],
      certificateExplorers: [''],
      types: [''],
      certificateGroupss: [''],
      certificateExplorerss: [''],
      typess: [''],
      pdfType: [''],
      certType: [''],
      portId: [''],
      portIds: [''],
      shipComponentName: [''],
      shipComponentId: [''],
      flagStates: [''],
      flagStatess: [''],
      components: [''],
    });
    this.dropdowncertificateGroupsSetting = {
      singleSelection: false,
      idField: 'certificateGroupId',
      textField: 'groupName',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
      allowSearchFilter: true
    };
    this.dropdowncertificateExplorerSetting = {
      singleSelection: false,
      idField: 'certificateScheduleId',
      textField: 'certificateName',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
      allowSearchFilter: true
    };
    this.dropdownTypesSetting = {
      singleSelection: false,
      idField: 'typeId',
      textField: 'typeName',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
      allowSearchFilter: true
    };
    this.dropdownFlagsSetting = {
      singleSelection: false,
      idField: 'flagStateId',
      textField: 'flagStateName',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
      allowSearchFilter: true
    };
    // if (this.targetLoc == 'Vessel') {
    //   this.VesselId = environment.vesselId;
    //   this.searchForm.controls.vesselId.setValue(environment.vesselId);
    // }

    this.loadRights();
    this.loadData(0);
    this.loadCertificateExplorerModifyColumn();
    this.loadGroups();
    this.loadCertificateExplorer();
    this.loadPortList();
    this.loadFlagData();
    this.targetLoc = environment.location;
    if (environment.location == 'Vessel') {
      this.showVessel = environment.vesselId;
      this.VesselId = environment.vesselId;
      this.vesselName = environment.vesselname;
      this.searchForm.controls.vesselId.setValue(environment.vesselId);
    }
    else {
      this.searchForm.controls.vesselId.setValue(0);
      this.VesselId = 0;
    }
    if (localStorage.getItem('searchVessel')) {
      this.showVessel = localStorage.getItem('searchVessel');
    }

  }
  get sfm() { return this.searchForm.controls };
  get scefm() { return this.CertificateExplorerSearchForm.controls };

  loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, pmsOverviewEnum.certificateExplorer).subscribe((response) => {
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

  loadGroups() {
    this.shipmasterService.getCertificateGroups(0)
      .subscribe((response) => {
        if (response.status) {
          this.certificateGroups = response.data;
        } else {
          this.certificateGroups = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  genratePDF(type: any) {

    this.ClickPdf = type;

    if (this.SearchPagination == 'No') {
      this.sfm.pdfType.setValue('Yes');
      this.loadData(0);
    }
    if (this.SearchPagination == 'Yes') {
      this.scefm.pdfType.setValue('Yes');
      this.SearchSubmit();
    }
  }
  loadCertificateExplorer() {
    this.shipmasterService.certificateExplorers()
      .subscribe((response) => {
        if (response.status) {
          this.certificateExplorers = response.data;
        } else {
          this.certificateExplorers = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  loadView(type: any) {
    this.ClickPdf = "";
    this.sfm.type.setValue('Default');
    this.loadData(this.flag);
  }
  loadType(type: any) {
    this.ClickPdf = "";
    this.sfm.certType.setValue(type);
    this.loadData(this.flag);
  }
loadTypeView(type){
  this.ClickPdf = "";
    this.sfm.type.setValue(type);
    this.loadData(this.flag);
}
  loadData(status: number) {
    this.selection = [];
    if (this.Id != '0') {

      this.searchForm.patchValue(JSON.parse(localStorage.getItem('searchData') as string));
      this.pageNumber = this.sfm.pageNumber.value;
      this.rows = this.sfm.pageSize.value;
      this.sfm.excel.setValue('False');
      this.sfm.pdfType.setValue('No');
      this.Id = '0';
    }

    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);

    this.sfm.excel.setValue('False');
    // if (localStorage.getItem('searchFleet')) {
    //   this.sfm.fleetId.setValue(localStorage.getItem('searchFleet'));
    //   this.FleetId = localStorage.getItem('searchFleet');
    // }
    if (this.targetLoc == 'Vessel') {
      this.VesselId = environment.vesselId;
      this.sfm.vesselId.setValue(environment.vesselId);
    }
    else {
      this.sfm.vesselId.setValue(this.VesselId == null ? 0 : this.VesselId);
    }
    // this.sfm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);
    if (localStorage.getItem('searchVessel')) {
      this.sfm.vesselId.setValue(localStorage.getItem('searchVessel') as string);
      this.VesselId = localStorage.getItem('searchVessel');
      this.showVessel = localStorage.getItem('searchVessel');
    }
    if (this.ClickPdf == "PDF") {
      this.ngxUiLoaderService.start();
      this.sfm.pdfType.setValue('Yes');
      this.shipmasterService.CertificatePDF(this.searchForm.value)
      .pipe(finalize(() => this.ngxUiLoaderService.stop()))
        .subscribe({next: response => {

          let filename = "VesselCertificateStatus" + moment(new Date()).format("DDMMYYhhmmss").toString();
          let a = document.createElement("a");
          document.body.appendChild(a);
          a.href = environment.url + response.data[0].filePath;
          a.download = filename;
          a.click();
          document.body.removeChild(a);
        }});
    }
    else if (this.ClickPdf == "Excel") {
      
      this.ClickPdf = "";
      this.sfm.excel.setValue('True');
      this.ngxUiLoaderService.start()
      this.sfm.pdfType.setValue('No');
      localStorage.setItem('searchData', JSON.stringify(this.searchForm.getRawValue()))
      this.shipmasterService.getCertificateExplorers(this.searchForm.getRawValue())
        .pipe(finalize(() => this.ngxUiLoaderService.stop()))
        .subscribe({next:response => {
          this.flag = status;
          this.SearchPagination = "No";
          if (response.data.length == 0)
            this.swal.info('No data to Export');
          else
            this.exportAsXLSXDefect(JSON.parse(JSON.stringify(response.data)));
        }});
    }
    else {
      this.ClickPdf = "";
      this.ngxUiLoaderService.start();
      this.sfm.excel.setValue('False');
      this.sfm.pdfType.setValue('No');

      localStorage.setItem('searchData', JSON.stringify(this.searchForm.getRawValue()))
      this.shipmasterService.getCertificateExplorersNew(this.searchForm.getRawValue())
        .pipe(finalize(() => this.ngxUiLoaderService.stop()))
        .subscribe({next: response => {
          this.flag = status;
          this.SearchPagination = "No";
          this.ClickPdf = "";
          this.dataSource = [...response.data].sort((a, b) => {
            const versionA = this.extractVersionParts(a['certificateName']);
            const versionB = this.extractVersionParts(b['certificateName']);

            const maxLen = Math.max(versionA.length, versionB.length);

            for (let i = 0; i < maxLen; i++) {
              const partA = versionA[i] || 0;
              const partB = versionB[i] || 0;
              if (partA !== partB) {
                return partA - partB;
              }
            }

            return 0;
          });
          // console.log(response.data);    
          
          if(this.sfm.allData.value == true){
          this.certificateData = this.groupByCategory1(this.dataSource);
          // this.sfm.type.setValue("Default")
          }
          
          else{
          this.certificateData = this.groupByCategory(this.dataSource);  
          }
          setTimeout(() => {
            const el = document.getElementById('row' + this.VesselCertificateId);
            if (el) {
              el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
          }, 200); // Delay may need to be slightly increased for large tables

          
          this.PageTotal = response.total;
        }});
    }
  }

// loadEmployee(event: TableLazyLoadEvent) {
//   alert("Hello");
//   
//   this.requset.sortfield = event.sortField || '';
//   this.requset.sortorder = event.sortOrder ?? 1;
//   this.loadData(this.flag);
// }

loadEmployee(event: TableLazyLoadEvent) {
  
  this.request.sortfield = event.sortField || '';
  this.request.sortorder = event.sortOrder ?? 1;
  this.loadData(this.flag);
}

  private extractVersionParts(value: string): number[] {
    const match = value?.match(/^(\d+(\.\d+)+)/); // matches full version prefix like "3.11"
    if (match) {
      return match[0].split('.').map(n => parseInt(n, 10));
    }

    // fallback: single number or no number at all
    const single = value?.match(/^\d+/);
    return single ? [parseInt(single[0], 10)] : [Number.POSITIVE_INFINITY];
  }

  toggleGroup(group: any) {
    group.expanded = !group.expanded;
  }
  toggleCertificate(certificate) {
    certificate.expanded = !certificate.expanded;
  }

  // Toggle the expansion of the group within a vessel
  toggleGroupInVessel(group: any) {
    group.expanded = !group.expanded;
  }

  // Toggle the expansion of the certificate group
  toggleCertificateGroup(certificateGroup: any) {
    certificateGroup.expanded = !certificateGroup.expanded;
  }

  groupByCategory1(items: any[]): any[] {
    
    const grouped = items.reduce((acc, item) => {
      
      const vessel = item.vesselName;
      const groupName = item.groupName;  // Assuming there's a `groupName` property in the item
      const certificate = item.certificateName;
      const vesselCertificateId = item.vesselCertificateId;
      // const expiryStatus = item.expiryStatus;
      if (!acc[vessel]) {
        acc[vessel] = { vessel, groups: [], expanded: true };  // Vessel default expanded to true
      }

      let group = acc[vessel].groups.find(g => g.groupName === groupName);

      if (!group) {
        group = { groupName, certificates: {}, expanded: true };  // Group default expanded to true
        acc[vessel].groups.push(group);
      }

      if (!group.certificates[certificate]) {
        group.certificates[certificate] = { certificate, items: [], expanded: true, vesselCertificateId };  // Certificate default expanded to true
      }

      group.certificates[certificate].items.push(item);
      return acc;
    }, {});

    
    // Convert the object to an array
    return Object.values(grouped).map(vesselGroup => {
      
      (vesselGroup as any).groups = (vesselGroup as any).groups.map(group => {
        
        group.certificates = Object.values(group.certificates)
        return group;
      });
      return vesselGroup;
    });
  }

  groupByCategory(items: any[]): any[] {
    
  // Step 1: Filter only items with all 3 fields non-null
  const filteredItems = items.filter(item =>
    item.certificateNumber !== null &&
    item.dueDate !== null &&
    item.startDate !== null
  );

  // Step 2: Group the filtered items
  const grouped = filteredItems.reduce((acc, item) => {
    const vessel = item.vesselName;
    const groupName = item.groupName;
    const certificate = item.certificateName;
    const vesselCertificateId = item.vesselCertificateId;

    if (!acc[vessel]) {
      acc[vessel] = { vessel, groups: [], expanded: true };
    }

    let group = acc[vessel].groups.find(g => g.groupName === groupName);
    if (!group) {
      group = { groupName, certificates: {}, expanded: true };
      acc[vessel].groups.push(group);
    }

    if (!group.certificates[certificate]) {
      group.certificates[certificate] = {
        certificate,
        items: [],
        expanded: true,
        vesselCertificateId
      };
    }

    group.certificates[certificate].items.push(item);
    return acc;
  }, {});

  // Step 3: Convert grouped object to array
  return Object.values(grouped).map(vesselGroup => {
    (vesselGroup as any).groups = (vesselGroup as any).groups.map(group => {
      group.certificates = Object.values(group.certificates);
      return group;     
    });
    return vesselGroup;   
  });
}

  showAttachment(id, type) {
    this.shipmasterService.GetattachmentByVesselCertificateId(id, type)
      .subscribe((response) => {
        if (response.status) {
          this.attachmentData = response.data;
          this.openAttachmentPopup(this.attachmentData[0]?.atachmentURL);
        } else {
          this.attachmentData = [];
          this.swal.info('Attachment not found.');
        }
      });
  }
  openAttachmentPopup(url) {
    $("#openAttachmentModal").modal('show');
    this.viewPDF(url);
  }
  CloseModal() {
    //this.certificateForm.reset();
    $("#openAttachmentModal").modal('hide');
  }
  viewPDF(url) {
    this.urlToOpen = url == null ? null : (environment.url + url);
    this.urlSafe = this.sanitizer.bypassSecurityTrustResourceUrl(environment.url + url);
  }

  SearchSubmit() {
    this.isSearch = true;
      if (this.isSearch == true) {
      this.scefm.pageNumber.setValue(this.currentPageS);
      this.scefm.pageSize.setValue(this.pageSizeS);

      if (this.scefm.dateType.value == undefined || this.scefm.dateType.value == false) {
        this.scefm.dateType.setValue(0);
      }
      if (this.OverDue == true && this.InNext == false && this.ShowDate == false) {
        this.scefm.dateType.setValue('OverDue');
      }
      if (this.Due == true && this.OverDue == true) {
        this.scefm.dateType.setValue('OverDue');
      }
      if (this.Due == true && this.OverDue == true && this.ShowDate == false && this.InNext == false) {
        this.scefm.dateType.setValue('DueOverDue');
      }
      if (this.Due == true && this.OverDue == false && this.ShowDate == false) {
        this.scefm.dateType.setValue('Due');
      }
      else if (this.OverDue == true && this.InNext == true) {
        this.scefm.dateType.setValue('OverMonth');
        this.scefm.dateTypeInput.setValue(this.scefm.dateTypeInput.value);
      }
      else if (this.OverDue == true && this.ShowDate == true) {
        this.scefm.dateType.setValue('OverDate');
        this.scefm.dateTypeInput.setValue(0);
      }
      else if (this.OverDue == false) {
        if (this.ShowDate == true) {
          this.scefm.dateType.setValue('Date');
          this.scefm.dateTypeInput.setValue(0);
        }

        else if (this.InNext == true) {
          {
            this.scefm.dateType.setValue('Month');
            this.scefm.dateTypeInput.setValue(this.scefm.dateTypeInput.value);
          }
        }
      }
      this.scefm.certificateGroups.setValue(this.selectCertificateGroup.join(','));
      this.scefm.certificateExplorers.setValue(this.selectCertificateExplorer.join(','));
      this.scefm.types.setValue(this.selectType.join(','));
      //this.scefm.components.setValue(this.selectComponent.join(','));
      this.scefm.flagStates.setValue(this.selectFlag.join(','));
      if (this.selectedLocationPort.length > 0) {
        this.scefm.portId.setValue(this.selectedLocationPort.filter(item => item.locationId).map(item => item.locationId).join(','))
      }
      
      if (localStorage.getItem('searchVessel')) {
        this.scefm.vessel.setValue(localStorage.getItem('searchVessel') as string);
        this.VesselId = localStorage.getItem('searchVessel');
      }

      if (environment.location == 'Vessel') {
        this.VesselId = environment.vesselId;
        this.scefm.vesselIds.setValue(environment.vesselId);

      }

      // if (localStorage.getItem('searchFleet')) {
      //   this.scefm.fleetId.setValue(localStorage.getItem('searchFleet'));
      //   // this.FleetId = localStorage.getItem('searchFleet');
      // }
      this.scefm.vesselIds.setValue(this.VesselId == null ? 0 : this.VesselId);
      // this.scefm.fleetId.setValue(this.FleetId == null ? 0 : this.FleetId);

      if (this.ClickPdf == "PDF") {
        this.ClickPdf = "";
        this.ngxUiLoaderService.start();
        this.sfm.pdfType.setValue('Yes');
        this.shipmasterService.CertificateSearchPDF(this.CertificateExplorerSearchForm.value)
        .pipe(finalize(() => this.ngxUiLoaderService.stop()))
          .subscribe( {next: response => {

            let filename = "VesselCertificateStatus" + moment(new Date()).format("DDMMYYhhmmss").toString();
            let a = document.createElement("a");
            document.body.appendChild(a);
            a.href = environment.url + response.data[0].filePath;
            a.download = filename;
            a.click();
            document.body.removeChild(a);
          }});
      }
      else if (this.ClickPdf == "Excel") {
        this.ClickPdf = "";
        this.sfm.excel.setValue('True');
        this.scefm.pdfType.setValue('No');
        this.ngxUiLoaderService.start();
        this.shipmasterService.CertificateExplorerSearch(this.CertificateExplorerSearchForm.value)
        .pipe(finalize(() => this.ngxUiLoaderService.stop()))
          .subscribe({next: (response) => {
            this.flag = status;
            this.SearchPagination = "No";

            if (response.data.length == 0){
              this.swal.info('No data to Export');
              }
            else
              this.exportAsXLSXDefect(JSON.parse(JSON.stringify(response.data)));
          }});

      }
      else {
        this.ngxUiLoaderService.start();
        this.scefm.pdfType.setValue('No');
        this.shipmasterService.CertificateExplorerSearch(this.CertificateExplorerSearchForm.value)
        .pipe(finalize(() => this.ngxUiLoaderService.stop()))
          .subscribe({next: (response) => {
            this.SearchPagination = 'Yes';
            this.ClickPdf = "";
            this.dataSource = response.data;
            this.certificateData = this.groupByCategory(this.dataSource);
            this.pageTotal = response.total;
          }})
      }
    }
  }

  SearchReset() {
    if (!localStorage.getItem('searchVessel')) {
      this.scefm.vesselId.setValue('');
    }
    this.scefm.certificateGroupss.setValue('');
    this.scefm.certificateExplorerss.setValue('');
    this.scefm.typess.setValue('');
    this.scefm.location.setValue('');
    this.scefm.filterType.setValue(9);
    this.scefm.dateTypeInput.setValue(0);
    this.scefm.dateType.setValue('');
    this.scefm.fromDate.setValue('');
    this.scefm.toDate.setValue('');
    this.scefm.certType.setValue('');
    this.ShowPortDropdown = false;
    this.ShowComponentDropdown = false;
    this.ShowFlagDropdown = false;
    this.scefm.portId.setValue('');
    this.scefm.flagStates.setValue('');
    this.scefm.shipComponentName.setValue('');
    this.scefm.shipComponentId.setValue('');
    this.scefm.components.setValue('');
    this.scefm.portIds.setValue('');
    this.scefm.shipComponentName.setValue('');
    this.scefm.flagStatess.setValue('');
    this.selectCertificateGroup = [];
    this.selectCertificateExplorer = [];
     this.sfm.keyword.setValue('');
    this.sfm.allData.setValue(false);
     this.sfm.type.setValue('Default');
    this.applyFilter()
    this.selectType = [];
    this.OverDue = false;
    this.ShowDate = false;
    this.Due = false;
    this.InNext = false;
    $("#DateRange").attr("checked", false);
    $("#OverDues").attr("checked", false);
    $("#DueJobs").attr("checked", false);
    this.searchForm.controls.type.setValue('Default');
    this.loadData(0);
  }

  onPageChangeSearch(event: any) {
    if (event == undefined) {

    }
    else {

      this.pageSizeS = event.rows;
      this.currentPageS = event.page;
      this.SearchSubmit();
    }
  }




  applyFilter() {
    this.searchForm.controls.type.setValue('Default');
    this.page = 1; this.pageNumber = 0;
    this.loadData(this.flag);
    // this.onPageChange(event);
  }
  // UnArchiveData() {
  //   var message = ""
  //   var title = "";
  //   message = "Un-archived successfully.";
  //   title = "you want to un-archive data."
  //   const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
  //   if (numSelected.length > 0) {

  //     Swal.fire({
  //       title: 'Are you sure?',
  //       text: title,
  //       icon: 'warning',
  //       showCancelButton: true,
  //       confirmButtonText: 'Yes',
  //       cancelButtonText: 'No'
  //     }).then((result) => {
  //       if (result.value) {
  //         this.shipmasterService.UnarchiveCertificateExplorer(numSelected).subscribe(result => {
  //           this.selection = [];
  //           this.swal.success(message);
  //           this.loadData(this.flag);
  //         })

  //       }
  //     })

  //   } else {
  //     this.swal.info('Select at least one row')
  //   }


  // }
  // DeleteData() {
  //   var message = ""
  //   var title = "";
  //   message = "Archived successfully.";
  //   title = "you want to archive data."
  //   const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
  //   if (numSelected.length > 0) {

  //     Swal.fire({
  //       title: 'Are you sure?',
  //       text: title,
  //       icon: 'warning',
  //       showCancelButton: true,
  //       confirmButtonText: 'Yes',
  //       cancelButtonText: 'No'
  //     }).then((result) => {
  //       if (result.value) {
  //         this.shipmasterService.archiveCertificateExplorer(numSelected).subscribe(result => {
  //           this.selection = [];
  //           this.swal.success(message);
  //           this.loadData(this.flag);
  //         })

  //       }
  //     })

  //   } else {
  //     this.swal.info('Select at least one row')
  //   }
  // }
  clearSearchInput() {
    this.sfm.keyword.setValue('');
    this.applyFilter()
  }
  onPageChange(event: any) {  
    if (event == undefined) {
    }
    else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loadEmployee(event as TableLazyLoadEvent);
    //  this.loadData(this.flag);
    }
  }

  RemoveDateInput() {
    if ($('#OverDues').is(':checked')) {
      this.OverDue = true;
    }
    else {
      this.OverDue = false;
    }

  }

  ShowDropdown() {
    if ($('#DueJobs').is(':checked')) {
      this.Due = true;
      //this.sdpfm.dateType.setValue('DueJobs');
    }
    else {
      this.Due = false;
    }
    this.ShowDate = false;
    this.InNext = false;
  }
  ShowDateInput() {
    if ($('#DateRange').is(':checked')) {
      this.ShowDate = true;
      //this.sdpfm.dateTypeInput.setValue(0);
    }
    else {
      this.ShowDate = false;
    }
    this.InNext = false;
    this.InNext = false;
    $("#InNext").attr("checked", false);
  }
  ShowInput() {
    if ($('#InNext').is(':checked')) {
      this.InNext = true;
    }
    else {
      this.InNext = false;
    }
    this.ShowDate = false;
    $("#DateRange").attr("checked", false);
  }

  //#region  Multiselect Dropdowns

  onCertificateGroupSelect(event: any) {
    let isSelect = event.certificateGroupId;
    if (isSelect) {

      this.selectCertificateGroup.push(event.certificateGroupId);

    }
  }
  onCertificateGroupSelectAll(event: any) {
    if (event)
      this.selectCertificateGroup = event.map((x: { certificateGroupId: any; }) => x.certificateGroupId);
  }

  onCertificateGroupDeSelect(event: any) {
    let rindex = this.selectCertificateGroup.findIndex(certificateGroupId => certificateGroupId == event.certificateGroupId);
    if (rindex != -1) {
      this.selectCertificateGroup.splice(rindex, 1)
    }
  }
  onCertificateGroupDeSelectAll(event: any) {
    this.selectCertificateGroup.length = 0;
    // this.selectedCountries.splice(0, this.selectedCountries.length);
  }


  onCertificateExplorerSelect(event: any) {
    let isSelect = event.certificateScheduleId;
    if (isSelect) {

      this.selectCertificateExplorer.push(event.certificateScheduleId);

    }
  }
  onCertificateExplorerSelectAll(event: any) {
    if (event)
      this.selectCertificateExplorer = event.map((x: { certificateScheduleId: any; }) => x.certificateScheduleId);
  }

  onCertificateExplorerDeSelect(event: any) {
    let rindex = this.selectCertificateExplorer.findIndex(certificateScheduleId => certificateScheduleId == event.certificateScheduleId);
    if (rindex != -1) {
      this.selectCertificateExplorer.splice(rindex, 1)
    }
  }
  onCertificateExplorerDeSelectAll(event: any) {
    this.selectCertificateExplorer.length = 0;
    // this.selectedCountries.splice(0, this.selectedCountries.length);
  }



  onTypeSelect(event: any) {
    let isSelect = event.typeName;
    if (isSelect) {

      this.selectType.push(event.typeName);

    }
  }
  onTypeSelectAll(event: any) {
    if (event)
      this.selectType = event.map((x: { typeName: any; }) => x.typeName);
  }
  onTypeDeSelect(event: any) {
    let rindex = this.selectType.findIndex(typeName => typeName == event.typeName);
    if (rindex != -1) {
      this.selectType.splice(rindex, 1)
    }
  }
  onTypeDeSelectAll(event: any) {
    this.selectType.length = 0;
    // this.selectedCountries.splice(0, this.selectedCountries.length);
  }
  //#endregion

  //#region Customize Column

  showDialog() {
    this.displayDialog = true;
    let tableName = 'tblVesselCertificate';
    let HeaderName = this.HeaderName;
    this.shipmasterService.CertificateExplorerModifyColumn(this.authStatusService.userId(), tableName, HeaderName)
      .subscribe(response => {
        this.modifiycolumnList = response.data;
        this.displayDialog = true;
      });
  }

  updateSave() {

    this.shipmasterService.updateCertificateExplorerModifyColumn(this.modifiycolumnList).subscribe(result => {

      this.swal.success('Data has been updated successfully.');
      this.displayDialog = false;
      this.loadCertificateExplorerModifyColumn();
      // this.loadFleetVessels();
    })
  }

  loadCertificateExplorerModifyColumn() {
    let tableName = 'tblVesselCertificate';
    let HeaderName = this.HeaderName;
    this.shipmasterService.CertificateExplorerModifyColumn(this.authStatusService.userId(), tableName, HeaderName)
      .subscribe(response => {
        this.modifiycolumnList = response.data;
      });

  }

  isColumnVisible(columnName: string): boolean {
    const column = this.modifiycolumnList?.find(column => column.columnName === columnName && column.visible == true);
    return !!column;
  }


  //#region  Flag MultiSelect Dropdown
  onFlagSelect(event: any) {
    let isSelect = event.flagStateId;
    if (isSelect) {

      this.selectFlag.push(event.flagStateId);

    }
  }

  onFlagSelectAll(event: any) {
    if (event)
      this.selectFlag = event.map((x: { flagStateId: any; }) => x.flagStateId);
  }
  onFlagDeSelect(event: any) {
    let rindex = this.selectFlag.findIndex(flagStateId => flagStateId == event.flagStateId);
    if (rindex != -1) {
      this.selectFlag.splice(rindex, 1)
    }
  }
  onFlagDeSelectAll(event: any) {
    this.selectFlag.length = 0;
  }
  //#endregion
  searchPorts($event: any) {
    this.shipmasterService.loadPortsautodata($event.query,).subscribe(
      (response) => {
        this.selected = response;
        response.map(item => ({
          locationId: item.locationId,
          locationName: item.locationName,
        }));
      }
    );
  }
  filterCountry(event) {
    let filtered: any[] = [];
    let query = event.query;
    for (let i = 0; i < this.LocationPortList.length; i++) {
      let country = this.LocationPortList[i];
      if (country.fullName.toLowerCase()
        .indexOf(query.toLowerCase()) == 0) {
        filtered.push(country);
        //this.selectedLocationPort.push(country.locationId);
      }
    }
    this.filteredCountries = filtered;
  }
  loadPortList() {
    this.shipmasterService.GetPortList(0)
      .subscribe(response => {
        this.LocationPortList = response.data.map(item => ({
          locationId: item.locationId,
          fullName: `${item.locationName} - ${item.countryName}`,
        }));

      });
  }
  searchComponents($event: any) {
    this.shipmasterService.loadComponentautodataWithoutVessel($event.query).subscribe(
      (response) => {
        this.selected = response;
      }
    );
  }
  getEngPosts(event) {
    this.scefm.shipComponentId.setValue(event.shipComponentId);
    this.CertificateExplorerSearchForm.controls.shipComponentId.setValue(event.shipComponentId);
  }

  loadFlagData() {
    this.shipmasterService.getFlagStates(0)
      .subscribe((response) => {
        if (response.status) {
          this.flags = response.data;
        } else {
          this.flags = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  onChangeCertificate(value) {
    if (value == 'Port') {
      this.ShowPortDropdown = true;
      this.ShowComponentDropdown = false;
      this.ShowFlagDropdown = false;
      this.scefm.flagStatess.setValue('');
      this.scefm.shipComponentName.setValue('');
      this.scefm.shipComponentId.setValue('');
    }
    if (value == 'Flag') {
      this.ShowFlagDropdown = true;
      this.ShowPortDropdown = false;
      this.ShowComponentDropdown = false;
      this.scefm.shipComponentName.setValue('');
      this.scefm.shipComponentId.setValue('');
      this.scefm.portIds.setValue('');
      this.scefm.portId.setValue('');
    }
    if (value == 'Equipment') {
      this.ShowComponentDropdown = true;
      this.ShowFlagDropdown = false;
      this.ShowPortDropdown = false;
      this.scefm.portIds.setValue('');
      this.scefm.portId.setValue('');
      this.scefm.flagStatess.setValue('');
    }
    if (value != 'Port' && value != 'Flag' && value != 'Equipment') {
      this.ShowComponentDropdown = false;
      this.ShowFlagDropdown = false;
      this.ShowPortDropdown = false;
      this.scefm.portIds.setValue('');
      this.scefm.portId.setValue('');
      this.scefm.flagStatess.setValue('');
      this.scefm.shipComponentName.setValue('');
      this.scefm.shipComponentId.setValue('');
    }
  }

  getLink(Id) {
    return `${btoa(Id)}`;
  }
  exportAsXLSXDefect(data: any[]): void {
    data.forEach((item) => {
      if (item.issueDate)
        item.issueDate = moment(new Date(item.issueDate)).format("DD-MMM-YYYY");
      if (item.expiryDate)
        item.expiryDate = moment(new Date(item.expiryDate)).format("DD-MMM-YYYY");
      if (item.dueStart)
        item.dueStart = moment(new Date(item.dueStart)).format("DD-MMM-YYYY");
      if (item.dueEnd)
        item.dueEnd = moment(new Date(item.dueEnd)).format("DD-MMM-YYYY");

      delete item.isAttached, delete item.isDeleted, delete item.vesselId, delete item.certificateScheduleId, delete item.vesselCertificateId, delete item.certificateGroupId, delete item.shipComponetId
    })
    this.exportExcelService.exportAsExcelFile(data, 'Certificate Details', 'Certificate Details');
    this.ngxUiLoaderService.stop();
  }
}
