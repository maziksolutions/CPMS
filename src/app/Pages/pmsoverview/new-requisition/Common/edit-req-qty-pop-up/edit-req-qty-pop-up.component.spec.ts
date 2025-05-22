import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditReqQtyPopUpComponent } from './edit-req-qty-pop-up.component';

describe('EditReqQtyPopUpComponent', () => {
  let component: EditReqQtyPopUpComponent;
  let fixture: ComponentFixture<EditReqQtyPopUpComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [EditReqQtyPopUpComponent]
    });
    fixture = TestBed.createComponent(EditReqQtyPopUpComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
