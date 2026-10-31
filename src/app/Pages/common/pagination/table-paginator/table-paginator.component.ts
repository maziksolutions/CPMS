import { Component, EventEmitter, Input, Output } from '@angular/core';
import { PaginatorState } from 'primeng/paginator';

export interface PageChangeEvent {
  first: number;
  rows: number;
  page: number;
}

@Component({
  selector: 'app-table-paginator',
  templateUrl: './table-paginator.component.html',
  styleUrls: ['./table-paginator.component.css']
})
export class TablePaginatorComponent {
  @Input() totalRecords = 0;
  @Input() rows = 200;
  @Input() first = 0;
  @Input() rowsPerPageOptions: number[] = [200, 400, 600, 1000];

  @Output() pageChange = new EventEmitter<PageChangeEvent>();

  handlePageChange(event: PaginatorState) {
    this.pageChange.emit({
      first: event.first ?? 0,
      rows: event.rows ?? this.rows,
      page: event.page ?? 0
    });
  }
}