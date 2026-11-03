import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TablePaginatorComponent } from './table-paginator/table-paginator.component';
import { PaginatorModule } from 'primeng/paginator';



@NgModule({
  declarations: [TablePaginatorComponent],
  imports: [CommonModule,PaginatorModule],
  exports: [TablePaginatorComponent]
})
export class PaginationModule { }
