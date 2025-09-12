import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RightsModel } from '../../Models/page-rights';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { Router } from '@angular/router';
import { UserManagementService } from 'src/app/services/user-management.service';
import { configurationEnum, moduleEnum } from '../../Shared/rights-enum';
import { Keys } from '../../Shared/localKeys';
import { DialogService } from 'primeng/dynamicdialog';
import { ImportDataComponent } from '../../common/import-data/import-data.component';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { PaginatorState } from 'primeng/paginator';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
declare let Swal, $: any;

@Component({
  selector: 'app-defect-chart-configuration',
  templateUrl: './defect-chart-configuration.component.html',
  styleUrls: ['./defect-chart-configuration.component.css'],
  providers: [DialogService]
})
export class DefectChartConfigurationComponent implements OnInit {
  @ViewChild('searchInput') searchInput: ElementRef;
  defectChartForm: FormGroup; flag; pkey: number = 0;
  dataSource: any[]; rights: RightsModel; searchForm: FormGroup;
  deletetooltip: any; pageNumber: number = 0;
  rows: number = 200; page: number = 1;
  selection: any[]; PageTotal: any;
  selectedIndex: number;
  first: number = 0;

  isMultiSelectDisable: boolean;

  categoryData: any;
  selectCategory: string[] = [];
  selectedCategory: string[] = [];
  dropdownCategorySetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };

  subCategoryData: any;
  selectsubCategory: string[] = [];
  selectedsubCategory: string[] = [];
  dropdownSubCategorySetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };

  reasonData: any;
  selectReason: string[] = [];
  selectedReason: string[] = [];
  dropdownReasonSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };


  classificationData: any;
  selectClassification: string[] = [];
  selectedClassification: string[] = [];
  dropdownClassificationSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };

  constructor(private fb: FormBuilder,
    private exportExcelService: ExportExcelService,
    private unitmasterService: UnitmasterService, public dialog: DialogService, private swal: SwalToastService
    , private router: Router, private userManagementService: UserManagementService, private loader: NgxUiLoaderService,
    private typemasterService: TypemasterService, private shipMasterService: ShipmasterService) { }

  ngOnInit(): void {

    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    };

    this.selectedIndex = 0;

    this.defectChartForm = this.fb.group({
      defectConfigurationId: [0],
      category: ['',[Validators.required]],
      subCategory: ['',[Validators.required]],
      reason: ['',[Validators.required]],
      classification: ['',[Validators.required]],

    });

    this.searchForm = this.fb.group({
      pageNumber: [''],
      pageSize: [this.rows],
      status: ['0'],
      keyword: [''],
      excel: ['']
    });


    this.dropdownCategorySetting = {
      singleSelection: false,
      idField: 'categoryId',
      textField: 'categoryName',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
      allowSearchFilter: true
    };

    this.dropdownSubCategorySetting = {
      singleSelection: false,
      idField: 'defectTypeId',
      textField: 'defectType',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
      allowSearchFilter: true
    };

    this.dropdownReasonSetting = {
      singleSelection: false,
      idField: 'reasonId',
      textField: 'reasonName',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
      allowSearchFilter: true
    };

    this.dropdownClassificationSetting = {
      singleSelection: false,
      idField: 'defectClassificationId',
      textField: 'defectClassification',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
      allowSearchFilter: true
    };


    this.loadRights();
    this.loadData(0);
    this.loadCategory();
    this.loadSubCategory();
    this.loadReason();
    this.loadDefectClassification();
  }

  get fm() { return this.defectChartForm.controls };
  get sfm() { return this.searchForm.controls };

  loadRights() {
    this.userManagementService.checkAccessRight(moduleEnum.PMS, configurationEnum.defectChartConfiguration).subscribe((response) => {
      if (response.status) {
        console.log(response.data)
        this.rights = response.data;
      } else {
        this.rights = new RightsModel();
        this.rights.addRight = this.rights.ammendRight = this.rights.deleteRight = this.rights.importRight = this.rights.viewRight = false;
      }
      if (!this.rights.viewRight) {
        alert('you dont have view right')
        this.router.navigate(['welcome']);
      }
    }, (error) => {
      console.log(error);
    })
  }


  //#region Category Ends here

  loadCategory() {
    this.typemasterService.getCategories(0)
      .subscribe(response => {
        if (response.status) {
          this.categoryData = response.data.filter(x => x.categoryType == 'Defect');
          console.log("Category", this.categoryData)
        } else {
          this.categoryData = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  onCategorySelect(event: any) {
    let isSelect = event.categoryId;
    if (isSelect) {
      this.selectedCategory.push(event.categoryId);
    }
  }
  onCategorySelectAll(event: any) {
    if (event)
      this.selectedCategory = event.map((x: { categoryId: any; }) => x.categoryId);
  }
  onCategoryDeSelect(event: any) {
    let rindex = this.selectedCategory.findIndex(categoryId => categoryId == event.categoryId);
    if (rindex != -1) {
      this.selectedCategory.splice(rindex, 1)
    }
  }
  onCategoryDeSelectAll(event: any) {
    this.selectedCategory.length = 0;
  }

  //#region Category Ends here



  //#region Sub Category Starts here
  loadSubCategory() {
    this.unitmasterService.getDefectTypes(0)
      .subscribe(response => {
        if (response.status) {
          this.subCategoryData = response.data;
          console.log("subCategoryData", this.subCategoryData)
        } else {
          this.subCategoryData = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  onSubCategorySelect(event: any) {
    let isSelect = event.defectTypeId;
    if (isSelect) {
      this.selectedsubCategory.push(event.defectTypeId);
    }
  }
  onSubCategorySelectAll(event: any) {
    if (event)
      this.selectedsubCategory = event.map((x: { defectTypeId: any; }) => x.defectTypeId);
  }
  onSubCategoryDeSelect(event: any) {
    let rindex = this.selectedsubCategory.findIndex(defectTypeId => defectTypeId == event.defectTypeId);
    if (rindex != -1) {
      this.selectedsubCategory.splice(rindex, 1)
    }
  }
  onSubCategoryDeSelectAll(event: any) {
    this.selectedsubCategory.length = 0;
  }

  //#region Sub Category Ends here


  //#region Reason Starts here

  loadReason() {
    this.typemasterService.getReasonMasters(0)
      .subscribe(response => {
        if (response.status) {
          this.reasonData = response.data.filter(x => x.reasonType == 'Defect');
          console.log("reasonData", this.reasonData)
        } else {
          this.reasonData = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  onReasonSelect(event: any) {
    let isSelect = event.reasonId;
    if (isSelect) {
      this.selectedReason.push(event.reasonId);
    }
  }
  onReasonSelectAll(event: any) {
    if (event)
      this.selectedReason = event.map((x: { reasonId: any; }) => x.reasonId);
  }
  onReasonDeSelect(event: any) {
    let rindex = this.selectedReason.findIndex(reasonId => reasonId == event.reasonId);
    if (rindex != -1) {
      this.selectedReason.splice(rindex, 1)
    }
  }
  onReasonDeSelectAll(event: any) {
    this.selectedReason.length = 0;
  }

  //#region Reason Ends here



  //#region Classification Starts here

  loadDefectClassification() {
    this.unitmasterService.getDefectSeverities(0)
      .subscribe(response => {
        if (response.status) {
          this.classificationData = response.data;
          console.log("defectClassificationId", this.classificationData)
        } else {
          this.classificationData = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  onClassificationSelect(event: any) {
    let isSelect = event.defectClassificationId;
    if (isSelect) {
      this.selectedClassification.push(event.defectClassificationId);
    }
  }
  onClassificationSelectAll(event: any) {
    if (event)
      this.selectedClassification = event.map((x: { defectClassificationId: any; }) => x.defectClassificationId);
  }
  onClassificationDeSelect(event: any) {
    let rindex = this.selectedClassification.findIndex(defectClassificationId => defectClassificationId == event.defectClassificationId);
    if (rindex != -1) {
      this.selectedClassification.splice(rindex, 1)
    }
  }
  onClassificationDeSelectAll(event: any) {
    this.selectedClassification.length = 0;
  }

  //#region Classification Ends here


  loadData(status: number) {
    this.selection = [];
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('False');
    this.unitmasterService.filterDefectChartConfiguration(this.searchForm.value)
      .subscribe(response => {
        this.flag = status;
        this.dataSource = response.data;
        console.log("data", this.dataSource)
        this.PageTotal = response.total;
        this.clear();
        if (response.total == 0) {
          this.first = -1;
        }
        (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
      });
  }

  onSubmit(form: any) {
    debugger
    if ((!this.selectCategory || this.selectCategory.length === 0) || (!this.selectsubCategory || this.selectsubCategory.length === 0) || (!this.selectReason || this.selectReason.length === 0) || (!this.selectClassification || this.selectClassification.length === 0) ) {
    alert("All fields are required please select fields");
    return;
  }

    let formValues = form.value;
    formValues.category = this.selectedCategory.join(',');
    formValues.subCategory = this.selectedsubCategory.join(',');
    formValues.reason = this.selectedReason.join(',');
    formValues.classification = this.selectedClassification.join(',');

    this.loader.start();

    try {

      this.unitmasterService.addDefectChartConfiguration(formValues)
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
            this.loader.stop();
            this.loadData(0);
          }
        });
    }
    catch (ex) {
      this.swal.error('An unexpected error occurred.');
    }

    finally {
      
      this.loader.stop()
    }
  }

  Updatedata(id) {
    this.selectedIndex = id;
    var category: any;
    var subCategory: any;
    var reason: any;
    var classification: any;
    (document.getElementById('collapse1') as HTMLElement).classList.remove("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.add("show");
    this.unitmasterService.getDefectChartConfigurationById(id)
      .subscribe((response) => {
        if (response.status) {

          var objDocR = [];
          this.selectCategory = [];
          if (response.data.category != '' && response.data.category != null) {
            objDocR = response.data.category.split(',')
            this.selectedCategory = response.data.category.split(',');
            objDocR.forEach((item) => {
              this.selectCategory.push(this.categoryData.filter(x => x.categoryId == item));
            })
            const merge3 = this.selectCategory.flat(1);
            this.selectCategory = merge3;

            console.log("data", this.selectCategory)
          }

          var objDocR1 = [];
          this.selectsubCategory = [];
          if (response.data.subCategory != '' && response.data.subCategory != null) {
            objDocR1 = response.data.subCategory.split(',')
            this.selectedsubCategory = response.data.subCategory.split(',');
            objDocR1.forEach((item) => {
              this.selectsubCategory.push(this.subCategoryData.filter(x => x.defectTypeId == item));
            })
            const merge3 = this.selectsubCategory.flat(1);
            this.selectsubCategory = merge3;
          }

          var objDocR2 = [];
          this.selectReason = [];
          if (response.data.reason != '' && response.data.reason != null) {
            objDocR2 = response.data.reason.split(',')
            this.selectedReason = response.data.reason.split(',');
            objDocR2.forEach((item) => {
              this.selectReason.push(this.reasonData.filter(x => x.reasonId == item));
            })
            const merge3 = this.selectReason.flat(1);
            this.selectReason = merge3;
          }

          var objDocR3 = [];
          this.selectClassification = [];
          if (response.data.classification != '' && response.data.classification != null) {
            objDocR3 = response.data.classification.split(',')
            this.selectedClassification = response.data.classification.split(',');
            objDocR3.forEach((item) => {
              this.selectClassification.push(this.classificationData.filter(x => x.defectClassificationId == item));
            })
            const merge3 = this.selectClassification.flat(1);
            this.selectClassification = merge3;
          }

          this.defectChartForm.patchValue(response.data);
          this.pkey = response.data.defectConfigurationId;
        }
      },
        (error) => {

        });
  }

  DeleteData() {
    var message = ""
    var title = "";
    message = "Archived successfully.";
    title = "you want to archive data."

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
          this.unitmasterService.archiveDefectChartConfiguration(numSelected).subscribe(result => {
            this.selection = [];
            this.swal.success(message);
            this.loadData(this.flag);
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

    message = "Un-archived successfully.";
    title = "you want to un-archive data."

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
          this.unitmasterService.UnArchiveDefectChartConfiguration(numSelected).subscribe(result => {
            this.selection = [];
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
    //  this.page = 1; 
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(this.flag);
  }

  clearSearchInput() {
    this.sfm.keyword.setValue('');
    this.applyFilter()
  }

  clear() {
    this.defectChartForm.reset();
    this.defectChartForm.get('defectConfigurationId')?.setValue(0);
    this.selectCategory = [];
    this.selectsubCategory = [];
    this.selectReason = [];
    this.selectClassification = [];

    (document.getElementById('abc') as HTMLElement)?.focus();
  }

  generateExcel() {
    this.sfm.pageNumber.setValue(this.pageNumber);
    this.sfm.pageSize.setValue(this.rows);
    this.sfm.excel.setValue('False');
    this.unitmasterService.filterDefectChartConfiguration(this.searchForm.value)
    .subscribe((response) => {
      if (response.data.length == 0)
      this.swal.info('No data to Export');
    else
    this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

    });
  }

  exportAsXLSX(data: any[]): void {
    data = data.map(item => ({
      Category: item.categoryNames, SubCategory: item.subCategoryNames, Reason:item.reasonNames,
      Classification:item.classificationNames
    }))
  
    data.forEach((item) => {
  
      delete item.defectConfigurationId,
        delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
    })
    this.exportExcelService.exportAsExcelFile(data, 'Defect Chart Configuration', 'Defect Chart Configuration');
  }

  exportLoadSheet() {
    var data;
    const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
    if (numSelected.length > 0) {
      data = numSelected;
      data.forEach((item) => {
        delete item.defectConfigurationId,
          delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
      })
    }
    else
      data = [{ componentCondition: '' }];
    this.exportExcelService.LoadSheet(data, 'ComponentConditionLoadSheet', 'Component Condition Load Sheet', 1);
  }

  close() {
    this.defectChartForm.reset();
    this.defectChartForm.controls.defectConfigurationId.setValue(0);
    (document.getElementById('collapse1') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
  }
  // Open Modal Pop-up to Importdata
  openModal() {
    const dialogRef = this.dialog.open(ImportDataComponent, {
      width: '500px',
      data: { modalTitle: "Import Component condition Master Data", tablename: "tblComponentCondition", columname: "ComponentCondition" },
    });
    dialogRef.onClose.subscribe(result => {
      if (result === 'success') {
        this.loadData(this.flag);
      }
    });
  }

  onPageChange(event: any) {
    if (event == undefined) {

    }
    else {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.loadData(this.flag);
    }
  }

  //#region Pagination 22.07.2025

  onChangePage(event: PaginatorState) {
    this.first = event.first ?? 0;
  }


  loadDataComponentToStatus(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.loadData(value);
  }


}
