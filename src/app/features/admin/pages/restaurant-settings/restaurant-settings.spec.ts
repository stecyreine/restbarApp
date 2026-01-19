import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { RestaurantSettingsComponent } from './restaurant-settings';

describe('RestaurantSettingsComponent', () => {
  let component: RestaurantSettingsComponent;
  let fixture: ComponentFixture<RestaurantSettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RestaurantSettingsComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RestaurantSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have invalid form when name is empty', () => {
    component.settingsForm.patchValue({ name: '' });
    expect(component.settingsForm.invalid).toBeTrue();
  });

  it('should have valid form with required fields', () => {
    component.settingsForm.patchValue({
      name: 'Test Restaurant',
      primaryColor: '#ff0000',
      currency: 'EUR',
      timezone: 'Europe/Paris',
    });
    expect(component.settingsForm.valid).toBeTrue();
  });
});
