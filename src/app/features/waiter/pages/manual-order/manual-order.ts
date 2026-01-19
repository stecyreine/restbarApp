import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  OnInit,
} from '@angular/core';
import { Router } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { ApiService } from '../../../../core/services/api.service';
import { AuthService } from '../../../../core/services/auth.service';
import { NotificationService } from '../../../../shared/services/notification.service';
import {
  Table,
  Product,
  Category,
  CreateOrderRequest,
} from '../../../../core/models';
import { WaiterLayoutComponent } from '../../components/waiter-layout/waiter-layout';

interface CartItem {
  product: Product;
  quantity: number;
}

@Component({
  selector: 'app-manual-order',
  templateUrl: './manual-order.html',
  styleUrl: './manual-order.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe, WaiterLayoutComponent],
})
export class ManualOrderComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly api = inject(ApiService);
  private readonly authService = inject(AuthService);
  private readonly notificationService = inject(NotificationService);

  readonly tables = signal<Table[]>([]);
  readonly categories = signal<Category[]>([]);
  readonly products = signal<Product[]>([]);
  readonly cart = signal<CartItem[]>([]);
  readonly selectedTable = signal<Table | null>(null);
  readonly activeCategory = signal<string | null>(null);
  readonly isLoading = signal(false);
  readonly isSubmitting = signal(false);

  ngOnInit(): void {
    this.loadData();
  }

  private loadData(): void {
    const user = this.authService.user();
    if (!user) return;

    this.isLoading.set(true);

    this.api
      .get<Table[]>(`/restaurants/${user.restaurantId}/tables`)
      .subscribe({
        next: (tables) =>
          this.tables.set(
            tables.filter(
              (t) => t.status === 'available' || t.status === 'occupied',
            ),
          ),
      });

    this.api
      .get<Category[]>(`/restaurants/${user.restaurantId}/categories`)
      .subscribe({
        next: (categories) => {
          this.categories.set(categories);
          if (categories.length > 0) {
            this.activeCategory.set(categories[0].id);
          }
        },
      });

    this.api
      .get<Product[]>(`/restaurants/${user.restaurantId}/products`)
      .subscribe({
        next: (products) => {
          this.products.set(products);
          this.isLoading.set(false);
        },
        error: () => this.isLoading.set(false),
      });
  }

  selectTable(table: Table): void {
    this.selectedTable.set(table);
  }

  selectCategory(categoryId: string): void {
    this.activeCategory.set(categoryId);
  }

  get filteredProducts(): Product[] {
    const categoryId = this.activeCategory();
    if (!categoryId) return this.products();
    return this.products().filter(
      (p) => p.categoryId === categoryId && p.available,
    );
  }

  addToCart(product: Product): void {
    this.cart.update((items) => {
      const existing = items.find((i) => i.product.id === product.id);
      if (existing) {
        return items.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i,
        );
      }
      return [...items, { product, quantity: 1 }];
    });
  }

  removeFromCart(productId: string): void {
    this.cart.update((items) => {
      const existing = items.find((i) => i.product.id === productId);
      if (existing && existing.quantity > 1) {
        return items.map((i) =>
          i.product.id === productId ? { ...i, quantity: i.quantity - 1 } : i,
        );
      }
      return items.filter((i) => i.product.id !== productId);
    });
  }

  get cartTotal(): number {
    return this.cart().reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0,
    );
  }

  get cartItemsCount(): number {
    return this.cart().reduce((sum, item) => sum + item.quantity, 0);
  }

  submitOrder(): void {
    const table = this.selectedTable();
    const user = this.authService.user();
    if (!table || !user || this.cart().length === 0) return;

    this.isSubmitting.set(true);

    const request: CreateOrderRequest = {
      tableId: table.id,
      items: this.cart().map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
      })),
    };

    this.api
      .post(`/restaurants/${user.restaurantId}/orders`, request)
      .subscribe({
        next: () => {
          this.isSubmitting.set(false);
          this.notificationService.showSuccess('Commande créée');
          this.router.navigate(['/waiter/orders']);
        },
        error: () => {
          this.isSubmitting.set(false);
          this.notificationService.showError('Erreur lors de la création');
        },
      });
  }
}
