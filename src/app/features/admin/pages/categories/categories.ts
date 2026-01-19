import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  OnInit,
  ChangeDetectorRef,
} from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ApiService } from '../../../../core/services/api.service';
import { AuthService } from '../../../../core/services/auth.service';
import { NotificationService } from '../../../../shared/services/notification.service';
import type { Category, Stock } from '../../../../core/models';
import { AdminLayoutComponent } from '../../components/admin-layout/admin-layout';

@Component({
  selector: 'app-categories',
  templateUrl: './categories.html',
  styleUrl: './categories.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, AdminLayoutComponent],
})
export class CategoriesComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService);
  private readonly authService = inject(AuthService);
  private readonly notificationService = inject(NotificationService);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly categories = signal<Category[]>([]);
  readonly stocks = signal<Stock[]>([]);
  readonly isLoading = signal(false);
  readonly showModal = signal(false);
  readonly editingCategory = signal<Category | null>(null);
  readonly isSubmitting = signal(false);
  readonly showDeleteConfirm = signal(false);
  readonly categoryToDelete = signal<Category | null>(null);

  readonly categoryForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    description: [''],
    icon: [''],
    sortOrder: [0, [Validators.min(0)]],
    stockId: [''],
  });

  ngOnInit(): void {
    this.loadCategories();
    this.loadStocks();
  }

  private loadCategories(): void {
    const user = this.authService.user();
    if (!user) return;

    this.isLoading.set(true);
    this.api
      .get<Category[]>(`/restaurants/${user.restaurantId}/categories`)
      .subscribe({
        next: (categories) => {
          this.categories.set(categories);
          this.isLoading.set(false);
        },
        error: () => this.isLoading.set(false),
      });
  }

  private loadStocks(): void {
    const user = this.authService.user();
    if (!user) return;

    this.api
      .get<Stock[]>(`/restaurants/${user.restaurantId}/stocks`)
      .subscribe({
        next: (stocks) => {
          this.stocks.set(stocks);
          this.cdr.markForCheck();
        },
      });
  }

  openAddModal(): void {
    this.editingCategory.set(null);
    this.categoryForm.reset({
      name: '',
      description: '',
      icon: '',
      sortOrder: 0,
      stockId: '',
    });
    this.showModal.set(true);
    this.cdr.markForCheck();
  }

  openEditModal(category: Category): void {
    this.editingCategory.set(category);
    this.categoryForm.patchValue({
      name: category.name,
      description: category.description || '',
      icon: category.icon || '',
      sortOrder: category.sortOrder || 0,
      stockId: category.stockId || '',
    });
    this.showModal.set(true);
    this.cdr.markForCheck();
  }

  closeModal(): void {
    this.showModal.set(false);
    this.editingCategory.set(null);
    this.isSubmitting.set(false);
    this.cdr.markForCheck();
  }

  saveCategory(): void {
    const user = this.authService.user();
    if (!user || this.categoryForm.invalid) return;

    this.isSubmitting.set(true);
    const formValue = this.categoryForm.getRawValue();
    const editing = this.editingCategory();

    if (editing) {
      this.api
        .patch<Category>(
          `/restaurants/${user.restaurantId}/categories/${editing.id}`,
          formValue,
        )
        .subscribe({
          next: (updated) => {
            this.categories.update((categories) =>
              categories.map((c) =>
                c.id === editing.id ? { ...c, ...updated } : c,
              ),
            );
            this.closeModal();
            this.notificationService.showSuccess('Catégorie modifiée');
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
        .post<Category>(
          `/restaurants/${user.restaurantId}/categories`,
          formValue,
        )
        .subscribe({
          next: (category) => {
            this.categories.update((categories) => [...categories, category]);
            this.closeModal();
            this.notificationService.showSuccess('Catégorie ajoutée');
          },
          error: () => {
            this.isSubmitting.set(false);
            this.notificationService.showError("Erreur lors de l'ajout");
          },
        });
    }
  }

  confirmDelete(category: Category): void {
    this.categoryToDelete.set(category);
    this.showDeleteConfirm.set(true);
    this.cdr.markForCheck();
  }

  cancelDelete(): void {
    this.categoryToDelete.set(null);
    this.showDeleteConfirm.set(false);
    this.cdr.markForCheck();
  }

  deleteCategory(): void {
    const user = this.authService.user();
    const category = this.categoryToDelete();
    if (!user || !category) return;

    this.api
      .delete(`/restaurants/${user.restaurantId}/categories/${category.id}`)
      .subscribe({
        next: () => {
          this.categories.update((categories) =>
            categories.filter((c) => c.id !== category.id),
          );
          this.cancelDelete();
          this.notificationService.showSuccess('Catégorie supprimée');
        },
        error: () => {
          this.notificationService.showError('Erreur lors de la suppression');
        },
      });
  }
}
