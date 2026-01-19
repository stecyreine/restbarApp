import { Injectable, signal, computed } from '@angular/core';
import { Product } from '../../../core/models';

export interface CartItem {
  product: Product;
  quantity: number;
  notes?: string;
}

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private readonly _items = signal<CartItem[]>([]);
  private readonly _tableId = signal<string | null>(null);

  readonly items = this._items.asReadonly();
  readonly tableId = this._tableId.asReadonly();

  readonly itemsCount = computed(() =>
    this._items().reduce((sum, item) => sum + item.quantity, 0),
  );

  readonly subtotal = computed(() =>
    this._items().reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0,
    ),
  );

  readonly tax = computed(() => this.subtotal() * 0.1); // 10% TVA

  readonly total = computed(() => this.subtotal() + this.tax());

  setTableId(tableId: string): void {
    this._tableId.set(tableId);
  }

  addItem(product: Product, quantity = 1): void {
    this._items.update((items) => {
      const existing = items.find((i) => i.product.id === product.id);
      if (existing) {
        return items.map((i) =>
          i.product.id === product.id
            ? { ...i, quantity: i.quantity + quantity }
            : i,
        );
      }
      return [...items, { product, quantity }];
    });
  }

  removeItem(productId: string): void {
    this._items.update((items) =>
      items.filter((i) => i.product.id !== productId),
    );
  }

  updateQuantity(productId: string, quantity: number): void {
    if (quantity <= 0) {
      this.removeItem(productId);
      return;
    }

    this._items.update((items) =>
      items.map((i) => (i.product.id === productId ? { ...i, quantity } : i)),
    );
  }

  updateNotes(productId: string, notes: string): void {
    this._items.update((items) =>
      items.map((i) => (i.product.id === productId ? { ...i, notes } : i)),
    );
  }

  clear(): void {
    this._items.set([]);
  }

  getItem(productId: string): CartItem | undefined {
    return this._items().find((i) => i.product.id === productId);
  }
}
