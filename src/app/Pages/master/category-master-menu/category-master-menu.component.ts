import { Component, OnInit } from '@angular/core';
declare let  $: any;
@Component({
  selector: 'app-category-master-menu',
  templateUrl: './category-master-menu.component.html',
  styleUrls: ['./category-master-menu.component.css']
})
export class CategoryMasterMenuComponent implements OnInit{
  constructor() { }

  ngOnInit(): void {
    $('#category').addClass('active');
  }
}
