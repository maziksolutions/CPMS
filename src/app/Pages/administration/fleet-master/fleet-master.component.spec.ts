import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FleetMasterComponent } from './fleet-master.component';

describe('FleetMasterComponent', () => {
  let component: FleetMasterComponent;
  let fixture: ComponentFixture<FleetMasterComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [FleetMasterComponent]
    });
    fixture = TestBed.createComponent(FleetMasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
