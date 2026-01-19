import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import {
  provideHttpClientTesting,
  HttpTestingController,
} from '@angular/common/http/testing';
import { ApiService } from './api.service';

describe('ApiService', () => {
  let service: ApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        ApiService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    service = TestBed.inject(ApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should make GET request and extract data', () => {
    const mockResponse = {
      success: true,
      data: { id: '1', name: 'Test' },
      timestamp: new Date(),
    };

    service.get<{ id: string; name: string }>('/test').subscribe((data) => {
      expect(data.id).toBe('1');
      expect(data.name).toBe('Test');
    });

    const req = httpMock.expectOne('/api/v1/test');
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should make POST request with body', () => {
    const mockResponse = {
      success: true,
      data: { id: '1' },
      timestamp: new Date(),
    };
    const body = { name: 'Test' };

    service.post<{ id: string }>('/test', body).subscribe((data) => {
      expect(data.id).toBe('1');
    });

    const req = httpMock.expectOne('/api/v1/test');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(body);
    req.flush(mockResponse);
  });

  it('should handle HTTP errors', () => {
    service.get('/test').subscribe({
      error: (error) => {
        expect(error.code).toBe('HTTP_404');
      },
    });

    const req = httpMock.expectOne('/api/v1/test');
    req.flush(
      { message: 'Not found' },
      { status: 404, statusText: 'Not Found' },
    );
  });
});
