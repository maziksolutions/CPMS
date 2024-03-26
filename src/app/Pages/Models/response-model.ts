export class response{
    status:boolean;
    data:any;
    total:number;
  static status: any;
}

export interface PrincipalListTree {
  principal: string;
  vesselName: string;
  vesselId: number;
  vesselTree: PrincipalListTree[];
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
  type:string;
  subGroup: TemplateTree[];
}


export interface ExampleGroupFlatNode {
  groupName: string;
  groupId: number; 
  type:string;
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
  site:string;
  department:string;
  subGroup: LocationTree[];
}

export interface ExampleLocationFlatNode {
  group: string;
  locationGroupId: number; 
  site:string;
  department:string;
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