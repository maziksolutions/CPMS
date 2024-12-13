export enum registerNavEnum {
    // Type Master
    jobType = 'jobType',
    attachmentType = 'attachmentType',
    inventorytype = 'inventorytype',
    componentType = 'componentType',
    //Component Condition
    componentCondition = 'componentCondition',
    // Category
    category = 'category',
    // Maintenance Group
    jobGroup = 'jobGroup',
    // Unitmaster
    unitmaster = 'unitmaster',
    // Priority Master
    priority = 'priority',
    // Classificationsociety
    classificationsociety = 'classificationsociety',
    // maintenanceReference
    maintenanceReference = 'maintenanceReference',
    // maintenanceProcedure    
    maintenanceProcedure = 'maintenanceProcedure',  
    // makerMaster 
    makerMaster = 'makerMaster',
    reasonMaster = 'reasonMaster',
    cause = 'cause',
    defectType = 'defectType',
    defectSeverity='defectSeverity',
    flagState = 'flagState',
    vesselCertificate = 'vesselCertificate',
    issuedBy = 'issuedBy',
    overdueActivityRatio= 'overdueActivityRatio',
  }
  export enum unitMasterNavEnum {
  
  
  }
  
  export enum pmsMasterNavEnum {
    spareAssembly = 'spareAssembly',
    classificationSurvey = 'classificationSurvey',
    groupMaster = 'groupMaster',
    listmaintenance = 'listmaintenance',
    component = 'component',
    spareparts = 'spareparts',
    stores = 'stores',
    cause = 'cause'
  }
  export enum administrationNavEnum {
    vesselRegister = 'vesselRegister',
    codeList = 'codeList',
    department = 'department',
    position = 'position',
    designationRoles = 'designationRoles',
    companyType = 'companyType',
    company = 'company',
    users = 'users',
    engineType = 'engineType',
    engineSubType = 'engineSubType',
    engineModel = 'engineModel',
    shipType = 'shipType',
    eCDIS = 'eCDIS',
    countryMaster = 'countryMaster',
    functionClassifier = 'functionClassifier',
    alert = 'alert',
    log = 'log'
  }
  
  export enum userNavEnum {
    users = 'users',
    pagecategory = 'page-category',
    accessrights = 'access-rights',
    SignAuthourity = 'sign-Auth',
  }
  
  export enum shipMasterEnum {
    position = 'position',
    locationMaster = 'locationMaster',
    spareAssemblysList = 'spareAssemblysList',
    listShipPms = 'listShipPms',
    counterMaster = 'counterMaster',
    maintenanceMasterList = 'maintenanceMasterList',
    sparePartsMaster = 'sparePartsMaster',
    shipMaintenanceProcedure = 'shipMaintenanceProcedure',
    shipMaintenanceReference = 'shipMaintenanceReference'
  }
  
  export enum pmsStepEnum {
    pmsTemplate = 'pmsTemplate',
    pmssetup = 'pmssetup',
    postponeConfigComponent = 'postponeConfigComponent',
    jSAmaster = 'jSAmaster',
    componentSetUp = 'componentSetUp'
  }
  
  export enum configurationEnum {
    pages = 'pages',
    roleBasedAccessRights = 'roleBasedAccessRights',
    userBasedAccessRights = 'userBasedAccessRights',
    FileExplorer = 'FileExplorer',
    vesselCertificate = 'vesselCertificate',
    certificateScheduler= 'certificateScheduler',
    
  }
  export enum pmsOverviewEnum {
    maintenanceForecast = 'maintenanceForecast',
    defect = 'defect',
    counterUpdate = 'counterUpdate',
    completedMaintenances = 'completedMaintenances',
    InventoryExplorer = 'InventoryExplorer',
    FileExplorer = 'FileExplorer',
    certificateExplorer= 'certificateExplorer',
    sep= 'sep',
  
  }
  
  export enum moduleEnum {
    PMS = 'PMS',
    ADMINISTRATION = 'ADMINISTRATION'
  }
  