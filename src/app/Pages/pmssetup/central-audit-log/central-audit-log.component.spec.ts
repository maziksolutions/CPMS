import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CentralAuditLogComponent } from './central-audit-log.component';

describe('CentralAuditLogComponent', () => {
  let component: CentralAuditLogComponent;
  let fixture: ComponentFixture<CentralAuditLogComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CentralAuditLogComponent]
    });
    fixture = TestBed.createComponent(CentralAuditLogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
