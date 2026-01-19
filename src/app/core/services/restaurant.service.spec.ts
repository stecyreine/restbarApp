import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  provideHttpClientTesting,
  HttpTestingController,
} from '@angular/common/http/testing';
import { RestaurantService } from './restaurant.service';

describe('RestaurantService', () => {
  let service: RestaurantService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        RestaurantService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    service = TestBed.inject(RestaurantService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should have default restaurant name', () => {
    expect(service.restaurantName()).toBe('RestoBar');
  });

  it('should have default logo url', () => {
    expect(service.logoUrl()).toBe('logo.png');
  });

  it('should have default primary color', () => {
    expect(service.primaryColor()).toBe('#c4704f');
  });

  it('should not be loading initially', () => {
    expect(service.isLoading()).toBeFalse();
  });

  it('should have no error initially', () => {
    expect(service.error()).toBeNull();
  });

  it('should clear state correctly', () => {
    service.clear();
    expect(service.restaurant()).toBeNull();
    expect(service.error()).toBeNull();
  });
});
