import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrderRefPopUpComponent } from './order-ref-pop-up.component';

describe('OrderRefPopUpComponent', () => {
  let component: OrderRefPopUpComponent;
  let fixture: ComponentFixture<OrderRefPopUpComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [OrderRefPopUpComponent]
    });
    fixture = TestBed.createComponent(OrderRefPopUpComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
