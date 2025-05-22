import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VesselMaterialListComponent } from './vessel-material-list.component';

describe('VesselMaterialListComponent', () => {
  let component: VesselMaterialListComponent;
  let fixture: ComponentFixture<VesselMaterialListComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [VesselMaterialListComponent]
    });
    fixture = TestBed.createComponent(VesselMaterialListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
