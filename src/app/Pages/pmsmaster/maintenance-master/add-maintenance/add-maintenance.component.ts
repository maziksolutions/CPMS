import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RightsModel } from 'src/app/Pages/Models/page-rights';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { moduleEnum, pmsMasterNavEnum } from 'src/app/Pages/Shared/rights-enum';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { PmsgroupService } from 'src/app/services/pmsgroup.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { environment } from 'src/environments/environment';
import { NgxUiLoaderService } from 'ngx-ui-loader';
declare let Swal,$: any;
@Component({
  selector: 'app-add-maintenance',
  templateUrl: './add-maintenance.component.html',
  styleUrls: ['./add-maintenance.component.css']
})
export class AddMaintenanceComponent implements OnInit{
  MaintenanceId: any; maintenancefrm: FormGroup; checksfrm: FormGroup; classificationfrm: FormGroup; sparefrm: FormGroup; attachmentfrm: FormGroup;tablename: string;manualWindow: boolean = false;
  Inactivetoggle: boolean = false; Criticaltoggle: boolean = false; AsRequired: boolean = false; ConditionBased: boolean = false; spareAssemblies: any;flag;
  UnitBased: boolean = false; RiskAssesment: boolean = false; SafetyChecklist: boolean = false; CompanyApproval: boolean = false; TechForm: boolean = false;MOC: boolean = false; IsPhotoMandatory: boolean = false; Task: boolean = false;jobcategorylist: any; jobtypelist: any; jobgrouplist: any; designationlist: any;classificationlist: any; sparelist: any; attachmenttypelist: any;
  frequencytype: any; frequency: number = 0; alternatefrequencytype: any; alternatefrequency: number = 0; 
  windowperiodstart: any; windowperiodend: any;frequencywps = 0; frequencywpe = 0; alternatefrequencywps = 0; alternatefrequencywpe = 0; nonroutinevalue: any; nonRoutinelimit = 0;
  nonrvalue = 0; nonrfvalue = 0;
  selectionAss:any[];pkey: number = 0; selected: boolean = false;searchForm: FormGroup; PageTotal: number; componentsSearchForm: FormGroup; page: number = 1;SparePageTotal: number; 
  fileToUpload: File; fileUrl;rights:RightsModel;FileName: string = "Choose file";dataSource:any[];
  csmJobs: any; jobName: any;
  ClassificationId: any;
  dataSourceAss:any[];sparesdataSource:any[];
  dataSourceCSM:any[];componentdataSource:any[];attachmentdataSource:any[];
  fileList: File[] = [];
  pmsJobs: any;
  JobsList: any;selection:any[];
  selectionCSM:any[];
  selectionspares:any[];
  selectionattachment:any[];
  SparesData: any;
    //#region  Multiselect Drop

    safetyProcedureData: any;
    dropdownSafetyProcedureSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; tooltipField:string;  disabled:boolean};
  
    selectSafetyProc: string[] = [];
    selectedSafetyProc: string[] = [];
    procedureId: any;
    selectedOperationalProc: string[] = [];
  
    documentReferenceData: any;
    selectDocumentReference: string[] = [];
    selectedDocumentReference: string[] = [];
    dropdownDocumentReferenceSetting: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean;  tooltipField:string;  disabled:boolean};
    userData:any[];
    selectedProcedureReference: string[] = [];
    isMultiSelectDisable: boolean;
  
    //#endregion
    pageNumber: number = 0;
    myFiles: string[] = [];
    rows: number = 200;
  flagm: any;
  flagc: number;
  flags: number;
  PageTotalAttach: any;
  CSMPageTotal: any;
    constructor(private fb: FormBuilder, private userManagementService: UserManagementService, public typemasterservice: TypemasterService, private unitservice: UnitmasterService,
      private pmsgroupService: PmsgroupService, private route: ActivatedRoute, private router: Router, private exportExcelService: ExportExcelService, private swal: SwalToastService, private loader: NgxUiLoaderService,) { }


      ngOnDestroy() {
        $('#listmaintenance').removeClass('active');
      }
      ngOnInit(): void {
        const userSession = localStorage.getItem(Keys.token);
        if (userSession == null || userSession == '' || userSession == undefined)
        {
         this.swal.infoPopUp("Your session has expired. please log in again to continue")
          this.router.navigateByUrl('/login');
        }
    
        $('#listmaintenance').addClass('active');
        var mid:any= atob(this.route.snapshot.paramMap.get('id')!);
       
        this.MaintenanceId = mid;
        this.maintenancefrm = this.fb.group({
          maintenanceId: [0],
          //jobCode: ['', [Validators.required]],
          jobName: ['', [Validators.required]],
          nonRoutine: [''],
          nonRoutineValue: [''],
          jobTypeId: [''],
          jobCategoryId: ['', [Validators.required]],
          jobGroupId: ['', [Validators.required]],
          isInactive: [''],
          isCritical: [''],
          jobDescription: ['', [Validators.required]],
          procedure: [''],
          responsibilityId: ['', [Validators.required]],
          frequencyType: [''],
          frequency: [''],
          alternateFrequencyType: [''],
          alternateFrequency: [''],
          lastDoneDate: [''],
          nextScheduleDate: [''],
          estScheduleDate: [''],
          windowStart: [''],
          windowEnd: [''],
          asRequired: [''],
          isConditionBased: [''],
          isUnitBased: [''],
          safetyProcedure: [''],
          documentReference: [''],
          manualWindow:['']
        });
        this.checksfrm = this.fb.group({
          maintenanceId: [0],
          riskAssesment: [''],
          safetyChecklist: [''],
          companyApproval: [''],
          techForm: [''],
          moc: [''],
          isPhotoMandatory: [''],
          task: ['']
        })
        this.classificationfrm = this.fb.group({
          maintenanceClassificationId: [0],
          maintenanceId: [0],
          classificationId:[''],
          surveyId: [0],
          csmJobIds: ['']
        })
    
        this.sparefrm = this.fb.group({
          spareLinkId: [0],
          maintenanceId: [0],
          spareId: [0],
          quantity: ['', [Validators.required]],
          spareIds: [''],
          spareAssemblyId: ['']
        })
        this.componentsSearchForm = this.fb.group({
          pageNumber: [''],
          pageSize: [this.rows],
          status: ['0'],
          keyword: [''],
          maintenanceId: [this.MaintenanceId],
        });
        this.attachmentfrm = this.fb.group({
          attachmentLinkingId: [0],
          attachmentTypeId: ['', [Validators.required]],
          tableName: ['tblMaintenanceMaster'],
          tablePkeyId: [this.MaintenanceId],
          pageName: ['Maintenance Master'],
          description: [''],
          module: [''],
          pageURL: ['addmaintenance'],
          itemName: [this.jobName],
        })
        this.dropdownSafetyProcedureSetting = {
          singleSelection: false,
          idField: 'procedureId',
          textField: 'procedure',
          selectAllText: 'Select All',
          unSelectAllText: 'Deselect All',
          itemsShowLimit: 1,
          allowSearchFilter: true,
          tooltipField:'description',
          disabled:true
        };
        this.dropdownDocumentReferenceSetting = {
          singleSelection: false,
          idField: 'referenceId',
          textField: 'reference',
          selectAllText: 'Select All',
          unSelectAllText: 'Deselect All',
          itemsShowLimit: 1,
          allowSearchFilter: true,
          tooltipField:'description',
          disabled:true
        };

       
        this.loadReference();
        this.fillJobCategory();
        this.fillJobtype();
        this.loadProcedure();
        this.fillJobGroup();
        this.fillclassification();
        this.fillResponsibility();
        this.fillattachmenttype();
        this.getdatabymaintenance(this.MaintenanceId);
        this.loadSpares();
        this.loaddata(0);
        this.fillspares();
        this.loadsparesdata(0);
        this.loadSpareAssembly();
        this.loadattachment(0);
        this.loadmaintenanceJobLink(0);
        this.loadCSMJobs();
        this.loadRights();
        if (parseInt(mid) > 0) {  
          this.Updatedata(this.MaintenanceId);          
        }
        else {
          this.editComponent();
        }
      }
      
      get mfm() { return this.maintenancefrm.controls };
      get sfm() { return this.attachmentfrm.controls };
      get csfm() { return this.componentsSearchForm.controls };
      get cfm() { return this.classificationfrm.controls };
      get spfm(){ return this.sparefrm.controls };
      get chfm(){return this.checksfrm.controls};

      getdatabymaintenance(id) {
        this.pmsgroupService.getmaintenancebyid(id)
          .subscribe((response) => {
            if (response.status) {
              // this.maintenancefrm.patchValue(response.data);
    
              this.pkey = response.data.maintenanceId;
               this.checksfrm.patchValue(response.data);
               this.cancelEditComponent();  
              if(response.data.safetyProcedure!=null && response.data.safetyProcedure!=undefined)
                  this.selectedSafetyProc=response.data.safetyProcedure.split(',');
              else
            this.selectedSafetyProc=[];
              this.checksfrm.patchValue(response.data);
    
              // bind Safety multi secelection dropdown 
    
              var objSafety = [];
              this.selectSafetyProc = [];
              if (response.data.safetyProcedure != '' && response.data.safetyProcedure != null) {
                objSafety = response.data.safetyProcedure.split(',')
                this.selectedSafetyProc = response.data.safetyProcedure.split(',');
                objSafety.forEach((item) => {
                  this.selectSafetyProc.push(this.safetyProcedureData.filter(x => x.procedureId == item));
                })
                const merge1 = this.selectSafetyProc.flat(1);
                this.selectSafetyProc = merge1;
              }
              //#EndBind
              // bind operational multi secelection dropdown 
    
              var objDocR = [];
              this.selectDocumentReference = [];
              if (response.data.documentReference != '' && response.data.documentReference != null) {
                objDocR = response.data.documentReference.split(',')
                this.selectedOperationalProc = response.data.documentReference.split(',');
                objDocR.forEach((item) => {
                  this.selectDocumentReference.push(this.documentReferenceData.filter(x => x.referenceId == item));
                })
                const merge3 = this.selectDocumentReference.flat(1);
                this.selectDocumentReference = merge3;
              }
              //#EndBind
    
              if(response.data.manualWindow==true)
              {
                $("#windowStart").attr("readonly", false); 
                $("#windowEnd").attr("readonly", false);
              }
              this.maintenancefrm.patchValue(response.data);  
              this.cancelEditComponent();    
            }
          },
            (error) => {
    
            });
      }
      // addButton(){
      //   this.MaintenanceId=0;
      //   // this.mfm.jobCategoryId.setValue('');
      //   // this.mfm.jobGroupId.setValue('');
      //   // this.mfm.safetyProcedure.setValue('');
      //   // this.mfm.documentReference.setValue('');
      //   // this.mfm.responsibilityId.setValue('');
      //   // this.mfm.frequencyType.setValue('');
      //   // active show
      //   this.maintenancefrm.reset();
      //   this.router.navigate(['/PMSmaster/addmaintenance',this.MaintenanceId]);
      //   this.editComponent();
      // }
      fillJobCategory() {
        this.typemasterservice.getCategories(0)
          .subscribe(response => {
            if (response.status) {
              this.jobcategorylist = response.data.filter(x=>x.categoryType=='Maintenance');
            } else {
              this.jobcategorylist = [];
            }
          },
            (error) => {
              console.log(error);
            })
      }
    
      fillJobtype() {
        this.unitservice.getJobTypes(0)
          .subscribe(response => {
            if (response.status) {
              this.jobtypelist = response.data;
            } else {
              this.jobtypelist = [];
            }
          },
            (error) => {
              console.log(error);
            })
      }
      fillclassification() {
        this.unitservice.getClassificationList(0)
          .subscribe(response => {
            if (response.status) {
              this.classificationlist = response.data;
            } else {
              this.classificationlist = [];
            }
          },
            (error) => {
              console.log(error);
            })
      }
    
      fillJobGroup() {
        this.unitservice.getJobGroups(0)
          .subscribe(response => {
            if (response.status) {
              this.jobgrouplist = response.data;
            } else {
              this.jobgrouplist = [];
            }
          },
            (error) => {
              console.log(error);
            })
      }
      fillResponsibility() {
        this.userManagementService.getUserPostions(0)
          .subscribe(response => {
            if (response.status) {
              this.designationlist = response.data;
            } else {
              this.designationlist = [];
            }
          },
            (error) => {
              console.log(error);
            })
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
      calculatewindowsday(value) {        
        if(this.alternatefrequencytype== 'null')
        { 
         this.alternatefrequencywps=0;
         this.alternatefrequency=0;
        }   
        else{
         if(this.alternatefrequency>0) {   
           
           var fq = this.alternatefrequency;
           var finaldays = (fq * 3 / 100)/24;
           this.alternatefrequencywps =  Math.ceil(finaldays);        
           this.nonrfvalue = Math.ceil((fq * this.nonRoutinelimit / 100)/24);
         } 
         else
         {
           this.alternatefrequencywps=0;
         }
        }   
        if(this.frequencytype== 'null')
        {
         this.frequencywps=0;           
         this.frequency=0;
        }
        else{
         var ftype = this.frequencytype;
         var fq = this.frequency;
         if (ftype == "Weekly" && fq != 0) {
           var total = fq * 7;
           var finaldays = total * 5 / 100;       
           this.frequencywps = Math.ceil(finaldays); 
           this.nonrvalue = Math.ceil(total * this.nonRoutinelimit / 100);
         }
         if (ftype == "Monthly" && fq != 0) {       
           var total = fq * 30;
           var finaldays = total * 5 / 100;
           this.frequencywps = Math.ceil(finaldays);  
           this.nonrvalue = Math.ceil(total * this.nonRoutinelimit / 100);
         }
         if (ftype == "Yearly" && fq != 0) {
           var total = fq * 365;
           var finaldays = total * 5 / 100;
           this.frequencywps = Math.ceil(finaldays); 
           this.nonrvalue = Math.ceil(total * this.nonRoutinelimit / 100);
         }     
       }   
       
       if (this.frequencywps != 0 && this.alternatefrequencywps != 0) {
         this.windowperiodstart = (this.frequencywps>this.alternatefrequencywps)?this.alternatefrequencywps:this.frequencywps;
         this.windowperiodend = (this.frequencywps>this.alternatefrequencywps)?this.alternatefrequencywps:this.frequencywps;
         this.nonroutinevalue = (this.nonrvalue>this.nonrfvalue)?this.nonrfvalue:this.nonrvalue;
       }
       else if (this.frequencywps != 0) {
         this.windowperiodstart = this.frequencywps;
         this.windowperiodend = this.frequencywps;
         this.nonroutinevalue = this.nonrvalue;
       }
       else if (this.alternatefrequencywps != 0) {
         this.windowperiodstart = this.alternatefrequencywps;
         this.windowperiodend = this.alternatefrequencywps;
         this.nonroutinevalue = this.nonrfvalue;
       }
       else
       {
         this.windowperiodstart = 0;
         this.windowperiodend = 0;
         this.nonroutinevalue = 0;
       }
     }
    
      clearMaintenancemaster() {
        this.maintenancefrm.reset();
      }
      asRequired()
      {
       if(this.maintenancefrm.controls.asRequired.value == true)
       {
        this.windowperiodend=0;
        this.windowperiodstart=0;
         this.maintenancefrm.controls.frequency.disable();
         this.maintenancefrm.controls.frequency.reset();
         this.maintenancefrm.controls.frequencyType.disable();
         this.maintenancefrm.controls.frequencyType.reset();
         this.maintenancefrm.controls.alternateFrequencyType.disable();
         this.maintenancefrm.controls.alternateFrequencyType.reset();
         this.maintenancefrm.controls.alternateFrequency.disable();
         this.maintenancefrm.controls.alternateFrequency.reset();
    
         this.maintenancefrm.controls.manualWindow.setValue(false);
     }
       else
       {
         this.maintenancefrm.controls.frequency.enable();
         this.maintenancefrm.controls.frequencyType.enable();
         this.maintenancefrm.controls.alternateFrequencyType.enable();
         this.maintenancefrm.controls.alternateFrequency.enable();
       }
      }
      checkData() {
        const start = this.maintenancefrm.controls.windowStart.value;
        const result = Math.ceil(start)
        this.maintenancefrm.controls.windowStart.setValue(result)
      }
      checkEnd() {
        const start = this.maintenancefrm.controls.windowEnd.value;
        const result = Math.ceil(start)
        this.maintenancefrm.controls.windowEnd.setValue(result)
      }
      onSubmit(form: any) {
        
        if (this.MaintenanceId > 0)
          this.maintenancefrm.controls.maintenanceId.setValue(this.MaintenanceId);
          if(this.maintenancefrm.controls.asRequired.value == true){ 
            
          }
          else{
              if ((this.frequencytype == undefined) && (this.alternatefrequencytype == undefined)) {
                this.swal.error("Please select frequency type or counter field.")
                return;
        }
      }
        let formValues = form.value;
        formValues.safetyProcedure = this.selectedSafetyProc.join(',');
        formValues.documentReference = this.selectedDocumentReference.join(',');
        formValues.procedureReference = this.selectedProcedureReference.join(',');
    
        this.loader.start();
        const fmdata = new FormData();   
        fmdata.append('data', JSON.stringify(formValues));
        this.pmsgroupService.addmaintenance(fmdata)
          .subscribe(res => {
            this.jobName = this.mfm.jobName.value;
            if (res.message == "data added") {
              this.MaintenanceId = res.data;
              this.router.navigate(['PMSmaster/addmaintenance/' + res.data])
              //this.clearMaintenancemaster();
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
                  //  this.loader.stop();
                  }
            }
          });
          this.loader.stop();
      }
    
      Submitcheck(form: any) {
       
        if (this.MaintenanceId == 0) {
          this.swal.error('Firstly please add (select) the maintenance ');
          return;
        }
        let formValues = form.value;
        formValues.maintenanceId = this.MaintenanceId;
         this.loader.start();
        const fmdata = new FormData();
        fmdata.append('data', JSON.stringify(formValues));
        this.pmsgroupService.addchecks(fmdata)
          .subscribe(res => {
            if (res.message == "data added") {
              this.swal.success('Added successfully.');
               this.loader.stop();
            }
            else if (res.message == "updated") {
              this.swal.success('Data has been updated successfully.');
               this.loader.stop();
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



       //#region Maintenance Classification Society

  SubmitClassificationLink(form: any) {
    // this.loader.start();
    const numSelected = this.dataSourceCSM.filter((val) => this.selectionAss?.includes(val));
    if (this.MaintenanceId == 0) {
      this.swal.error('Firstly please add (select) the maintenance ');
      return;
    }

    this.loader.start();
    const fmdata = new FormData();
    this.classificationfrm.controls.maintenanceId.setValue(this.MaintenanceId);
    this.classificationfrm.controls.csmJobIds.setValue(numSelected.map(x => x.surveyId).join(','));
    fmdata.append('data', JSON.stringify(this.classificationfrm.value));
    this.pmsgroupService.addclassification(fmdata)
      .subscribe(res => {
        if (res.message == "data added") {
          this.swal.success('Added successfully.');
           this.loader.stop();
          this.loaddata(0);
          this.clear();
          this.closeModal();
        }
        else if (res.message == "updated") {
          this.swal.success('Data has been updated successfully.');
            this.loader.stop();
           this.clear(); this.loaddata(0); this.closeModal();
        }
        else if (res.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data'); 
          //  this.loader.stop();
          this.loaddata(0);
        }
        else if (res.message == "not found") {
          this.swal.info('Data exist not exist'); 
          // this.loader.stop();
          this.loaddata(0);
        }
        else {
            // this.loader.stop();
        }
      });
      this.loader.stop();
  }



  SubmitClassification(form: any) {
    if (this.MaintenanceId == 0) {
      this.swal.error('Firstly please add (select) the maintenance ');
      return;
    }
    let formValues = form.value;
    formValues.maintenanceId = this.MaintenanceId;
    this.loader.start();
    const fmdata = new FormData();
    fmdata.append('data', JSON.stringify(formValues));
    this.pmsgroupService.addclassification(fmdata)
      .subscribe(res => {
        if (res.message == "data added") {
          this.swal.success('Added successfully.');
          this.loader.stop();
          this.loaddata(0);
          this.clear();
        }
        else if (res.message == "updated") {
          this.swal.success('Data has been updated successfully.'); 
           this.loader.stop();
          this.clear(); this.loaddata(0);
        }
        else if (res.message == "duplicate") {
          this.swal.info('Data already exist. Please enter new data'); this.loaddata(0);
        }
        else if (res.message == "not found") {
          this.swal.info('Data exist not exist'); this.loaddata(0);
        }
        else {

        }
      });
       this.loader.stop();
  }

  clear() {
    this.classificationfrm.reset(); this.classificationfrm.controls.maintenanceClassificationId.setValue(0);
    this.classificationfrm.controls.surveyId.setValue(0);
  }

  loaddata(status: number) { 
    this.selectionAss=[];
    this.pmsgroupService.getmclassification(status, this.MaintenanceId)
      .subscribe(response => {
        this.jobName = this.mfm.jobName.value;
        this.flagc = status;
        this.dataSource = response.data;
        this.CSMPageTotal = response.total;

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
          this.pmsgroupService.archivemaintenanceClassification(numSelected).subscribe(result => {
            this.selection=[];
            this.swal.success(message);
            this.loaddata(this.flagc);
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
          this.pmsgroupService.UnArchivemaintenanceClassification(numSelected).subscribe(result => {
            this.selection=[];
            this.swal.success(message);
            this.loaddata(this.flagc);
          })

        }
      })

    } else {
      this.swal.info('Select at least one row')
    }


  }

  Updatedata(id) {
    this.pmsgroupService.GetMaintenanceClassById(id)
      .subscribe((response) => {
        if (response.status) {         
          this.pmsJobs = this.csmJobs.filter(x => x.surveyId == response.data.surveyId);
          this.classificationfrm.patchValue(response.data);
          this.pkey = response.data.classificationId;         
this.cancelEditComponent();
        }

        this.clearClassification()
      },

        (error) => {

        });
  }

  clearClassification() {
    this.classificationfrm.reset();
    this.classificationfrm.controls.maintenanceClassificationId.setValue(0);
    this.classificationfrm.controls.maintenanceId.setValue(0);
    this.classificationfrm.controls.surveyId.setValue(0);
    this.classificationfrm.controls.csmJobIds.setValue('');

  }


  close() {
    this.classificationfrm.reset();
    this.classificationfrm.controls.maintenanceClassificationId.setValue(0);
    this.classificationfrm.controls.maintenanceId.setValue(0);
    this.classificationfrm.controls.surveyId.setValue(0);
    this.classificationfrm.controls.csmJobIds.setValue('');
    (document.getElementById('collapse1') as HTMLElement).classList.add("collapse");
    (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
  }
  //#endregion
//#region Spares linking
fillspares() {
  this.pmsgroupService.GetSpareList(0)
    .subscribe(response => {
      if (response.status) {
        this.sparelist = response.data;
      } else {
        this.sparelist = [];
      }
    },
      (error) => {
        console.log(error);
      })
}
submitspares() {
  
  const numSelected = this.dataSourceAss.filter((val) => this.selectionAss?.includes(val));
  if (numSelected.length <= 0 && this.sparefrm.controls.spareLinkId.value <= 0) {
    this.swal.error('There is no spare selected');
    return;
  }
  if(this.spfm.quantity.value<=0){
    this.swal.info('Value could not be in nagetive .please check..');
    return;
  }
  this.loader.start();
  const formData = new FormData();
  if (this.MaintenanceId > 0) {
    this.sparefrm.controls.maintenanceId.setValue(this.MaintenanceId);
    this.sparefrm.controls.spareIds.setValue(numSelected.map(x => x.spareId).join(','));
    formData.append('data', JSON.stringify(this.sparefrm.value));

    this.pmsgroupService.addmaintenancespares(formData)
      .subscribe(res => {
        this.jobName = this.mfm.jobName.value;
        if (res.message == "data added") {
          this.swal.success('Added successfully.');
          this.loader.stop();
          this.loadsparesdata(0);
          this.clearsparesfrm();
          this.closeModalAss();
        }
        else if (res.message == "updated") {
          this.swal.success('Data has been updated successfully.'); this.loadsparesdata(0);
          this.loader.stop();
          this.clearsparesfrm();
          this.closeModalAss();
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
       //   this.loader.stop();
        }
        }
      });
      this.loader.stop();
  }
}

clearsparesfrm() {
  this.SparesData = [];
  this.sparefrm.reset();
  this.sparefrm.controls.spareLinkId.setValue(0);
  this.sparefrm.controls.spareId.setValue(0);
}
loadsparesdata(status: number) {
  this.selectionspares=[];
  this.pmsgroupService.getmaintenancesparesLinkByDTO(status, this.MaintenanceId)
    .subscribe(response => {
      this.flags = status;
      this.sparesdataSource = response.data;
      this.SparePageTotal = response.total;
      (document.getElementById('collapse2') as HTMLElement).classList.remove("show");

    });
}
Deletespares() {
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
  const numSelected = this.sparesdataSource.filter((val) => this.selectionspares?.includes(val));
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
        this.pmsgroupService.archivemaintenancespares(numSelected).subscribe(result => {
          this.selectionspares=[];
          this.swal.success(message);
          this.loadsparesdata(this.flags);
        })
      }
    })
  } else {
    this.swal.info('Select at least one row');
  }
}
UnArchivesparesData(){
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
  const numSelected = this.sparesdataSource.filter((val) => this.selectionspares?.includes(val));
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
        this.pmsgroupService.UnArchivemaintenancespares(numSelected).subscribe(result => {
          this.selectionspares=[];
          this.swal.success(message);
          this.loadsparesdata(this.flags);
        })

      }
    })

  } else {
    this.swal.info('Select at least one row')
  }


}
closeModal() {
  this.classificationfrm.reset();
     this.cfm.maintenanceClassificationId.setValue(0);
     this.cfm.maintenanceId.setValue(0);
     this.cfm.classificationId.setValue('');
     this.cfm.surveyId.setValue(0);
     this.selectionAss=[];
  this.dataSourceCSM=[];
  this.clear();
  
  // this.csmJobIds=[];   
  $("#addModal").modal('hide');
}



Updatedspares(id) {
  (document.getElementById('collapse2') as HTMLElement).classList.remove("collapse");
  (document.getElementById('collapse2') as HTMLElement).classList.add("show");
  this.pmsgroupService.getMsparesbyid(id)
    .subscribe((response) => {
      if (response.status) {
        this.sparefrm.patchValue(response.data);
        this.pkey = response.data.spareLinkId;

      }
    },
      (error) => {

      });
}



loadRights(){
  this.userManagementService.checkAccessRight(moduleEnum.PMS,pmsMasterNavEnum.listmaintenance).subscribe((response)=>{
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






loadattachment(status: number) {
  this.selectionattachment=[];
  this.pmsgroupService.getattachmentLinging(status, 'Maintenance Master', this.MaintenanceId)
    .subscribe(response => {
      this.flag = status;
      this.attachmentdataSource = response.data;
      this.PageTotalAttach=response.total;
      (document.getElementById('collapse3') as HTMLElement).classList.remove("show");
      this.loadUser();
    });
    
}

loadUser(){
  this.userManagementService.getLineManagers(0)
  .subscribe(response => {
    this.userData = response.data;
  });
}
getUserName(userId){
var UserName =  this.userData.filter(x=>x.userId==userId);
return UserName[0]?.firstName+' '+UserName[0]?.lastName;
}

submitattachmentfrm(form: any) {
  
  if (this.MaintenanceId == 0) {
    this.swal.error('Firstly please add (select) the maintenance ');
    return;
  }
  this.sfm.itemName.setValue(this.jobName);
  let formValues = form.value;
  formValues.maintenanceId = this.MaintenanceId;

  this.loader.start();
  const fmdata = new FormData();
  fmdata.append('data', JSON.stringify(formValues));
  // if (this.fileToUpload != null) {
  //   this.myFiles.forEach((f) => fmdata.append('attachment', f));
  // }
  this.pmsgroupService.addattachmentLinking(fmdata)
    .subscribe(res => {
      if (res.message == "data added") {
        this.swal.success('Added successfully.'); 
        this.loader.stop();
        this.clearattachmentfrm();
        this.loadattachment(0);
        this.myFiles.length === 0;
      }
      else if (res.message == "updated") {
        this.swal.success('Data has been updated successfully.');
        this.loader.stop();
        this.clearattachmentfrm();
        this.loadattachment(0);
        this.myFiles.length === 0;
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
clearattachmentfrm() {
  this.myFiles = []; 
  this.attachmentfrm.controls.attachmentTypeId.setValue('');
  this.attachmentfrm.controls.description.setValue('');
  (document.getElementById('collapse3') as HTMLElement).classList.remove("show");
}
Updatesttachment(id) {
  (document.getElementById('collapse3') as HTMLElement).classList.remove("collapse");
  (document.getElementById('collapse3') as HTMLElement).classList.add("show");
  this.pmsgroupService.GetattachmentLinkingById(id)
    .subscribe((response) => {
      if (response.status) {
        this.attachmentfrm.patchValue(response.data);
        // this.fileUrl = response.data.filePath;
        this.pkey = response.data.attachmentLinkingId;
      }
    },
      (error) => {

      });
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


//  numSelected.map(x => x.attachmentLinkingId).join(',');

       // this.attachmentfrm.controls.attachmentLinkingId.setValue(numSelected.map(x => x.attachmentLinkingId).join(','));
        // formData.append('data', JSON.stringify(this.attachmentfrm.value));

        var attachmentLinkings = numSelected.map(x => x.attachmentLinkingId).join(',');
        this.pmsgroupService.archiveattachmentLinking(attachmentLinkings).subscribe(result => {
          this.selectionattachment=[];
          this.swal.success(message);
          this.loadattachment(this.flag);
        })
      }
    })
  } else {
    this.swal.info('Select at least one row');
  }
}
UnArchiveattachmentData(){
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
        var attachmentLinkings = numSelected.map(x => x.attachmentLinkingId).join(',');
        this.pmsgroupService.UnArchiveattachmentLinking(attachmentLinkings).subscribe(result => {
          this.selectionattachment=[];
          this.swal.success(message);
          this.loadattachment(this.flag);
        })

      }
    })

  } else {
    this.swal.info('Select at least one row')
  }


}
// FileSelect(event) {
//   if (event.target.files.length > 0) {
//     const file = event.target.files[0];
//     this.fileToUpload = file;
//     this.FileName = file.name;
//     for (var i = 0; i <= event.target.files.length - 1; i++) {
//       this.myFiles.push(event.target.files[i]);
//       var selectedFile = event.target.files[i];
//       if (this.listOfFiles.indexOf(selectedFile.name) === -1) {
//         this.fileList.push(selectedFile);
//         this.listOfFiles.push(selectedFile);
//       }
//     }
//   } else {
//     this.FileName = "Choose file";
//   }
// }
// removeSelectedFile(index) {
//   // Delete the item from fileNames list
//   this.listOfFiles.splice(index, 1);
//   // delete file from FileList
//   this.fileList.splice(index, 1);
// }
//Load 
loadmaintenanceJobLink(status) {
  this.csfm.pageNumber.setValue(this.pageNumber);
  this.csfm.pageSize.setValue(this.rows)
  this.pmsgroupService.getmcomponentlinkss(this.componentsSearchForm.value)
    .subscribe((response) => {
      this.flagm = status;
      this.componentdataSource = response.data;
      this.PageTotal = response.total;

    },
      (error) => {
        console.log(error);
      })
}
applyFilter() {
  this.page = 1; this.pageNumber = 0;
  this.loadmaintenanceJobLink(0);
}
clearSearchInput() {
  this.csfm.keyword.setValue('');
  this.applyFilter()
}
//#endregion
filterCSMJobs(id) {  
  this.dataSourceCSM = this.csmJobs.filter(x => x.classificationId == id);
}

loadCSMJobs() {    
  this.pmsgroupService.getClassificationSurveys(0)
    .subscribe(response => {
      this.csmJobs = response.data;
    });
}
loadSpares() {
  this.pmsgroupService.GetJobSpareList(this.MaintenanceId)
    .subscribe((response) => {
      if (response.status) {
        this.SparesData = response.data;
      } else {
        this.SparesData = [];
      }
    },
      (error) => {
        console.log(error);
      })
}

filterSpareData(spareAssembly) {
  this.dataSourceAss = this.SparesData.filter(x => x.spareAssemblyId == spareAssembly);
  
}

closeModalAss() {
  this.clear();
  // this.spareParts=[];  
  this.dataSourceAss =[];  
  $("#addModalAss").modal('hide');
}

loadSpareAssembly() {
  this.unitservice.getspareAssemblys(0)
    .subscribe((response) => {
      if (response.status) {
        this.spareAssemblies = response.data;
      } else {
        this.spareAssemblies = [];
      }
    },
      (error) => {
        console.log(error);
      })
}
closeForm() {
  this.sparefrm.reset();
  this.sparefrm.controls.spareLinkId.setValue(0);
  this.spfm.quantity.setValue('');
  this.spfm.spareAssemblyId.setValue('');
  (document.getElementById('collapse2') as HTMLElement).classList.add("collapse");
  (document.getElementById('collapse2') as HTMLElement).classList.remove("show");
}
editComponent() {
  this.isMultiSelectDisable=false;

  $("#tab1 :input").attr("disabled", false);
  $("#tab3 :input").attr("disabled", false);

  $("#btnSubmit").attr("disabled", false);
  $("#btnEdit").attr("disabled", false);

  $("#btnSubmit2").attr("disabled", false);
  $("#btnEdit2").attr("disabled", false);

  $("#btnSubmit").show();
  $("#btnEdit").hide();

  $("#btnSubmit2").show();
  $("#btnEdit2").hide();

  if(this.maintenancefrm.controls.asRequired.value == true)
 {
  this.windowperiodend=0;
  this.windowperiodstart=0;
   this.maintenancefrm.controls.frequency.disable();
   this.maintenancefrm.controls.frequency.reset();
   this.maintenancefrm.controls.frequencyType.disable();
   this.maintenancefrm.controls.frequencyType.reset();
   this.maintenancefrm.controls.alternateFrequencyType.disable();
   this.maintenancefrm.controls.alternateFrequencyType.reset();
   this.maintenancefrm.controls.alternateFrequency.disable();
   this.maintenancefrm.controls.alternateFrequency.reset();
 }
}
cancelEditComponent() {    
  this.isMultiSelectDisable=true;

  $("#tab1 :input").attr("disabled", true);
  $("#tab3 :input").attr("disabled", true); 

  $("#btnSubmit").attr("disabled", false);
  $("#btnEdit").attr("disabled", false);
  
  $("#btnSubmit2").attr("disabled", false);
  $("#btnEdit2").attr("disabled", false);
  
  $("#btnSubmit").hide();
  $("#btnEdit").show(); 

  $("#btnEdit2").show();
  $("#btnSubmit2").hide();   
  
}
 //#region  Document Reference

 loadReference() {
  this.unitservice.getMaintenanceReferences(0)
    .subscribe(response => {
      if (response.status) {
        this.documentReferenceData = response.data.filter(x => x.referenceType == 'Schedule');
        (document.getElementById('abc') as HTMLElement).focus();
      } else {
        this.documentReferenceData = [];
        (document.getElementById('abc') as HTMLElement).focus();
      }
    },
      (error) => {
        console.log(error);
      })
}

onDocumentReferenceSelect(event: any) {
  let isSelect = event.referenceId;
  if (isSelect) {
    this.selectedDocumentReference.push(event.referenceId);

  }
}
onDocumentReferenceSelectAll(event: any) {
  if (event)
    this.selectedDocumentReference = event.map((x: { referenceId: any; }) => x.referenceId);
}
onDocumentReferenceDeSelect(event: any) {
  let rindex = this.selectedDocumentReference.findIndex(referenceId => referenceId == event.referenceId);
  if (rindex != -1) {
    this.selectedDocumentReference.splice(rindex, 1)
  }
}
onDocumentReferenceDeSelectAll(event: any) {
  this.selectedDocumentReference.length = 0;
  // this.selectedCountries.splice(0, this.selectedCountries.length);
}
//#endregion

  //#region SafetyProcedure MultiSelect Drop

  loadProcedure() {
    this.safetyProcedureData = [];

    this.unitservice.getMaintenanceProcedures(0)
      .subscribe(response => {
        if (response.status) {
          this.safetyProcedureData = response.data.filter(x => x.procedureType == 'Safety');
        } else {
          this.safetyProcedureData = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }


  // select single 
  onSafetyProcedureSelect(event: any) {
    let isSelect = event.procedureId;
    if (isSelect) {
      this.selectedSafetyProc.push(event.procedureId);
    }
  }
  onProcedureSafetySelectAll(event: any) {
    if (event)
      this.selectedSafetyProc = event.map((x: { procedureId: any; }) => x.procedureId);
  }
  onProcedureSafetyDeSelect(event: any) {
    let rindex = this.selectedSafetyProc.findIndex(procedureId => procedureId == event.procedureId);
    if (rindex != -1) {
      this.selectedSafetyProc.splice(rindex, 1)
    }
  }
  onProcedureSafetyDeSelectAll(event: any) {
    this.selectedSafetyProc.length = 0;
    // this.selectedCountries.splice(0, this.selectedCountries.length);
  }
  //#endregion
  showAttachment(filePath) { 
    if (filePath.indexOf(".") !== -1) {
      window.open(environment.url+filePath);
    }
    else {
      this.swal.info('No attachment found');
    }
    $('.tooltip').remove();
  }

   //manual Window Period
 setManualWindow(event)
 {
   if(event.currentTarget.checked==true)
   {  
     $("#windowStart").attr("readonly", false); 
     $("#windowEnd").attr("readonly", false); 
   }
   else{
     $("#windowStart").attr("readonly", true); 
     $("#windowEnd").attr("readonly", true); 
   }
 }


 onPageChange(event: any) {
  if (event == undefined) {

  }
  else {
  this.rows =  event.rows;
  this.pageNumber =  event.page;
  this.loadsparesdata(this.flags);
  }
}
onPageChangeCSM(event: any) {
  if (event == undefined) {

  }
  else {
  this.rows =  event.rows;
  this.pageNumber =  event.page;
  this.loaddata(this.flagc);
  }
}
onPageChangeAttachment(event: any) {
  if (event == undefined) {

  }
  else {
  this.rows =  event.rows;
  this.pageNumber =  event.page;
  this.loadattachment(this.flag);
  }
}
onPageChangeJob(event: any) {
  if (event == undefined) {

  }
  else {
  this.rows =  event.rows;
  this.pageNumber =  event.page;
  this.loadmaintenanceJobLink(this.flagm);
  }
}
getLink(Id) {
  return `${btoa(Id)}`;
}
}
