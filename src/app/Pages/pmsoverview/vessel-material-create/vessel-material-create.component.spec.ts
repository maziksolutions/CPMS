import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VesselMaterialCreateComponent } from './vessel-material-create.component';

describe('VesselMaterialCreateComponent', () => {
  let component: VesselMaterialCreateComponent;
  let fixture: ComponentFixture<VesselMaterialCreateComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [VesselMaterialCreateComponent]
    });
    fixture = TestBed.createComponent(VesselMaterialCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
