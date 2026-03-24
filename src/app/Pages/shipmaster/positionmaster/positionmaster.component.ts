import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RightsModel } from '../../Models/page-rights';
import { Router } from '@angular/router';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { environment } from 'src/environments/environment';
import { Keys } from '../../Shared/localKeys';
import { moduleEnum, shipMasterEnum } from '../../Shared/rights-enum';
import { DialogService } from 'primeng/dynamicdialog';
import { ImportDataComponent } from '../../common/import-data/import-data.component';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { PaginatorState } from 'primeng/paginator';

declare let Swal,$: any;
@Component({
  selector: 'app-positionmaster',
  templateUrl: './positionmaster.component.html',
  styleUrls: ['./positionmaster.component.css'],
  providers: [DialogService]
})
export class PositionmasterComponent implements OnInit{
  searchForm: FormGroup;positionfrm: FormGroup; flag; pkey: number = 0; modalTitle: string; tablename: string;
  dataSource:any[];page: number = 1;  PageTotal: number;
  selection:any[]; targetLoc: string;VesselId: any;selectedIndex: any;
  parentSource: any;rights: RightsModel;
  vessels: any;
  pageNumber: number = 0;
  rows: number = 200;

  first: number = 0;

  constructor(private fb: FormBuilder,private router: Router,public dialog: DialogService,
    private positionService: ShipmasterService, private vesselManagementService: VesselManagementService, private exportExcelService: ExportExcelService, private swal: SwalToastService, private userManagementService: UserManagementService, private loader: NgxUiLoaderService,) { }


    ngOnInit(): void {
    
      const userSession = localStorage.getItem(Keys.token);
      if (userSession == null || userSession == '' || userSession == undefined)
      {
       this.swal.infoPopUp("Your session has expired. please log in again to continue")
        this.router.navigateByUrl('/login');
      };
      this.targetLoc=environment.location; 
         this.positionfrm = this.fb.group({
           positionId: [0],
           position: ['', [Validators.required]],
           type: ['', [Validators.required]],
           vesselId: ['0']
         });
         this.searchForm = this.fb.group({
           pageNumber: [''],
           pageSize: [this.rows],
           status: ['0'],
           keyword: [''],
           excel: [''],
           vesselId: ['0']
         });
         if(this.targetLoc=='Vessel')
         {
         this.VesselId=environment.vesselId; 
         this.searchForm.controls.vesselId.setValue(environment.vesselId);
         } 
         this.loadRights();
     
        // this.loadVessels();
         this.VesselId = localStorage.getItem('searchVessel');
         if (this.VesselId != null) {
           this.searchForm.controls.vesselId.setValue(this.VesselId);
         }
         this.loaddata(0);
       }
       ngAfterViewInit() {
         if (this.targetLoc == 'Vessel') {
           this.VesselId = environment.vesselId;
           this.searchForm.controls.vesselId.setValue(environment.vesselId);
           this.searchForm.controls.vesselId.disable();
         }
         else
         {
           if(localStorage.getItem('searchVessel')){
         this.searchForm.controls.vesselId.patchValue(JSON.parse(localStorage.getItem('searchVessel') as string));
           this.VesselId = localStorage.getItem('searchVessel');
           this.loaddata(0);
         }
           else{
             this.VesselId =null;
           }
         }
       }
       get sfm() { return this.searchForm.controls };
       get fm() { return this.positionfrm.controls };
       loadRights() {
        this.userManagementService.checkAccessRight(moduleEnum.PMS, shipMasterEnum.position).subscribe((response) => {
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
      filteredData() {
        this.VesselId = this.sfm.vesselId.value;
        // localStorage.setItem('searchVessel', this.VesselId)
      //  this.page = 1; 
        this.pageNumber = 0;
        this.first = 0;
        this.loaddata(this.flag);
      }
      // loadVessels() {
      //   this.vesselManagementService.getVessels(0)
      //     .subscribe((response) => {
      //       if (response.status) {
      //         this.vessels = response.data;
      //       } else {
      //         this.vessels = [];
      //       }
      //     },
      //       (error) => {
      //         console.log(error);
      //       })
      // }

loaddata(status: number) {
  this.loader.start(); // 🔹 start loader

  this.selection = [];

  this.sfm.pageNumber.setValue(this.pageNumber);
  this.sfm.pageSize.setValue(this.rows);
  this.sfm.excel.setValue('False');

  this.positionService.getPositionss(this.searchForm.getRawValue())
    .subscribe({
      next: (response) => {
        this.flag = status;
        this.dataSource = response.data;
        this.PageTotal = response.total;
        this.parentSource = response.data;
        this.clear();

        if (response.total == 0) {
          this.first = -1;
        }

        (document.getElementById('collapse1') as HTMLElement)
          .classList.remove("show");

        this.loader.stop(); // 🔹 stop loader
      },
      error: (err) => {
        console.error(err);
        this.loader.stop(); // 🔹 stop loader on error
      }
    });
}


      onSubmit(form: any) {
       
        if (this.sfm.vesselId.value == null || this.sfm.vesselId.value == 0) {
          this.swal.error('Please select the Ship then click on save button');
          // this.close();
          return;
        }
        if (this.fm.vesselId.value > 0) {
          this.fm.vesselId.setValue(this.sfm.vesselId.value);
        }
        if (this.VesselId > 0) {
          this.fm.vesselId.setValue(this.VesselId);
        }
         this.loader.start();
        this.positionService.addPosition(form.value)
          .subscribe(data => {
            if (data.message == "data added") {
              this.swal.success('Added successfully.');
               this.loader.stop();
              this.clear();
              this.loaddata(0);
            }
            else if (data.message == "updated") {
              this.swal.success('Data has been updated successfully.');
               this.loader.stop();
              this.clear();
              this.loaddata(0);
            }
            else if (data.message == "duplicate") {
              this.swal.info('Data already exist. Please enter new data');
               this.loader.stop();
              this.loaddata(0);
            }
            else if (data.message == "not found") {
              this.swal.info('Data exist not exist');
               this.loader.stop();
              this.loaddata(0);
            }
            else {
                  (error) => {
        //  this.loader.stop();
        }
            }
          });
           this.loader.stop();
      }
      resetform() {
        this.positionfrm.reset();
        this.fm.positionId.setValue(0);
      }
      openModal() {
        const dialogRef = this.dialog.open(ImportDataComponent, {
          width: '500px',
          header: 'Import Position Master Data',
          data: { modalTitle: "Import Position Master Data", tablename: "tblPosition", columname: "Type", columname1: "Position" },
        });
        dialogRef.onClose.subscribe(result => {
          if (result === 'success') {
            this.loaddata(this.flag);
          }
        });
      }

      Updatedata(id) {
        this.selectedIndex = id;
        (document.getElementById('collapse1') as HTMLElement).classList.remove("collapse");
        (document.getElementById('collapse1') as HTMLElement).classList.add("show");
        this.positionService.getPositionById(id)
          .subscribe((response) => {
            if (response.status) {
              $("html, body").animate({ scrollTop: 0  }, "fast");
              this.positionfrm.patchValue(response.data);
              this.pkey = response.data.positionId;
            }
          },
            (error) => {
    
            });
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
              this.positionService.archivePosition(numSelected).subscribe(result => {
                this.selection=[];
                this.loaddata(this.flag);
                this.swal.success(message);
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
              this.positionService.UnArchivePosition(numSelected).subscribe(result => {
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
      clearSearchInput() {
        this.sfm.keyword.setValue('');
        this.filteredData();
      }

      clear() {

        this.positionfrm.reset();
        this.positionfrm.controls.positionId.setValue(0);
        this.positionfrm.controls.type.setValue('');
        (document.getElementById('abc') as HTMLElement).focus();
      }
      close() {
        this.positionfrm.reset();
        this.positionfrm.controls.positionId.setValue(0);
        this.positionfrm.controls.type.setValue('');
        (document.getElementById('collapse1') as HTMLElement).classList.add("collapse");
        (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
      }


      generateExcel() {
        this.sfm.pageNumber.setValue(this.pageNumber);
        this.sfm.pageSize.setValue(this.rows);
        this.sfm.excel.setValue('True');
        this.positionService.getPositionss(this.searchForm.getRawValue())
          .subscribe((response) => {
            if (response.data.length == 0)
              this.swal.info('No data to Export');
            else
              this.exportAsXLSX(JSON.parse(JSON.stringify(response.data)));
    
          });
      }
      exportAsXLSX(data: any[]): void {
        data.forEach((item) => {
          delete item.positionId, delete item.shipRecordId, delete item.department, delete item.postion, delete item.officeRecordId,
            delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
        })
        this.exportExcelService.exportAsExcelFile(data, 'Position', 'Position Master');
      }
    
      exportLoadSheet() {
        var data;
        const numSelected = this.dataSource.filter((val) => this.selection?.includes(val));
        if (numSelected.length > 0) {
          data = numSelected;
          data.forEach((item) => {
            delete item.positionId,
              delete item.recDate, delete item.isDeleted, delete item.modifiedBy, delete item.modifiedDate, delete item.createdBy
          })
        }
        else
          data = [{ position: '', type: '' }];
        this.exportExcelService.LoadSheet(data, 'PositionLoadSheet', 'Ship Position Load Sheet', 2);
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


    //#region Pagination 23.07.2025

  onChangePage(event: PaginatorState) {
    this.first = event.first ?? 0;
  }  

  loadDataCategoryToStatus(value: number) {
    this.pageNumber = 0;
    this.first = 0;
    this.loaddata(value); 
  }
}
