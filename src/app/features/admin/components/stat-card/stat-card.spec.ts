import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { StatCardComponent } from './stat-card';

describe('StatCardComponent', () => {
  let component: StatCardComponent;
  let fixture: ComponentFixture<StatCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StatCardComponent],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(StatCardComponent);
    component = fixture.componentInstance;

    // Set required inputs
    fixture.componentRef.setInput('title', 'Test Stat');
    fixture.componentRef.setInput('value', 42);

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display formatted value', () => {
    expect(component.formattedValue()).toBe('42');
  });

  it('should format currency values', () => {
    fixture.componentRef.setInput('isCurrency', true);
    fixture.componentRef.setInput('value', 123.45);
    fixture.detectChanges();

    expect(component.formattedValue()).toBe('123.45 €');
  });

  it('should have correct color class', () => {
    fixture.componentRef.setInput('color', 'success');
    fixture.detectChanges();

    expect(component.colorClass()).toBe('stat-card--success');
  });
});
