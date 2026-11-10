import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { files, RightsModel } from 'src/app/Pages/Models/page-rights';
import { administrationNavEnum, moduleEnum } from 'src/app/Pages/Shared/rights-enum';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UnitmasterService } from 'src/app/services/unitmaster.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VesselManagementService } from 'src/app/services/vessel-management.service';
import { TypemasterService } from 'src/app/services/typemaster.service';
declare let $: any;
@Component({
  selector: 'app-add-vessel',
  templateUrl: './add-vessel.component.html',
  styleUrls: ['./add-vessel.component.css']
})
export class AddVesselComponent implements OnInit{
  addVesselForm: FormGroup; flag; pkey: number = 0;
  updateVesselForm:FormGroup;
  shipfrm:FormGroup;vessels: any;
  avoidPrevious: string;vesselsName: any;
  submitted = false;
  VesselId: any;
  status: number = 0;
  shipTypes: any;
  classifications: any;
  engineTypes: any;
  engineModels: any;
  ecdis: any;
  countries: any;
  seaports: any;
  companies: any;
  owners: any;
  disponentOwners: any;
  managers: any;
  principals: any;
  builders: any;selected: any[];
  rights: RightsModel;private selectedAccessModules: any[] = []; fleetList: any[] = [];
  VesselImageFile: File; imageName: string = '';uploadImg: string = "Choose Image";
  selectedAccess: string[] = ['PMS', 'Crewlink', 'Purchase', 'Administration', ' QHSE','STEP','Account','RestHours','Technical'];
  purchaseAccess: string[] = ['Create Requisition Temporary Spare Allow' ,'Create Requisition Temporary Store Allow'];
  constructor(private fb: FormBuilder,private typemasterService: TypemasterService, 
    private exportExcelService: ExportExcelService, private swal: SwalToastService, private vesselManagementService: VesselManagementService,
    private unitMasterService: UnitmasterService, private route: ActivatedRoute, private router: Router, private administrationService: UserManagementService,
    private userManagementService: UserManagementService,) { 
    const today = new Date();
    this.avoidPrevious = today.toISOString().split('T')[0];}
    ngOnDestroy() {
      $('#vesselRegister').removeClass('active');
    }
    ngOnInit(): void {
      $('#vesselRegister').addClass('active');
      this.VesselId = atob(this.route.snapshot.paramMap.get('id')!);
      this.addVesselForm = this.fb.group({
        vesselId: [0],
        vesselName: ['', [Validators.required]],
        previousName: [''],
        shipId: ['', [Validators.required]],
        fleetId: ['', [Validators.required]],
        callSign: [''],
        mmsi: [''],
        imo: ['', [Validators.required]],
        official: [''],
        classificationId: ['', [Validators.required]],
        classNotation: [''],
        vesselCode: ['', [Validators.required]],
        iceClass: [''],
        flagId: ['', [Validators.required]],
        portOfRegistry: [''],
        ownerId: ['', [Validators.required]],
        disponentOwnerId: [0],
        principalId: ['', [Validators.required]],
        hullNo: ['', [Validators.required]],
        keelLaid: [''],
        launched: [''],
        delivery: [''],
        takeoverDate: [''],
        gtHour: [''],
        portOfTakeover: [0],
        portOfHandover: [0],
        handoverDate: [''],
        builderId: [0],
        operatingArea: [''],
        classNo: [''],
        commercialManager1: [0],
        commercialManager2: [0],
        crewmanager1: [0],
        crewmanager2: [0],
        techManager1: [0],
        techManager2: [0],
        net: [''],
        gross: ['', [Validators.required]],
        suez: [''],
        panama: [''],
        pi: [0],
        hm: [0],
        deductible1: [''],
        deductible2: [''],
        loa: ['', [Validators.required]],
        lbp: [''],
        breadth: ['', [Validators.required]],
        depth: [''],
        height: [''],
        serviceSpeed: [''],
        isHighVoltageEquipment: [''],
        engineTypeId: [''],
        engineModelId: [''],
        mcr: [''],
        kw: [''],
        auxEngine1: [''],
        auxModel1: [''],
        auxMake1: [''],
        auxKw1: [''],
        auxEngine2: [''],
        auxModel2: [''],
        auxMake2: [''],
        auxKw2: [''],
        auxEngine3: [''],
        auxModel3: [''],
        auxMake3: [''],
        auxKw3: [''],
        auxBoiler: [''],
        auxModel4: [''],
        auxMake4: [''],
        kghr: [''],
        equipmentName: [''],
        equpModel5: [''],
        equpMake5: [''],
        propulsion: [''],
        lifeBoat: [''],
        capacity: [''],
        seqCapacity: [''],
        remarks: [''],
        lifeRaft1: [''],
        lifeRaft2: [''],
        lifeRaft3: [''],
        cargoEquipment: [''],
        communicationEquipment: [''],
        vesselParticulars: [''],
        anniversaryDate: [''],
        ecdiS1: [''],
        ecdiS2: [''],
        ecdiS2Model: [''],
        ecdiS2Mode2: [''],
        ecdiS2Maker1: [''],
        ecdiS2Maker2: [''],
        summer: [''],
        summerFreeboard: [''],
        summerDraft: [''],
        summerDeadWeight: ['', [Validators.required]],
        summerDisplacement: [''],
        winter: [''],
        winterFreeboard: [''],
        winterDraft: [''],
        winterDeadWeight: [''],
        winterDisplacement: [''],
        tropical: [''],
        tropicalFreeboard: [''],
        tropicalDraft: [''],
        tropicalDeadWeight: [''],
        tropicalDisplacement: [''],
        lightship: [''],
        lightshipFreeboard: [''],
        lightshipDraft: [''],
        lightshipDeadWeight: [''],
        lightshipDisplacement: [''],
        ballast: [''],
        ballastFreeboard: [''],
        ballastDraft: [''],
        ballastDeadweight: [''],
        ballastDisplacement: [''],
        freshWater: [''],
        freshWaterFreeboard: [''],
        freshWaterDraft: [''],
        freshWaterDeadweight: [''],
        freshWaterDisplacement: [''],
        tropicalFreshWater: [''],
        tropicalFreshWaterFreeboard: [''],
        tropicalFreshWaterDraft: [''],
        tropicalFreshWaterDeadWeight: [''],
        tropicalFreshWaterDisplacement: [''],
        winterAtlantic: [''],
        winterAtlanticFreeboard: [''],
        winterAtlanticDraft: [''],
        winterAtlanticDeadWeight: [''],
        winterAtlanticDisplacement: [''],
        accommodationBerth: [0],
        hospitalBerth: [0],
        treatmentDays: [0],
        treatmentRemark: [''],
        satBPhone: [''],
        satBFax: [''],
        fleet77Phone: [''],
        fleet77Fax: [''],
        fbbPhone: [''],
        fbbFax: [''],
        satcTelex: [''],
        email: ['', Validators.email],
        notificationEmail: [''],
        accountInchargeEmail: [''],
        vsatPhone: [''],
        vsatFax: [''],
        mobileNo: [''],
        mobileNo1: [''],
        mobileNo2: [''],
        isp: [''],
        vesselImage: [''],
        isActive: [false],
        transitWageApplicable: [false],
        allowTempItems:[false],
        bow: [''],
        stern: [''],
        cpp: [''],
        cargoTanks: [''],
        cargoHolds: [''],
        cargoCoating: [''],
        cargoPump: [''],
        cargoCranesMaker: [''],
        cargoPumpType: [''],
        cranesModel: [''],
        pumpCapacity: [''],
        cranesCapacity: [''],
        cranesNumber: [''],
        ballastPump: [0],
        grabMaker: [''],
        ballastPumpType: [''],
        grabCapacity: [''],
        ballastEductor: [''],
        grabsNumber: [0],
        ecdisId1: [''],
        ecdisId2: [''],
        ecdisId3: [''],
        ecdisType1: [''],
        ecdisType2: [''],
        ecdisType3: [''],
        qualifiedIndividual: [''],
        mainEngineCount: [0],
        suezCabinBerth: [0],
        isOperational: [''],
        isPMSCompleted: [''],
        isCertificateLocked: [''],
         syncthingCode: [''],
        syncthingAPIKey: [''],
        isParallelRun:[''],
        qhseActivated:[''],
        isParallelEmail:[''],
        tsiPhone:[''],
        tsiEmail: ['', Validators.email],
        fireFightingDeck:[''],
        firefightingEngineRoom:[''],
        deckCrane:[''],
        elevator:[''],
        bowThruster:[''],
        inertGasSystem:[''],
        forOilTankers:[''],
        lngBunkerSystem:[''],
        umsSystem:[''],
        cowSystem:[''],
        helicopter:[''],
        hatchCover:[''],
        ampSystem:[''],
        scrubberSystem:[''],
        steeringGearSystem:[''],
        
      });
      this.updateVesselForm = this.fb.group({
        vesselId: [''],
        isActive: [false],
        transitWageApplicable: [false],
        allowTempItems:[false],
        isOperational: [''],
        isPMSCompleted: [''],
        isCertificateLocked: [''],
        qhseActivated:[''],
        isParallelRun:[''],
        isPOEnabled:[''],
        isParallelEmail:[''],
        moduleAccess: [''],
      });
      this.shipfrm=this.fb.group({
        vesselId: [''],
        isName: [true],
        isFlag: [false],
        isManager: [false],
        isowner: [false],
        newVesselName: ['', Validators.required],
        newFlagId: [{ value: null, disabled: true }, Validators.required],
        newManagerId: [{ value: null, disabled: true }, Validators.required],
        newOwnerId: [{ value: null, disabled: true }, Validators.required],
        takeOverDate:[''],
        previousTakeOverDate:[''],
        takeOverPort: [''],
        isActivityReversed: [''],
        remarks: [''],
        newVesselCode:[''],
        vesselCode:[''],
      })
      this.loadRights();   
      this.loadCompany(); 
      this.loadShipTypes();
      this.loadClassifications();
      // this.loadEngineTypes();
      // this.loadEngineModels();
      this.loadECDISs();
      this.loadCountry();
      this.loadVessels();
      this.loadSeaport(); 
      this. getFleetList()


 this.updateVesselForm.get('isParallelRun')?.valueChanges.subscribe(run => {
    const emailControl = this.updateVesselForm.get('isParallelEmail');

    if (run) {
      emailControl?.setValidators([Validators.required,  Validators.pattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)]);
    } else {
      emailControl?.clearValidators();
      emailControl?.setValue(''); // reset if unchecked
    }

    emailControl?.updateValueAndValidity();
  });


    }
    ngAfterViewInit()
    {
      if (parseInt(this.VesselId) > 0) {
        this.Updatedata(this.VesselId);     
      }
    }
    get fm() { return this.addVesselForm.controls };
    get uvf() { return this.updateVesselForm.controls };

    loadRights() {
      this.userManagementService.checkAccessRight(moduleEnum.ADMINISTRATION,administrationNavEnum.vesselRegister).subscribe((response) => {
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
    onSubmit(form: any) {
      this.submitted = true;
      if (this.addVesselForm.valid == false) {
        this.swal.error('Please enter data in required fields.')
  
        return;
      }
  
      if(this.fm.breadth.value<=0 && this.fm.breadth.value==null){
  
        this.swal.info('Value could not be in nagetive .please check..');
        return;
      }
  
      if( this.fm.depth.value<=0 && this.fm.depth.value==null){
        this.swal.info('Value could not be in nagetive .please check..');
        return;
      }
      if( this.fm.height.value<=0  && this.fm.height.value==null){
        this.swal.info('Value could not be in nagetive .please check..');
        return;
      }
  
      this.fm.pi.setValue(1);
      this.fm.hm.setValue(1);
      
     
      const formData = new FormData();
      formData.append('data', JSON.stringify(this.addVesselForm.value));

      if (this.VesselImageFile != null) {
        formData.append('imagefile', this.VesselImageFile, this.VesselImageFile.name);
      }     
      this.vesselManagementService.addVessel(formData)
        .subscribe(data => {
          if (data.message == "data added") {
            this.swal.success('Added successfully.');
            this.clear();
            this.router.navigateByUrl('/administration/vesselRegister/'+btoa(this.VesselId));       
          }
  
          else if (data.message == "updated") {
            this.swal.success('Data has been updated successfully.');
            this.router.navigateByUrl('/administration/vesselRegister/'+btoa(this.VesselId));
            this.clear();         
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

    onImageFileSelect(event) {
      if (event.target.files.length > 0) {
        const file = event.target.files[0];
        this.VesselImageFile = file;
        this.imageName = file.name;
        this.fm.vesselImage.setValue(file.name);
        this.uploadImg=file.name;      
      } 
      else
      {
        this.uploadImg = "Choose Image";
      }
    }


    // close() {
    //   this.addVesselForm.reset();
    //   this.addVesselForm.controls.vesselId.setValue(0);
    //   this.addVesselForm.controls.shipId.setValue(0);
    //   this.addVesselForm.controls.classificationId.setValue(0);
    //   this.addVesselForm.controls.engineTypeId.setValue(0);
    //   this.addVesselForm.controls.engineModelId.setValue(0);
    //   this.addVesselForm.controls.eCDIS1.setValue(0);
    //   this.router.navigateByUrl('/administration/vesselRegister');
    // }
  
    clear() {
      this.addVesselForm.reset();
      this.addVesselForm.controls.vesselId.setValue(0);
      this.addVesselForm.controls.shipId.setValue(0);
      this.addVesselForm.controls.fleetId.setValue(0);
      this.addVesselForm.controls.classificationId.setValue(0);
      this.addVesselForm.controls.engineTypeId.setValue(0);
      this.addVesselForm.controls.engineModelId.setValue(0);
      this.addVesselForm.controls.ecdiS1.setValue(0);
    }
  
    loadShipTypes() {
      this.vesselManagementService.getShipTypes(this.status)
        .subscribe((response) => {
          if (response.status) {
            this.shipTypes = response.data;
            (document.getElementById('abc') as HTMLElement).focus();
          } else {
            this.shipTypes = [];
            (document.getElementById('abc') as HTMLElement).focus();
          }
        },
          (error) => {
            console.log(error);
          })
    }

    loadCountry() {
      this.unitMasterService.GetCountry(this.status)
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
  
    loadCompany() {
      this.administrationService.getAllCompanies(this.status)
        .subscribe((response) => {
          if (response.status) {         
            this.owners = response.data.filter(x => x.companyType.companyTypeName == 'OWNER');        
            this.disponentOwners = response.data.filter(x => x.companyType.companyTypeName == 'DISPONENT OWNER');
            this.managers = response.data.filter(x => x.companyType.companyTypeName == 'MANAGER');
            this.principals = response.data.filter(x => x.companyType.companyTypeName == 'PRINCIPAL');
            this.builders = response.data.filter(x => x.companyType.companyTypeName == 'BUILDER');
          } else {
            this.owners = [];        
            this.disponentOwners =[];
            this.managers = [];
            this.principals =[];
            this.builders = [];
          }
        },
          (error) => {
            console.log(error);
          })
    }
    loadSeaport() {
      this.unitMasterService.getPorts()
        .subscribe((response) => {
          if (response.status) {
            this.seaports = response.data;
          } else {
            this.seaports = [];
          }
        },
          (error) => {
            console.log(error);
          })
    }
    loadClassifications() {
      this.unitMasterService.getClassificationList(this.status)
        .subscribe((response) => {
          if (response.status) {
            this.classifications = response.data;
          } else {
            this.classifications = [];
          }
        },
          (error) => {
            console.log(error);
          })
    }

 loadEngineTypes() {
    this.vesselManagementService.getEngineTypes(this.status)
      .subscribe((response) => {
        if (response.status) {
          this.engineTypes = response.data;
        } else {
          this.engineTypes = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  loadEngineModels() {
    this.vesselManagementService.getEngineModels(this.status)
      .subscribe((response) => {
        if (response.status) {
          this.engineModels = response.data;
        } else {
          this.engineModels = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }
  loadECDISs() {
    this.vesselManagementService.getECDIS(this.status)
      .subscribe((response) => {
        if (response.status) {
          this.ecdis = response.data;
        } else {
          this.ecdis = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }


  Updatedata(id) {
    // (document.getElementById('collapse1') as HTMLElement).classList.remove("collapse");
    // (document.getElementById('collapse1') as HTMLElement).classList.add("show");
    this.vesselManagementService.getVesselById(id)
      .subscribe((response) => {
        console.log(response.data) ;
        if (response.status) {
          if (response.data.moduleAccess != null) {
            this.selectedAccessModules = response.data.moduleAccess.split(',');

          }
          else
            this.selectedAccessModules = [];
          
          this.addVesselForm.patchValue(response.data);
          this.updateVesselForm.patchValue(response.data);
          this.pkey = response.data.vesselId;
          this.addVesselForm.controls.delivery.setValue(response.data.delivery != null ? response.data.delivery.split('T')[0] : '');
          this.addVesselForm.controls.takeoverDate.setValue(response.data.takeoverDate != null ? response.data.takeoverDate.split('T')[0] : '');
          this.addVesselForm.controls.handoverDate.setValue(response.data.handoverDate != null ? response.data.handoverDate.split('T')[0] : '');
          const TakeOverDate = response.data.takeoverDate ? response.data.takeoverDate.split('T')[0] : '';
          const PreviousvesselCode = response.data.vesselCode ? response.data.vesselCode : '';

          this.shipfrm.patchValue({
            vesselId: response.data.vesselId, 
            previousTakeOverDate: TakeOverDate,
            vesselCode:PreviousvesselCode
          });
            }
        },
        (error) => {

        });
  }
  getLink(Id)
  {
    return `${btoa(Id)}`; 
  }
  closeModal() {
      $("#openModal").modal('hide');
  }
  openModal(){
    $("#openModal").modal('show');
  }
  onupdateVesselForm(){
    if (this.updateVesselForm.invalid) {
      this.swal.error('fields marked with * are required');
       return;
     };

     const formData = new FormData();  
     formData.append('data', JSON.stringify(this.updateVesselForm.value));
      if (this.VesselId > 0) {
        this.updateVesselForm.controls.vesselId.setValue(this.VesselId);
        this.uvf.moduleAccess.setValue(this.selectedAccessModules.join(','));
        this.vesselManagementService.updateVessel(this.updateVesselForm.value)
          .subscribe((response) => {
            // if (response.status) {
            //  this.swal.success('Updated');  
            //  this.closeModal();
            // }
             if (response.message == "updated") {
              this.swal.success('Data has been updated successfully.');
              // this.router.navigateByUrl('/administration/vesselRegister/'+btoa(this.VesselId));
              this.clear();    
               
              this.closeModal();   
               this.Updatedata(this.VesselId);   
            }

            else if (response.message == "duplicate") {
             this.swal.info('Data already exist. Please enter new data');
             this.closeModal();
            
           }
           else if (response.message == "not found") {
             this.swal.info('Data exist not exist');
             this.closeModal();
            
           }
          }, (error) => {
            console.log(error);
          })

  }
}
  loadVessels() {
    this.vesselManagementService.getVessels(0)
      .subscribe((response) => {
        if (response.status) {
          this.vessels = response.data;
          this.vesselsName = response.data.vesselName;
        } else {
          this.vessels = [];
        }
      },
        (error) => {
          console.log(error);
        })
  }

  openVesselActivityModal() {
    const currentVesselId = this.shipfrm.get('vesselId')?.value;
    const currentTakeOverDate = this.shipfrm.get('takeOverDate')?.value;
    const currentPrevDate = this.shipfrm.get('previousTakeOverDate')?.value;
    const currentVesselCode = this.shipfrm.get('vesselCode')?.value;

    this.shipfrm.reset({
      vesselId: currentVesselId,
      takeOverDate: currentTakeOverDate,
      previousTakeOverDate: currentPrevDate,
      vesselCode: currentVesselCode,

      isName: true,
      isFlag: false,
      isManager: false,
      isowner: false,
      newVesselName: '',
      newFlagId: null,
      newManagerId: null,
      newOwnerId: null,
      takeOverPort: '',
      isActivityReversed: '',
      remarks: ''
    });

    this.shipfrm.get('newVesselName')?.enable();
    this.shipfrm.get('newFlagId')?.disable();
    this.shipfrm.get('newManagerId')?.disable();
    this.shipfrm.get('newOwnerId')?.disable();

    $("#vesselActivityModal").modal('show');
  }

  closeVesselActivityModal() {
    $("#vesselActivityModal").modal('hide');
  }

 onSubmitVesselActivity() {
    if (this.shipfrm.invalid) {
      return;
    }
    
    const formData = this.shipfrm.getRawValue();
    const payload = {
      vesselId: formData.vesselId,
      takeOverDate: formData.takeOverDate, 
      takeOverPort: formData.takeOverPort, 
      remarks: formData.remarks,
      newVesselCode: formData.newVesselCode,
      isActivityReversed: formData.isActivityReversed ? true : false,
      newVesselName: formData.isName ? formData.newVesselName : null,
      newFlagId: formData.isFlag ? formData.newFlagId : null,
      newManagerId: formData.isManager ? formData.newManagerId : null,
      newOwnerId: formData.isowner ? formData.newOwnerId : null
    };

    this.vesselManagementService.addVesselChangeActivity(payload).subscribe({
      next: (res: any) => {
        if (res.status || res.success || res[0]?.Success === 1) { 
          this.swal.success("Activity Saved Successfully!");
          this.closeVesselActivityModal();
          this.Updatedata(formData.vesselId); 
        } else {
          this.swal.info("Error saving activity.");
        }
      },
      error: (err) => {
        console.error("API Error", err);
        this.swal.error("An error occurred while saving.");
      }
    });
  }

  NameChange() {
    if (this.shipfrm.get('isName')?.value === true) {
      this.shipfrm.get('newVesselName')?.reset('');
      this.shipfrm.get('newVesselName')?.enable();
    } else {
      this.shipfrm.get('newVesselName')?.reset('');
      this.shipfrm.get('newVesselName')?.disable();
    }
  }

  FlagChange() {
    if (this.shipfrm.get('isFlag')?.value === true) {
      this.shipfrm.get('newFlagId')?.reset(null);
      this.shipfrm.get('newFlagId')?.enable();
    } else {
      this.shipfrm.get('newFlagId')?.reset(null);
      this.shipfrm.get('newFlagId')?.disable();
    }
  }

  ManagerChange() {
    if (this.shipfrm.get('isManager')?.value === true) {
      this.shipfrm.get('newManagerId')?.reset(null);
      this.shipfrm.get('newManagerId')?.enable();
    } else {
      this.shipfrm.get('newManagerId')?.reset(null);
      this.shipfrm.get('newManagerId')?.disable();
    }
  }

  OwnerChange() {
    if (this.shipfrm.get('isowner')?.value === true) {
      this.shipfrm.get('newOwnerId')?.reset(null);
      this.shipfrm.get('newOwnerId')?.enable();
    } else {
      this.shipfrm.get('newOwnerId')?.reset(null);
      this.shipfrm.get('newOwnerId')?.disable();
    }
  }

  getFleetList() {
  this.vesselManagementService.getActiveFleetMaster()
    .subscribe((response) => {

      if (response?.status) {
        this.fleetList = response.data;
      }

    });
}

 // select crew
  getEngPosts(City) {
    this.addVesselForm.controls.takeOverPort.setValue(City.locationId);   
  }

  search($event: any) {
    this.typemasterService.loadautodata($event.query).subscribe(
      (response) => {
        this.selected = response;
      }
    );
  }


}
