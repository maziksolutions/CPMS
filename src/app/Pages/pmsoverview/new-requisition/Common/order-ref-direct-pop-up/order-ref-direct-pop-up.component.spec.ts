import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrderRefDirectPopUpComponent } from './order-ref-direct-pop-up.component';

describe('OrderRefDirectPopUpComponent', () => {
  let component: OrderRefDirectPopUpComponent;
  let fixture: ComponentFixture<OrderRefDirectPopUpComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [OrderRefDirectPopUpComponent]
    });
    fixture = TestBed.createComponent(OrderRefDirectPopUpComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
