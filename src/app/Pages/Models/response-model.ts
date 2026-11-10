import { Type } from "@angular/core";
import { DynamicDialogConfig } from "primeng/dynamicdialog";

export class response {
  status: boolean;
  data: any;
  total: number;
  static status: any;
}

export interface PrincipalListTree {
  principal: string;
  vesselName: string;
  vesselId: number;
  vesselTree: PrincipalListTree[];
}

export interface CompanyTree {
  company: string;
  fleetTree: FleetTree[];
}

export interface FleetTree {
  fleet: string;
  vesselTree: VesselListTree[];
}

export interface VesselListTree {
  vesselId: number;
  vesselName: string;
}

export interface ExampleFlatNode {
  principal: string;
  vesselName: string;
  vesselId: number;
  expandable: boolean;
  level: number;
}

export interface TemplateTree {
  groupName: string;
  groupId: number;
  impaCode:string;
  type: string;
  subGroup: TemplateTree[];
}


export interface ExampleGroupFlatNode {
  groupName: string;
  groupId: number;
  type: string;
  expandable: boolean;
  level: number;
}

export interface ExampleGroupInvFlatNode {
  groupName: string;
  groupId: number; 
  expandable: boolean;
  level: number;
}


export interface LocationTree {
  group: string;
  locationGroupId: number;
  site: string;
  department: string;
  subGroup: LocationTree[];
}

export interface ExampleLocationFlatNode {
  group: string;
  locationGroupId: number;
  site: string;
  department: string;
  expandable: boolean;
  level: number;
}


export interface FolderTree {
  folderName: string;
  folderId: number;
  subFolder: FolderTree[];
}

export interface ExampleFolderFlatNode {
  folderName: string;
  folderId: number;
  expandable: boolean;
  level: number;
}

export interface GroupTree {
  groupName: string;
  groupId: number;
  subGroup: GroupTree[];
}

export interface ComponentTemplateTree {
  groupName: string;
  groupId: number;
  groupAccountCode: string | null;
  componentAccountCode: string | null;
  type: string;
  subGroup: ComponentTemplateTree[];
  isSelected: boolean
}

export interface ComponentFlatNode {
  groupName: string;
  groupId: number;
  groupAccountCode: number;
  componentAccountCode: number;
  type: string;
  expandable: boolean;
  level: number;
  selected?: boolean;
}

export interface GroupTemplateTree {
  groupName: string;
  // impaCode:string;
  groupId: number;
  groupAccountCode: string | null;
  type: string;
  subGroup: GroupTemplateTree[];
  isSelected: boolean
}

export interface AccountCodeAndName {
  accountId: number;
  name: string;
}

interface AutoCompleteCompleteEvent {
  originalEvent: Event;
  query: string;
}

export interface CustomDialogConfig<T = any> extends DynamicDialogConfig<T> {
  templates?: {
    footer?: Type<any>;
  };
}

export interface QuotationItem {
  Number: string;
  'Required Qty': string;
  'Quoted Qty': string;
  Unit: string;
  'Unit Price': string;
  'Discount Type': string;
  Discount: string;
  Amount: string;
  'Del. Date'?: string;
  'Lead Time'?: string;
  'Supplier Remarks': string;
  'Equipment Specifications': string;
}

export interface DispatchItem {
  'Dispatch No': string;
  'No. Of Packages': string;
  'Unit cost': string;
  'Discount %': string;
  'Final cost': string;
  'Offered Disaptch Date': string;
  'Transit Time (Days)': string;
   Carrier: string;
   Remarks: string;
}

export interface QuotationData {
  [key: string]: string;
}

export interface AdditionalCost {
  number: string;
  description: string;
  cost: string;
  rfqId: string;
  vesselId: string;
}