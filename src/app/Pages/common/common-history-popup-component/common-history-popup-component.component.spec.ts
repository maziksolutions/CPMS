import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommonHistoryPopupComponentComponent } from './common-history-popup-component.component';

describe('CommonHistoryPopupComponentComponent', () => {
  let component: CommonHistoryPopupComponentComponent;
  let fixture: ComponentFixture<CommonHistoryPopupComponentComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CommonHistoryPopupComponentComponent]
    });
    fixture = TestBed.createComponent(CommonHistoryPopupComponentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
