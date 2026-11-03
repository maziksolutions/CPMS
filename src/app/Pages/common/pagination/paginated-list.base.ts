
import { Directive } from '@angular/core';
import { PageChangeEvent } from './table-paginator/table-paginator.component';

@Directive()
export abstract class PaginatedListBase {
  rows = 200;
  rowsPerPageOptions: number[] = [200, 400, 600, 1000];
  pageNumber = 0;
  first = 0;
  PageTotal: any = 0;
  flag: any;

  abstract loadData(flag?: any): void;

  onPageChange(event: PageChangeEvent) {
    // console.log('page change', event, 'flag:', this.flag);
    this.first = event.first;
    this.rows = event.rows;
    this.pageNumber = event.page;
    this.loadData(this.flag);
  }
}