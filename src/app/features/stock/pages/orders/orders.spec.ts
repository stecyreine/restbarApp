import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { StockOrdersComponent } from './orders';

describe('StockOrdersComponent', () => {
  let component: StockOrdersComponent;
  let fixture: ComponentFixture<StockOrdersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StockOrdersComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(StockOrdersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have pending as default filter', () => {
    expect(component.activeFilter()).toBe('pending');
  });
});
