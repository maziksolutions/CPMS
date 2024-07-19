import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RightsModel } from '../../Models/page-rights';
import { ActivatedRoute, Router } from '@angular/router';
import { DialogService } from 'primeng/dynamicdialog';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { administrationNavEnum, moduleEnum } from '../../Shared/rights-enum';
import { ImportDataComponent } from '../../common/import-data/import-data.component';
declare let Swal, $: any;
@Component({
  selector: 'app-code-list',
  templateUrl: './code-list.component.html',
  styleUrls: ['./code-list.component.css'],
  providers: [DialogService]
})
export class CodeListComponent implements OnInit{
  private selectedFunctions: any[] = [];page: number = 1;
  countryname: string="";  location: string="";  locationname: string="";  state: string="";coordinates: string="";
  functions: any;searchForm: FormGroup; PageTotal: number;
  codeListfrm: FormGroup; flag; pkey: number = 0;
  countries: any;status: number = 0;rights:RightsModel;
  dataSource: any[];selectedIndex: number;
  selection: any[]; 
  pageNumber: number = 0;
  rows: number = 20;
  constructor(private fb: FormBuilder, private exportExcelService: ExportExcelService, private route: ActivatedRoute,public dialog: DialogService,
    private router: Router,
    private swal: SwalToastService,private unitmasterService: UnitmasterService,
    private userManagementService: UserManagementService) { }

    ngOnInit(): void {
      this.selectedIndex=0;
      this.searchForm = this.fb.group({
        pageNumber:[''],
        pageSize:[this.rows],
        status: ['0'],
        keyword: [''],
        country: [''],
        location: [''],
        locationname: [''],
        state: [''],
        excel: [''],
        Coordinates: [''],
      });
      this.codeListfrm = this.fb.group({
        locationId: [0],
        countryId: ['', [Validators.required]],
        location: ['', [Validators.required]],
        locationName: ['', [Validators.required]],
        function: [''],
        state: ['',  [Validators.required]],
  
        coordinates: ['', [Validators.required]]
      });
      this.loadRights();
      this.loaddata(0);
      this.loadCountries();
      this.loadFunctions();
    }
    get fm() { return this.codeListfrm.controls };
    get sfm() { return this.searchForm.controls };

    loadRights(){
      this.userManagementService.checkAccessRight(moduleEnum.ADMINISTRATION,administrationNavEnum.codeList).subscribe((response)=>{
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
    filteredData() {
      this.page = 1;this.pageNumber =0;    
      this.loaddata(this.flag);
    }
    clearSearchInput(){
      this.sfm.keyword.setValue('');
      this.filteredData()
   }
   filterdataoncolumnbased()
   {
 this.sfm.pageNumber.setValue(this.pageNumber);
     this.sfm.pageSize.setValue(this.rows);
     this.sfm.country.setValue(this.countryname)
     this.sfm.location.setValue(this.location);
     this.sfm.locationname.setValue(this.locationname);
     this.sfm.state.setValue(this.state)
     this.sfm.Coordinates.setValue(this.coordinates);
     this.unitmasterService.getCodeList(this.searchForm.value)
     .subscribe(response => {      
       this.dataSource = response.data;
       this.PageTotal = response.total;        
     });
   }
 
   loadCountries() {
     this.unitmasterService.GetCountry(this.status)
       .subscribe((response) => {
         if (response.status) {
           this.countries = response.data;
         } else {
           this.countries = [];
         }
       },
         (error) => {
           console.log(error);
         })
   }
   loaddata(status: number) {
     this.sfm.pageNumber.setValue(this.pageNumber );
     this.sfm.pageSize.setValue(this.rows );
     this.sfm.excel.setValue('False')
     // if(this.searchForm.controls.keyword.value.length>=2)
     // {
     this.unitmasterService.getCodeLists(this.searchForm.value)
       .subscribe(response => {   
         this.flag = status;   
         this.dataSource = response.data;
         this.PageTotal = response.total;        
          
 
       });
     // }
   }
   loadFunctions() {
     this.unitmasterService.GetFunctionClassifier(0)
       .subscribe((response) => {
         if (response.status) {
           this.functions = response.data;
         } else {
           this.functions = [];
         }
       }, (error) => {
         console.log(error);
       })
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
          this.unitmasterService.deleteCodeList(numSelected).subscribe(result => {
            this.selection=[];
            this.swal.success(message);
            this.loaddata(this.flag);
          })
        }
      })
    } else {
      this.swal.info('Select at least one row')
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
          this.unitmasterService.UnDeleteCodeList(numSelected).subscribe(result => {
            this.selection=[];
            this.swal.success(message);
            this.loaddata(this.flag);
          })

        }
      })

    } else {
      this.swal.info('Select at least one row')
    }


  }
  onSubmit(form: any) {
    this.fm.function.setValue(this.selectedFunctions.join(','));
    
    this.unitmasterService.addCodeList(form.value)
      .subscribe(data => {
        if (data.message == "data added") {
          this.swal.success('Added successfully.');
          this.clear();
          this.loaddata(0);
        }

        else if (data.message == "updated") {
          this.swal.success('Data has been updated successfully.');
          this.clear();
          this.loaddata(0);
        }
        else if (data.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data');
          this.loaddata(0);
        }
        else if (data.message == "not found") {
          this.swal.info('Data exist not exist');
          this.loaddata(0);
          
        }
        else {

        }
      });
  }

  resetform() {
    this.codeListfrm.reset();
    this.fm.locationId.setValue(0);
    this.codeListfrm.controls.countryId.setValue('');
    this.selectedFunctions = [];
  }

  Updatedata(id) {
    this.selectedIndex=id;
    (document.getElementById('collapse1') as HTMLElement).classList.remove("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.add("show");
    this.unitmasterService.getCodeListbyid(id)
      .subscribe((response) => {
        if (response.status) {
          $("html, body").animate({ scrollTop: 0  }, "fast");
          if(response.data.function !=null)
            this.selectedFunctions = response.data.function.split(',')
          
             else
             this.selectedFunctions=[""];
          this.codeListfrm.patchValue(response.data);
          this.pkey = response.data.locationId;
        }
      },
        (error) => {

        });
  }

  openModal() {
    const dialogRef = this.dialog.open(ImportDataComponent, {
      width: '500px',
      data: {modalTitle: "Import CodeList Data", tablename: "tblCodeList", columname: "countryId",columname1: "location"}
    });
    dialogRef.onClose.subscribe(result => {
      if (result === 'success') {

      }
    });
  }

  clear() {
    this.selectedFunctions = [];
    this.codeListfrm.reset();
    this.codeListfrm.controls.locationId.setValue(0);
    this.codeListfrm.controls.countryId.setValue('');
    //this.codeListfrm.controls.function.setValue('');
    (document.getElementById('abc') as HTMLElement).focus();
  }

  close() {
    this.codeListfrm.reset();
    this.selectedFunctions = [];
    this.codeListfrm.controls.locationId.setValue(0);
    this.codeListfrm.controls.countryId.setValue('');
    //this.codeListfrm.controls.function.setValue('');
    (document.getElementById('collapse1') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
  }

  generateExcel() {
    this.sfm.pageNumber.setValue(this.pageNumber );
    this.sfm.pageSize.setValue(this.rows );
    this.sfm.excel.setValue('True');
    this.unitmasterService.getCodeLists(this.searchForm.value)
    .subscribe((response) => {
      if (response.data.length == 0)
      this.swal.info('No data to Export');
    else
    this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));

    });
  }

  exportAsXLSX(data: any[]): void {
    data = data.map(item => ({

      Country: item.countryName ,  Location: item.location,LocationName: item.locationName,
      StateCounty: item.state,Coordinates: item.coordinates
    }));
    // data.forEach((item) => {
    //   item.countryMaster = item.countryMaster.countryName;
    //   delete item.locationId,delete item.countryId,
    //     delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
    // })
    this.exportExcelService.exportAsExcelFile(data, 'Location Master', 'Location Master');
  }
  exportLoadSheet() {
    var data;
    const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
    if (numSelected.length > 0) {
      data = numSelected;
      data.forEach((item) => {
        delete item.locationId,item.countryId,
          delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
      })
    }
    else
   
      data = [{ countryId: '', location: '', locationName: '', function: '', state: '' ,coordinates:''}];
    this.exportExcelService.LoadSheet(data, 'CodeListLoadSheet', 'CodeList Load Sheet',3);
  }


  updateCheckbox(event:any) {
    let isChecked = event.target.checked;
    
    if (isChecked) {
      this.selectedFunctions.push(event.target.value);
    } else {
      let rindex = this.selectedFunctions.findIndex(rank => rank == event.target.value);
      if (rindex != -1) {
        this.selectedFunctions.splice(rindex, 1)
      }
    }
    //remove empty elements from array Like ="", null, ,,,,
    const arrFiltered = this.selectedFunctions.filter(el => { return el != null && el != '';});
    this.selectedFunctions = Array.from(new Set(arrFiltered)); //remove duplicate array
  }

  getChecked(functionCode: any) {
    let index = this.selectedFunctions.findIndex(x => x == functionCode);
    if (index != -1) {
      return true;
    }
  }
  onPageChange(event: any) {
    if (event == undefined) {

    }
    else {
    this.rows =  event.rows;
    this.pageNumber =  event.page;
    this.loaddata(this.flag);
    }
}
}
