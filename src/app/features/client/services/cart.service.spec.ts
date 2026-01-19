import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { CartService } from './cart.service';
import { Product } from '../../../core/models';

describe('CartService', () => {
  let service: CartService;

  const mockProduct: Product = {
    id: '1',
    name: 'Test Product',
    description: 'Test description',
    price: 10.0,
    categoryId: 'cat1',
    stockId: 'stock1',
    available: true,
    isPopular: false,
    restaurantId: 'rest1',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), CartService],
    });
    service = TestBed.inject(CartService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should have empty cart initially', () => {
    expect(service.items().length).toBe(0);
    expect(service.itemsCount()).toBe(0);
    expect(service.total()).toBe(0);
  });

  it('should add item to cart', () => {
    service.addItem(mockProduct);
    expect(service.items().length).toBe(1);
    expect(service.itemsCount()).toBe(1);
  });

  it('should increase quantity for existing item', () => {
    service.addItem(mockProduct);
    service.addItem(mockProduct);
    expect(service.items().length).toBe(1);
    expect(service.itemsCount()).toBe(2);
  });

  it('should remove item from cart', () => {
    service.addItem(mockProduct);
    service.removeItem(mockProduct.id);
    expect(service.items().length).toBe(0);
  });

  it('should calculate subtotal correctly', () => {
    service.addItem(mockProduct, 2);
    expect(service.subtotal()).toBe(20.0);
  });

  it('should clear cart', () => {
    service.addItem(mockProduct);
    service.clear();
    expect(service.items().length).toBe(0);
  });
});
