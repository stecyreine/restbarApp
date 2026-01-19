import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { OrderCardComponent } from './order-card';

describe('OrderCardComponent', () => {
  let component: OrderCardComponent;
  let fixture: ComponentFixture<OrderCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrderCardComponent],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(OrderCardComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('order', {
      id: '1',
      tableNumber: 5,
      itemsCount: 3,
      total: 45.5,
      status: 'pending',
      paymentStatus: 'pending',
      createdAt: new Date(),
    });

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return correct status labels', () => {
    expect(component.getStatusLabel('pending')).toBe('En attente');
    expect(component.getStatusLabel('ready')).toBe('Prête');
  });
});
