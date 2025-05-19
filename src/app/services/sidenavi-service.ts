import { Injectable, Renderer2, RendererFactory2 } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, Subject, of } from 'rxjs';
import { PmsgroupService } from './pmsgroup.service';

declare var SideNavi: any;
@Injectable({
  providedIn: 'root'
})
export class SideNavService {
  private commentType: string = '';
  private sideNavInitialized: boolean = false;
  private activeComponent: boolean = false;
  private renderer: Renderer2;
  private loaderSubject = new Subject<boolean>();
  loaderState = this.loaderSubject.asObservable();
  // Add a subject to emit events when the comment type changes
  private commentTypeChangeSource = new Subject<string>();
  private selectedVendorChangeSource = new BehaviorSubject<{ vendors: any[], type: string }>(this.getSelectedVendorFromLocalStorage());
  selectedVendorChange$ = this.selectedVendorChangeSource.asObservable();
  commentTypeChange$ = this.commentTypeChangeSource.asObservable();

  private sendApprovalPopUp: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private ApprovalPopUp: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private vendorMasterStatusSubject: BehaviorSubject<string> = new BehaviorSubject<string>('');
  private finalApprovalStatus: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private approverStatus: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private componentName: BehaviorSubject<string> = new BehaviorSubject<string>(''); 

  private vendorInfoId: BehaviorSubject<number> = new BehaviorSubject<number>(0);

  constructor(private route: Router, private rendererFactory: RendererFactory2) {
    this.renderer = rendererFactory.createRenderer(null, null);
  }

  initSidenav() {

    if (!this.sideNavInitialized) {
      this.loadExternalScript('assets/js/SideNavi.js').then(() => {
        SideNavi.init('right', {
          container: '#sideNavi',
          defaultitem: '.side-navi-item-default',
          item: '.side-navi-item',
          data: '.side-navi-data',
          tab: '.side-navi-tab',
          active: '.active'
        });
        this.sideNavInitialized = true;
      }).catch(error => {
        console.error('Error loading SideNavi.js:', error);
      })

    }
  }

  destroySidenav() {

    if (this.sideNavInitialized) {
      this.sideNavInitialized = false;
    }
  }

  show() {
    this.loaderSubject.next(true);
  }

  hide() {
    this.loaderSubject.next(false);
  }

  toggleSidenav() {

    SideNavi.slideEvent();
  }

  getCommetType(): string {
    return this.commentType;
  }

  getSelectedVendor(): { vendors: any[], type: string } {
    return this.getSelectedVendorFromLocalStorage();
  }
  setSelectedVendor(vendors: any[], type: string): void {
    const data = { vendors, type };
    this.selectedVendorChangeSource.next(data);
    this.saveSelectedVendorToLocalStorage(data);
  }
  private getSelectedVendorFromLocalStorage(): { vendors: any[], type: string } {
    const vendorData = localStorage.getItem('selectedVendors');
    return vendorData ? JSON.parse(vendorData) : { vendors: [], type: '' };
  }
  private saveSelectedVendorToLocalStorage(data: { vendors: any[], type: string }): void {
    localStorage.setItem('selectedVendors', JSON.stringify(data));
  }

  setCommetType(value: string): void {
    this.commentType = value;
    this.commentTypeChangeSource.next(value);
  }

  setVendorInfoStatus(name: string) {
    this.vendorMasterStatusSubject.next(name);
  }

  getVendorInfoStatus(): Observable<string> {
    return this.vendorMasterStatusSubject.asObservable();
  }

  setApproverStatus(status: boolean) {
    this.approverStatus.next(status);
  }

  getApproverStatus(): Observable<boolean> {
    return this.approverStatus.asObservable();
  }

  setFinalApproverStatus(status: boolean): void {
    this.finalApprovalStatus.next(status);
  }
  getFinalApproverStatus(): Observable<boolean> {
    return this.finalApprovalStatus.asObservable();
  }

  setActiveComponent(comName: boolean) {

    this.activeComponent = comName;
  }

  getActiveComponent(): boolean {
    return this.activeComponent;
  }

  setComponentName(name: string) {
    this.componentName.next(name)
  }
  getComponentName(): Observable<string> {
    return this.componentName.asObservable();
  }

  setVendorInfoId(id: number) {
    this.vendorInfoId.next(id)
  }
  getVendorInfoId(): Observable<number> {
    return this.vendorInfoId.asObservable();
  }

  setSendApprovalPopUp(showPopUp: boolean) {
    this.sendApprovalPopUp.next(showPopUp);
  }
  getSendApprovalPopUp(): Observable<boolean> {
    return this.sendApprovalPopUp.asObservable();
  }

  setApprovalPopUp(showPopUp: boolean) {
    this.ApprovalPopUp.next(showPopUp);
  }
  getApprovalPopUp(): Observable<boolean> {
    return this.ApprovalPopUp.asObservable();
  }

  private loadExternalScript(scriptUrl: string): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      const scriptElement = this.renderer.createElement('script');
      scriptElement.type = 'text/javascript';
      scriptElement.src = scriptUrl;
      scriptElement.onload = resolve;
      scriptElement.onerror = reject;

      this.renderer.appendChild(document.body, scriptElement);
    });
  }
}
