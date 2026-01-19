import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ManualOrderComponent } from './manual-order';

describe('ManualOrderComponent', () => {
  let component: ManualOrderComponent;
  let fixture: ComponentFixture<ManualOrderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ManualOrderComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ManualOrderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have empty cart initially', () => {
    expect(component.cart().length).toBe(0);
    expect(component.cartTotal).toBe(0);
  });
});
