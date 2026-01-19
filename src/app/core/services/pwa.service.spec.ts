import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { PwaService } from './pwa.service';

describe('PwaService', () => {
  let service: PwaService;
  let documentMock: Document;

  beforeEach(() => {
    documentMock = document;

    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        PwaService,
        { provide: DOCUMENT, useValue: documentMock },
      ],
    });

    service = TestBed.inject(PwaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should initialize with canInstall as false', () => {
    expect(service.canInstall()).toBeFalse();
  });

  it('should update primary color CSS variable', () => {
    const testColor = '#ff5500';
    service.updatePrimaryColor(testColor);

    const computedColor = getComputedStyle(document.documentElement)
      .getPropertyValue('--color-primary')
      .trim();

    expect(computedColor).toBe(testColor);
  });

  it('should handle empty color gracefully', () => {
    expect(() => service.updatePrimaryColor('')).not.toThrow();
  });
});
