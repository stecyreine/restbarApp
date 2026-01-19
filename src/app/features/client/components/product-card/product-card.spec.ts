import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { ProductCardComponent } from './product-card';

describe('ProductCardComponent', () => {
  let component: ProductCardComponent;
  let fixture: ComponentFixture<ProductCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductCardComponent],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductCardComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('product', {
      id: '1',
      name: 'Test Product',
      description: 'Description',
      price: 12.5,
      categoryId: 'cat1',
      stockId: 'stock1',
      available: true,
      isPopular: false,
      restaurantId: 'rest1',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit addToCart on button click', () => {
    const spy = spyOn(component.addToCart, 'emit');
    component.onAddClick();
    expect(spy).toHaveBeenCalled();
  });
});
