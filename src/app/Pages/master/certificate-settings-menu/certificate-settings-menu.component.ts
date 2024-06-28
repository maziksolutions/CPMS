import { Component, OnInit } from '@angular/core';
declare let  $: any;
@Component({
  selector: 'app-certificate-settings-menu',
  templateUrl: './certificate-settings-menu.component.html',
  styleUrls: ['./certificate-settings-menu.component.css']
})
export class CertificateSettingsMenuComponent implements OnInit{
  constructor() { }
  ngOnInit(): void {
    $('#flagState').addClass('active');
  }
}
