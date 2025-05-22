export enum PurchaseMasterNavEnum {
  Ordertype = 'Ordertype',
  servicetype = 'servicetype',
  servicecategory = 'service-category',
  priority = 'priority',
  ProjectName = 'ProjectName',
  MaterialQuality = 'MaterialQuality',
  ExceptionMaster = 'ExceptionMaster',
  AttachmentType = 'AttachmentType',
  AdditionalCost = 'additionalCost',
  EmailMaster = 'email',
  CompanyMaster = 'CompanyMasterlist',
  QualityMaster = 'QualityMaster',
}
export enum VendorManagementNavEnum {
  VendorDetails = 'VendorDetails',
  VendorRegistration = 'VendorRegistration'
}

export enum WorkFlowMasterNavEnum {
  wfevent = 'wfevent',
  wfgroup = 'wfgroup',
  wfworkflow = 'wfworkflow'
}

export enum PurchaseLinkNavEnum {
  Requisitionslist = 'Requisitionslist',
  RequisitionsNew = 'RequisitionsNew',
  DispatchRequisition = 'CreateDO',
  RequisitionTracking = 'RequisitionTracking',
  CreateInquiry = 'RfqCreate',
  CreateDispatchInquiry = 'CreateDisRfq',
  QuotComparision = 'QuotComparison',
  DispatchQuoteComparision = 'DispatchQuoteComparision',
  PurchaseOrderList = 'PurchaseOrder',
  CreatePO = 'PurchaseOrderCreate',
  CreteDispatchPo = 'DispatchPoCreate',
  Rfqlist = 'Rfqlist',
  materiallist = 'materiallist',
  CreateMaterialReceipt = 'MaterialReceiptNew',
  InvoiceList = 'InvoiceList',
  CreateInvoice = 'createInvoice',
  CreateCreditAmount = 'CreditNotes',
  materiallistVessel = 'vesselMaterialList'
}

export enum RFQLinkNavEnum {
  Rfqlist = 'Rfqlist',
  RfqCreate = 'RfqCreate',
  QuotationCompare = 'QuotComparison',
  POlist = 'PurchaseOrder',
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



export enum moduleEnum {
  PURCHASE = 'Purchase',
  ADMINISTRATION = 'Administration'
}
