import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  OnInit,
  ChangeDetectorRef,
} from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ApiService } from '../../../../core/services/api.service';
import { AuthService } from '../../../../core/services/auth.service';
import { NotificationService } from '../../../../shared/services/notification.service';
import { Product, Category } from '../../../../core/models';
import { AdminLayoutComponent } from '../../components/admin-layout/admin-layout';

@Component({
  selector: 'app-products',
  templateUrl: './products.html',
  styleUrl: './products.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe, ReactiveFormsModule, AdminLayoutComponent],
})
export class ProductsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService);
  private readonly authService = inject(AuthService);
  private readonly notificationService = inject(NotificationService);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly products = signal<Product[]>([]);
  readonly categories = signal<Category[]>([]);
  readonly isLoading = signal(false);
  readonly showModal = signal(false);
  readonly editingProduct = signal<Product | null>(null);
  readonly isSubmitting = signal(false);
  readonly showDeleteConfirm = signal(false);
  readonly productToDelete = signal<Product | null>(null);
  readonly filterCategory = signal<string>('all');

  readonly productForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    description: [''],
    price: [0, [Validators.required, Validators.min(0.01)]],
    categoryId: ['', [Validators.required]],
    stockId: ['stock-001'],
    available: [true],
    preparationTime: [0, [Validators.min(0)]],
    allergens: [''],
    isPopular: [false],
  });

  ngOnInit(): void {
    this.loadProducts();
    this.loadCategories();
  }

  private loadProducts(): void {
    const user = this.authService.user();
    if (!user) return;

    this.isLoading.set(true);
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

  private loadCategories(): void {
    const user = this.authService.user();
    if (!user) return;

    this.api
      .get<Category[]>(`/restaurants/${user.restaurantId}/categories`)
      .subscribe({
        next: (categories) => this.categories.set(categories),
      });
  }

  get filteredProducts(): Product[] {
    const filter = this.filterCategory();
    if (filter === 'all') return this.products();
    return this.products().filter((p) => p.categoryId === filter);
  }

  openAddModal(): void {
    this.editingProduct.set(null);
    this.productForm.reset({
      name: '',
      description: '',
      price: 0,
      categoryId: '',
      stockId: 'stock-001',
      available: true,
      preparationTime: 0,
      allergens: '',
      isPopular: false,
    });
    this.showModal.set(true);
    this.cdr.markForCheck();
  }

  openEditModal(product: Product): void {
    this.editingProduct.set(product);
    this.productForm.patchValue({
      name: product.name,
      description: product.description || '',
      price: product.price,
      categoryId: product.categoryId,
      stockId: product.stockId || 'stock-001',
      available: product.available,
      preparationTime: product.preparationTime || 0,
      allergens: product.allergens?.join(', ') || '',
      isPopular: product.isPopular || false,
    });
    this.showModal.set(true);
    this.cdr.markForCheck();
  }

  closeModal(): void {
    this.showModal.set(false);
    this.editingProduct.set(null);
    this.isSubmitting.set(false);
    this.cdr.markForCheck();
  }

  saveProduct(): void {
    const user = this.authService.user();
    if (!user || this.productForm.invalid) return;

    this.isSubmitting.set(true);
    const formValue = this.productForm.getRawValue();
    const productData = {
      ...formValue,
      allergens: formValue.allergens
        ? formValue.allergens.split(',').map((a) => a.trim())
        : [],
    };

    const editing = this.editingProduct();

    if (editing) {
      this.api
        .patch<Product>(
          `/restaurants/${user.restaurantId}/products/${editing.id}`,
          productData,
        )
        .subscribe({
          next: (updated) => {
            this.products.update((products) =>
              products.map((p) =>
                p.id === editing.id ? { ...p, ...updated } : p,
              ),
            );
            this.closeModal();
            this.notificationService.showSuccess('Produit modifié');
          },
          error: () => {
            this.isSubmitting.set(false);
            this.notificationService.showError(
              'Erreur lors de la modification',
            );
          },
        });
    } else {
      this.api
        .post<Product>(
          `/restaurants/${user.restaurantId}/products`,
          productData,
        )
        .subscribe({
          next: (product) => {
            this.products.update((products) => [...products, product]);
            this.closeModal();
            this.notificationService.showSuccess('Produit ajouté');
          },
          error: () => {
            this.isSubmitting.set(false);
            this.notificationService.showError("Erreur lors de l'ajout");
          },
        });
    }
  }

  confirmDelete(product: Product): void {
    this.productToDelete.set(product);
    this.showDeleteConfirm.set(true);
    this.cdr.markForCheck();
  }

  cancelDelete(): void {
    this.productToDelete.set(null);
    this.showDeleteConfirm.set(false);
    this.cdr.markForCheck();
  }

  deleteProduct(): void {
    const user = this.authService.user();
    const product = this.productToDelete();
    if (!user || !product) return;

    this.api
      .delete(`/restaurants/${user.restaurantId}/products/${product.id}`)
      .subscribe({
        next: () => {
          this.products.update((products) =>
            products.filter((p) => p.id !== product.id),
          );
          this.cancelDelete();
          this.notificationService.showSuccess('Produit supprimé');
        },
        error: () => {
          this.notificationService.showError('Erreur lors de la suppression');
        },
      });
  }

  toggleAvailability(product: Product): void {
    const user = this.authService.user();
    if (!user) return;

    this.api
      .patch<Product>(
        `/restaurants/${user.restaurantId}/products/${product.id}`,
        {
          available: !product.available,
        },
      )
      .subscribe({
        next: () => {
          this.products.update((products) =>
            products.map((p) =>
              p.id === product.id ? { ...p, available: !p.available } : p,
            ),
          );
          this.notificationService.showSuccess(
            product.available ? 'Produit désactivé' : 'Produit activé',
          );
        },
        error: () => {
          this.notificationService.showError('Erreur lors de la mise à jour');
        },
      });
  }

  getCategoryName(categoryId: string): string {
    return (
      this.categories().find((c) => c.id === categoryId)?.name ||
      'Non catégorisé'
    );
  }
}
