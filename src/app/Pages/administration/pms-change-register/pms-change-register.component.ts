import { Component , OnInit} from '@angular/core';
import { TreeNode } from 'primeng/api';
import { finalize } from 'rxjs/operators';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { PaginatedListBase } from 'src/app/Pages/common/pagination/paginated-list.base';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { ExportExcelService } from 'src/app/services/export-excel.service';
import { RouteService } from 'src/app/services/route.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { environment } from 'src/environments/environment';
import { VesselLevelService } from 'src/app/services/vessel-level.service';
import { DialogService } from 'primeng/dynamicdialog';
@Component({
  selector: 'app-pms-change-register',
  templateUrl: './pms-change-register.component.html',
  styleUrls: ['./pms-change-register.component.css'],
    providers: [DialogService],
})
export class PmsChangeRegisterComponent extends PaginatedListBase implements OnInit{
flagCards: any[] = [];
  flagsByVessel: any[] = [];
  flagsByField: any[] = [];
  hierarchyTree: TreeNode[] = [];
  totalOpenHierarchyFlags: number = 0;
  items: any[] = [];
  selectedRows: any[] = [];

  // Active Hierarchy Node
  selectedNodeId: number | null = null;
  selectedNodeType: string | null = null;
  activeNode: any = null;

  // Dropdown Options
  vessels: any[] = [];
  entityTypes = [
    { label: 'All Types', value: 'All' },
    { label: 'Jobs', value: 'Job' },
    { label: 'Components', value: 'Component' },
    { label: 'Spares', value: 'Spare' },
  ];
  fieldOptions = [
    { label: 'All fields', value: 'All' },
    { label: 'Responsibility', value: 'Responsibility' },
    { label: 'Frequency', value: 'Frequency' },
    { label: 'Alternate Frequency', value: 'AlternateFrequency' },
    { label: 'Critical', value: 'Critical' },
    { label: 'Maker', value: 'Maker' },
    { label: 'Model', value: 'Model' },
    { label: 'Drawing No', value: 'DrawingNo' },
    { label: 'Part No', value: 'PartNo' },
    { label: 'ROB', value: 'ROB' },
  ];
  levelOptions = [
    { label: 'All levels', value: 'All' },
    { label: 'Library', value: 'Library' },
    { label: 'Machinery', value: 'Machinery' },
    { label: 'Vessel', value: 'Vessel' },
  ];
  flagTypeOptions = [
    { label: 'All flags', value: 'All' },
    { label: 'Updated from parent', value: 'UpdatedFromParent' },
    { label: 'Parent changed · local kept', value: 'ParentChangedLocalKept' },
    { label: 'Local override', value: 'LocalOverride' },
    { label: 'Drift (existing mismatch)', value: 'Drift' },
  ];
  statusOptions = [
    { label: 'All statuses', value: 'All' },
    { label: 'Open', value: 'Open' },
    { label: 'Reviewed', value: 'Reviewed' },
  ];

  // Filter State
  filterModel = {
    vesselId: 0 as number | null,
    entityType: 'All',
    fieldName: 'All',
    changedAtLevel: 'All',
    flagType: 'All',
    status: 'All',
    fromDate: '',
    keyWord: '',
  };

  // Right-Side Detail Drawer
  showDetailDrawer: boolean = false;
  selectedDetail: any = null;
  detailHistory: any[] = [];

  // User Context
  targetLoc: string = '';
  currentUserId: number = 1;
  currentUserName: string = 'Admin';

  constructor(
    private vesselLevelService: VesselLevelService,
    private userManagementService: UserManagementService,
    private activeRoute: RouteService,
    private loader: NgxUiLoaderService,
    private swal: SwalToastService,
    private exportExcelService: ExportExcelService
  ) { super();
  }

  ngOnInit(): void {
    this.currentUserId = Number(localStorage.getItem(Keys.userId)) || 1;
    this.currentUserName = localStorage.getItem(Keys.userName) || 'Admin';
this.filterModel.vesselId = 0;
    this.loadVessels();

    if (this.targetLoc === 'Vessel') {
      this.filterModel.vesselId = Number(environment.vesselId) || 0;
      this.loadDashboard();
    } else {
      this.activeRoute.getVessel().subscribe((vesselId: any) => {
        // Sirf tabhi specific vessel set karein jab single valid vessel ID aaye
        if (vesselId && !Array.isArray(vesselId) && !isNaN(Number(vesselId)) && Number(vesselId) > 0) {
          this.filterModel.vesselId = Number(vesselId);
        } else {
          this.filterModel.vesselId = 0;
        }
        this.resetPaginationAndLoad();
      });
    }
// this.loadData(0);
    // this.loadDashboard();
  }

  loadVessels() {
    this.userManagementService.getUserVesselHierarchy().subscribe((res) => {
      if (res.status && Array.isArray(res.data)) {
        this.vessels = [{ vesselId: 0, vesselName: 'All vessels' }, ...res.data];

        // Agar current vesselId list me nahi hai to 0 (All vessels) par reset karein
        const exists = this.vessels.some((v) => v.vesselId === this.filterModel.vesselId);
        if (!exists) {
          this.filterModel.vesselId = 0;
        }
      }
    });
  }

  buildPayload(isExcel: boolean = false) {
    const cleanVesselId =
      this.filterModel.vesselId && !isNaN(Number(this.filterModel.vesselId))
        ? String(Number(this.filterModel.vesselId))
        : '0';

    return {
      vesselId: cleanVesselId,
      entityType: this.filterModel.entityType,
      fieldName: this.filterModel.fieldName,
      changedAtLevel: this.filterModel.changedAtLevel,
      flagType: this.filterModel.flagType,
      status: this.filterModel.status,
      fromDate: this.filterModel.fromDate ? this.filterModel.fromDate : null,
      keyWord: this.filterModel.keyWord,
      selectedNodeId: this.selectedNodeId,
      selectedNodeType: this.selectedNodeType,
      pageNumber: this.pageNumber,
      pageSize: this.rows,
      isExcel: isExcel,
    };
  }
loadData(number){
this.loadDashboard();
}
  loadDashboard() {
    this.loader.start();
    this.selectedRows = [];

    this.vesselLevelService.getDashboard(this.buildPayload(false))
      .pipe(finalize(() => this.loader.stop()))
      .subscribe({
        next: (res) => {
          if (res.status && res.data) {
            this.flagCards = res.data.flagCards || [];
            this.flagsByVessel = res.data.flagsByVessel || [];
            this.flagsByField = res.data.flagsByField || [];
            this.totalOpenHierarchyFlags = res.data.totalOpenHierarchyFlags || 0;
            this.hierarchyTree = this.transformTree(res.data.hierarchyTree || []);
            this.items = res.data.items || [];
            this.PageTotal = res.data.totalRecords || 0;
            if (this.PageTotal === 0) this.first = 0;
          }
        },
        error: () => {
          this.swal.info('Something went wrong while loading Change Register.');
        },
      });
  }

  transformTree(nodes: any[]): TreeNode[] {
    if (!nodes || !Array.isArray(nodes)) return [];
    return nodes.map((n) => ({
      label: n.groupName,
      data: {
        groupId: n.groupId,
        groupName: n.groupName,
        type: n.type,
        groupType: n.groupType,
        openCount: n.openCount,
      },
      children: n.subGroup && n.subGroup.length > 0 ? this.transformTree(n.subGroup) : [],
    }));
  }

  // Hierarchy Click
  selectAllSystems() {
    this.selectedNodeId = null;
    this.selectedNodeType = null;
    this.activeNode = null;
    this.resetPaginationAndLoad();
  }

  onNodeSelect(node: any, rowData: any) {
    this.activeNode = node;
    this.selectedNodeId = rowData.groupId;
    this.selectedNodeType = rowData.type;
    this.resetPaginationAndLoad();
  }

  // Top KPI Card Click
  onCardClick(flagType: string) {
    this.filterModel.flagType = this.filterModel.flagType === flagType ? 'All' : flagType;
    this.resetPaginationAndLoad();
  }

  resetPaginationAndLoad() {
    this.pageNumber = 0;
    this.first = 0;
    this.loadDashboard();
  }

  clearFilters() {
    this.filterModel = {
      vesselId: 0,
      entityType: 'All',
      fieldName: 'All',
      changedAtLevel: 'All',
      flagType: 'All',
      status: 'All',
      fromDate: '',
      keyWord: '',
    };
    this.selectedNodeId = null;
    this.selectedNodeType = null;
    this.activeNode = null;
    this.resetPaginationAndLoad();
  }

  onPageChange(event: any) {
    if (event) {
      this.rows = event.rows;
      this.pageNumber = event.page;
      this.first = event.first;
      this.loadDashboard();
    }
  }

  // Flag Switch ON/OFF
  onToggleOverrideFlag(row: any, event: Event) {
    event.stopPropagation(); // Row click slider open hone se roke
    const newState = (event.target as HTMLInputElement).checked;
    row.isOverrideFlagOn = newState;

    this.vesselLevelService
      .toggleFlag({
        changeRegisterId: row.changeRegisterId,
        isOverrideFlagOn: newState,
        userId: this.currentUserId,
        userName: this.currentUserName,
      })
      .subscribe({
        next: (res) => {
          if (res.status) {
            this.swal.success(
              newState
                ? `Flag switched ON for ${row.fieldName} (cascading locked)`
                : `Flag switched OFF for ${row.fieldName} (cascading enabled)`
            );
            if (this.showDetailDrawer && this.selectedDetail?.changeRegisterId === row.changeRegisterId) {
              this.openDetailDrawer(row);
            }
          } else {
            row.isOverrideFlagOn = !newState;
          }
        },
        error: () => {
          row.isOverrideFlagOn = !newState;
          this.swal.error('Failed to update flag state.');
        },
      });
  }

  // Mark Reviewed / Reopen (Bulk & Single)
  updateStatus(ids: number[], targetStatus: string) {
    if (!ids || ids.length === 0) {
      this.swal.info('Select at least one row.');
      return;
    }

    this.vesselLevelService
      .updateReviewStatus({
        changeRegisterIds: ids,
        targetStatus: targetStatus,
        userId: this.currentUserId,
        userName: this.currentUserName,
      })
      .subscribe({
        next: (res) => {
          if (res.status) {
            this.swal.success(`Marked as ${targetStatus}.`);
            this.loadDashboard();
            if (this.showDetailDrawer && ids.includes(this.selectedDetail?.changeRegisterId)) {
              this.openDetailDrawer(this.selectedDetail);
            }
          }
        },
      });
  }

  markSelectedReviewed() {
    const ids = this.selectedRows.map((x) => x.changeRegisterId);
    this.updateStatus(ids, 'Reviewed');
  }

  // Right-Side Detail Drawer
  openDetailDrawer(row: any) {
    this.vesselLevelService.getDetailHistory(row.changeRegisterId).subscribe({
      next: (res) => {
        if (res.status && res.data) {
          this.selectedDetail = res.data.detail;
          this.detailHistory = res.data.history || [];
          this.showDetailDrawer = true;
        }
      },
    });
  }

  closeDetailDrawer() {
    this.showDetailDrawer = false;
    this.selectedDetail = null;
    this.detailHistory = [];
  }

  // Existing Mismatches Scan
  syncExistingMismatches() {
    this.loader.start();
    const vIds = this.filterModel.vesselId ? String(this.filterModel.vesselId) : '0';
    this.vesselLevelService
      .syncDrift(vIds, this.currentUserId, this.currentUserName)
      .pipe(finalize(() => this.loader.stop()))
      .subscribe({
        next: (res) => {
          if (res.status) {
            this.swal.success(`${res.insertedCount} new drift mismatch(es) synced.`);
            this.loadDashboard();
          }
        },
      });
  }

  // Excel Export
  exportToExcel() {
    this.vesselLevelService.getDashboard(this.buildPayload(true)).subscribe((res) => {
      const list = res?.data?.items || [];
      if (list.length === 0) {
        this.swal.info('No data to export.');
        return;
      }
      const mapped = list.map((x: any) => ({
        Type: x.entityType,
        Code: x.itemCode,
        Name: x.itemName,
        Component: x.componentName,
        Vessel: x.vesselName,
        Field: x.fieldName,
        Library: x.libraryValue,
        Machinery: x.machineryValue,
        VesselValue: x.vesselValue,
        Flag: x.flagLabel,
        OverrideFlag: x.isOverrideFlagOn ? 'ON' : 'OFF',
        Status: x.status,
        ChangedAt: x.changedAtLevel,
        ChangedBy: x.changedByName,
      }));
      this.exportExcelService.exportAsExcelFile(mapped, 'PMS_Change_Register', 'Change Register');
    });
  }

  getBarWidth(count: number, total: number): string {
    if (!total || total === 0) return '0%';
    return Math.round((count / total) * 100) + '%';
  }
}
