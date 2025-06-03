export const defaultColumnConfiguration = [
    { columnConfId: 1, columnName: 'Vessel Name', field:'vesselName', isVisible: true, position: 1, tooltip: 'Vessel Name', userId: '' },
    { columnConfId: 2, columnName: 'Requisition No',field:'documentHeader', isVisible: true, position: 2, tooltip: 'Requisition No', userId: '' },
    { columnConfId: 3, columnName: 'Status', field:'status', isVisible: true, position: 3, tooltip: 'Status', userId: '' },
    { columnConfId: 4, columnName: 'Req.Rec.Date', field:'receivedDate', isVisible: true, position: 4, tooltip: 'Requisition Receive Date', userId: '' },
    { columnConfId: 5, columnName: 'Req.Crt.Date', field:'recDate', isVisible: true, position: 5, tooltip: 'Requisition Create Date', userId: '' },
    { columnConfId: 6, columnName: 'Priority', field:'preference', isVisible: true, position: 6, tooltip: 'Priority', userId: '' },
    { columnConfId: 7, columnName: 'Description', field:'orderReferenceNames', isVisible: true, position: 7, tooltip: 'Description', userId: '' },
    { columnConfId: 8, columnName: 'Origin', field:'originSite', isVisible: true, position: 8, tooltip: 'Origin', userId: '' },
    { columnConfId: 9, columnName: 'Department', field:'departmentName', isVisible: true, position: 9, tooltip: 'Department', userId: '' },
    { columnConfId: 10, columnName: 'Act.Code/Name', field:'', isVisible: true, position: 10, tooltip: 'Account Code / Name', userId: '' },
    { columnConfId: 11, columnName: 'Type', field:'projectNameCode', isVisible: true, position: 11, tooltip: 'Type', userId: '' },
    { columnConfId: 12, columnName: 'Category', field:'orderType', isVisible: true, position: 12, tooltip: 'Type', userId: '' },
    { columnConfId: 13, columnName: 'Remarks', field:'', isVisible: false, position: 13, tooltip: 'Remarks', userId: '' },
    // Delivery Info
    { columnConfId: 14, columnName: 'Delivery Site', field:'', isVisible: false, position: 14, tooltip: 'Delivery Site', userId: '' },
    { columnConfId: 15, columnName: 'EDD', field:'', isVisible: false, position: 15, tooltip: 'Expected Delivery Date', userId: '' },
    { columnConfId: 16, columnName: 'Vessel ETA', field:'', isVisible: false, position: 16, tooltip: 'Vessel Expected Time of Arrival', userId: '' },
    { columnConfId: 17, columnName: 'Vessel ETD', field:'', isVisible: false, position: 17, tooltip: 'Vessel Expected Time of Departure', userId: '' },
    // Accounts Info    
    { columnConfId: 18, columnName: 'Act.Category', field:'', isVisible: false, position: 18, tooltip: 'Account Category', userId: '' },
    // Service Info
    { columnConfId: 18, columnName: 'SN', field:'', isVisible: false, position: 18, tooltip: 'Service Name', userId: '' },
    { columnConfId: 19, columnName: 'SD', field:'', isVisible: false, position: 19, tooltip: 'Service Description', userId: '' },
    { columnConfId: 20, columnName: 'SR', field:'', isVisible: false, position: 20, tooltip: 'Service Remarks', userId: '' },
    { columnConfId: 21, columnName: 'SJD', field:'', isVisible: false, position: 21, tooltip: 'Service Job Description', userId: '' },
    { columnConfId: 22, columnName: 'SJQ', field:'', isVisible: false, position: 22, tooltip: 'Service Job Quantity', userId: '' },
    { columnConfId: 23, columnName: 'SJU', field:'', isVisible: false, position: 23, tooltip: 'Service Job Unit', userId: '' },
    { columnConfId: 24, columnName: 'SJR', field:'', isVisible: false, position: 24, tooltip: 'Service Job Remarks', userId: '' },
    // Items Info   
    { columnConfId: 25, columnName: 'Item Name', field:'', isVisible: false, position: 25, tooltip: 'Item Name', userId: '' },
    { columnConfId: 26, columnName: 'SCN', field:'', isVisible: false, position: 26, tooltip: 'Ship Component Name', userId: '' },
    { columnConfId: 27, columnName: 'Item Code', field:'', isVisible: false, position: 27, tooltip: 'Item Code', userId: '' },
    { columnConfId: 28, columnName: 'Part No.', field:'', isVisible: false, position: 28, tooltip: 'Part No', userId: '' },
    { columnConfId: 29, columnName: 'DWG', field:'', isVisible: false, position: 29, tooltip: 'Drawing No', userId: '' },
    { columnConfId: 30, columnName: 'Make', field:'', isVisible: false, position: 30, tooltip: 'Maker', userId: '' },
    { columnConfId: 31, columnName: 'Model', field:'', isVisible: false, position: 31, tooltip: 'Model No', userId: '' },
    { columnConfId: 32, columnName: 'LDD', field:'', isVisible: false, position: 32, tooltip: 'Last Delivery Date', userId: '' },
    { columnConfId: 33, columnName: 'LDQ', field:'', isVisible: false, position: 33, tooltip: 'Last Delivered Quantity', userId: '' },
    { columnConfId: 34, columnName: 'QOO', field:'', isVisible: false, position: 34, tooltip: 'Quantity On Order', userId: '' },
    { columnConfId: 35, columnName: 'ROB', field:'', isVisible: false, position: 35, tooltip: 'Remainig On Board', userId: '' },
    { columnConfId: 36, columnName: 'Req Qty', field:'', isVisible: false, position: 36, tooltip: 'Required Quantity', userId: '' },
    { columnConfId: 37, columnName: 'Unit', field:'', isVisible: false, position: 37, tooltip: 'Unit', userId: '' },
    { columnConfId: 38, columnName: 'OtherSpecs', field:'', isVisible: false, position: 38, tooltip: 'Other Specifications', userId: '' },
    { columnConfId: 39, columnName: 'Remarks', field:'', isVisible: false, position: 39, tooltip: 'Remarks', userId: '' },
    { columnConfId: 40, columnName: 'Attachments', field:'', isVisible: false, position: 40, tooltip: 'Attachments', userId: '' },
]

export interface ColumnConfiguration {
    columnConfId: number;
    columnName: string;
    field:string;
    isVisible: boolean;
    position: number;
    tooltip: string;
    userId: string;
}