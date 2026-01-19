import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  OnInit,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { ApiService } from '../../../../core/services/api.service';
import { RestaurantService } from '../../../../core/services/restaurant.service';
import { Product, Category } from '../../../../core/models';
import { CartService } from '../../services/cart.service';
import { ClientLayoutComponent } from '../../components/client-layout/client-layout';
import { ProductCardComponent } from '../../components/product-card/product-card';

@Component({
  selector: 'app-menu',
  templateUrl: './menu.html',
  styleUrl: './menu.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe, ClientLayoutComponent, ProductCardComponent],
})
export class MenuComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(ApiService);
  private readonly restaurantService = inject(RestaurantService);
  private readonly cartService = inject(CartService);

  readonly categories = signal<Category[]>([]);
  readonly products = signal<Product[]>([]);
  readonly activeCategory = signal<string | null>(null);
  readonly isLoading = signal(false);

  ngOnInit(): void {
    const tableId = this.route.snapshot.params['tableId'];
    if (tableId) {
      this.cartService.setTableId(tableId);
      this.loadRestaurantAndMenu(tableId);
    }
  }

  private loadRestaurantAndMenu(tableId: string): void {
    this.isLoading.set(true);

    this.restaurantService.loadRestaurantByTable(tableId).subscribe({
      next: (restaurant) => {
        this.loadMenu(restaurant.id);
      },
      error: () => {
        this.isLoading.set(false);
      },
    });
  }

  private loadMenu(restaurantId: string): void {
    this.api
      .get<Category[]>(`/restaurants/${restaurantId}/categories`)
      .subscribe({
        next: (categories) => {
          this.categories.set(categories.filter((c) => c.isActive));
          if (categories.length > 0) {
            this.activeCategory.set(categories[0].id);
          }
        },
      });

    this.api.get<Product[]>(`/restaurants/${restaurantId}/products`).subscribe({
      next: (products) => {
        this.products.set(products.filter((p) => p.available));
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      },
    });
  }

  selectCategory(categoryId: string): void {
    this.activeCategory.set(categoryId);
  }

  get filteredProducts(): Product[] {
    const categoryId = this.activeCategory();
    if (!categoryId) return this.products();
    return this.products().filter((p) => p.categoryId === categoryId);
  }

  addToCart(product: Product): void {
    this.cartService.addItem(product);
  }

  getCartQuantity(productId: string): number {
    return this.cartService.getItem(productId)?.quantity ?? 0;
  }
}
