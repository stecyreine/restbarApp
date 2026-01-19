import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoaderComponent } from './loader';

describe('LoaderComponent', () => {
  let component: LoaderComponent;
  let fixture: ComponentFixture<LoaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoaderComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LoaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have md size by default', () => {
    expect(component.size()).toBe('md');
  });

  it('should have no message by default', () => {
    expect(component.message()).toBeNull();
  });
});
