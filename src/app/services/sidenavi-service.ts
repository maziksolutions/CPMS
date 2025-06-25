import { Injectable, Renderer2, RendererFactory2 } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, Subject, of } from 'rxjs';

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

  isValidDate(value: any): boolean {
    return value instanceof Date && !isNaN(value.getTime());
  }

  isDateField(value: any): boolean {
    return this.isValidDate(new Date(value));
  }

  isValidDateField(value: any): boolean {
    if (value instanceof Date) return true;

    if (typeof value === 'string') {
      const parsed = Date.parse(value);
      const isLikelyDate = /^\d{4}-\d{2}-\d{2}/.test(value); // e.g., "2025-05-23"
      return !isNaN(parsed) && isLikelyDate;
    }

    return false;
  }

  filterData(fullData: any[], filters: any): any[] {
    if (!fullData || fullData.length === 0) return [];

    // Get all unique fields from the dataset
    const allFields = new Set<string>();
    fullData.forEach(item => {
      Object.keys(item || {}).forEach(key => allFields.add(key));
    });

    // Dynamically detect date fields based on any row having a valid date
    const dateFields = Array.from(allFields).filter(field =>
      fullData.some(item => this.isValidDateField(item?.[field]))
    );

    const isDateField = (field: string): boolean => dateFields.includes(field);

    const matchFunctions: { [key: string]: (itemValue: any, filterValue: any) => boolean } = {
      startsWith: (itemValue: string, filterValue: string) => itemValue?.startsWith?.(filterValue),
      contains: (itemValue: string, filterValue: string) => itemValue?.includes?.(filterValue),
      notContains: (itemValue: string, filterValue: string) => !itemValue?.includes?.(filterValue),
      endsWith: (itemValue: string, filterValue: string) => itemValue?.endsWith?.(filterValue),
      equals: (itemValue: string, filterValue: string) => itemValue === filterValue,
      notEquals: (itemValue: string, filterValue: string) => itemValue !== filterValue,

      dateIs: (itemValue: Date, filterValue: Date) =>
        itemValue?.toDateString?.() === filterValue?.toDateString?.(),
      dateIsNot: (itemValue: Date, filterValue: Date) =>
        itemValue?.toDateString?.() !== filterValue?.toDateString?.(),
      dateBefore: (itemValue: Date, filterValue: Date) =>
        itemValue < filterValue,
      dateAfter: (itemValue: Date, filterValue: Date) =>
        itemValue > filterValue
    };

    return fullData.filter(item => {      
      for (const field in filters) {
        const conditions = filters[field];
        if (!conditions || !Array.isArray(conditions)) continue;

        const isDate = isDateField(field);

        for (const cond of conditions) {
          const matchMode = cond.matchMode;
          const matchFn = matchFunctions[matchMode];
          if (!matchFn) continue;

          let itemValue = item[field];
          let filterValue = cond.value;

          // Skip filtering if filter value is null/undefined/empty
          if (filterValue === null || filterValue === undefined || filterValue === '') continue;

          if (isDate) {
            itemValue = new Date(itemValue);
            filterValue = new Date(filterValue);
            if (!itemValue || !filterValue) return false;
          } else {
            itemValue = (itemValue || '').toString().toLowerCase();
            filterValue = (filterValue || '').toString().toLowerCase();
          }

          if (!matchFn(itemValue, filterValue)) return false;
        }
      }
      return true;
    });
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
