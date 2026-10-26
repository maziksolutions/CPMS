import { Component, OnInit } from '@angular/core';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';

@Component({
  selector: 'app-common-history-popup-component',
  templateUrl: './common-history-popup-component.component.html',
  styleUrls: ['./common-history-popup-component.component.css']
})

export class CommonHistoryPopupComponentComponent implements OnInit {
 selectedGroup: any | null = null;
  selectedAudit: any | null = null;
  selectedIndex: number = 0;

  constructor( public config: DynamicDialogConfig,public ref: DynamicDialogRef) {}

  ngOnInit(): void {
     console.log('config.data:', this.config.data);
  console.log('auditGroupData:', this.config.data?.auditGroupData);
  console.log('history:', this.config.data?.auditGroupData?.history);
  console.table(this.config.data?.auditGroupData?.history);   // nice table view
    if (this.config.data && this.config.data.auditGroupData) {
      this.selectedGroup = this.config.data.auditGroupData;
     
      if (this.selectedGroup.history && this.selectedGroup.history.length > 0) {
        this.selectAudit(this.selectedGroup.history[0], 0);
      }
    }
  }

  selectAudit(auditEvent: any, index: number) {
    this.selectedAudit = auditEvent;
    this.selectedIndex = index;
  }

  closePopup() {
    this.ref.close();
  }

  getOperationClass(operation: string, isLight: boolean = false): string {
    const op = (operation || '').toLowerCase();
    if (op.includes('modif') || op.includes('update')) return isLight ? 'op-update-light' : 'bg-warning text-dark';
    if (op.includes('insert') || op.includes('add')) return isLight ? 'op-insert-light' : 'bg-success text-white';
    if (op.includes('delet')) return isLight ? 'op-delete-light' : 'bg-danger text-white';
    return 'bg-secondary text-white';
  }
}