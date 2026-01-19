import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  OnInit,
  ApplicationRef,
} from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ApiService } from '../../../../core/services/api.service';
import { AuthService } from '../../../../core/services/auth.service';
import { NotificationService } from '../../../../shared/services/notification.service';
import { Stock, StockType, StaffMember } from '../../../../core/models';
import { AdminLayoutComponent } from '../../components/admin-layout/admin-layout';

@Component({
  selector: 'app-stocks',
  templateUrl: './stocks.html',
  styleUrl: './stocks.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AdminLayoutComponent, ReactiveFormsModule],
})
export class StocksComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly authService = inject(AuthService);
  private readonly notificationService = inject(NotificationService);
  private readonly fb = inject(FormBuilder);
  private readonly appRef = inject(ApplicationRef);

  readonly stocks = signal<Stock[]>([]);
  readonly stockManagers = signal<StaffMember[]>([]);
  readonly isLoading = signal(false);

  // Modal state
  readonly showModal = signal(false);
  readonly editingStock = signal<Stock | null>(null);
  readonly isSubmitting = signal(false);
  readonly showDeleteConfirm = signal(false);
  readonly stockToDelete = signal<Stock | null>(null);

  readonly stockForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    type: ['kitchen' as StockType, [Validators.required]],
    managerId: [''],
  });

  ngOnInit(): void {
    this.loadStocks();
    this.loadStockManagers();
  }

  private loadStocks(): void {
    const user = this.authService.user();
    if (!user) return;

    this.isLoading.set(true);
    this.api
      .get<Stock[]>(`/restaurants/${user.restaurantId}/stocks`)
      .subscribe({
        next: (stocks) => {
          this.stocks.set(stocks);
          this.isLoading.set(false);
        },
        error: () => {
          this.isLoading.set(false);
        },
      });
  }

  private loadStockManagers(): void {
    const user = this.authService.user();
    if (!user) return;

    this.api
      .get<StaffMember[]>(`/restaurants/${user.restaurantId}/staff`)
      .subscribe({
        next: (staff) => {
          // Filter to only show stock managers
          this.stockManagers.set(
            staff.filter((s) => s.role === 'stock_manager' && s.isActive),
          );
          this.appRef.tick();
        },
      });
  }

  // Modal methods
  openAddModal(): void {
    this.editingStock.set(null);
    this.stockForm.reset({ name: '', type: 'kitchen', managerId: '' });
    this.showModal.set(true);
    this.appRef.tick();
  }

  openEditModal(stock: Stock): void {
    this.editingStock.set(stock);
    this.stockForm.patchValue({
      name: stock.name,
      type: stock.type,
      managerId: stock.managerId || '',
    });
    this.showModal.set(true);
    this.appRef.tick();
  }

  closeModal(): void {
    this.showModal.set(false);
    this.editingStock.set(null);
    this.isSubmitting.set(false);
    this.appRef.tick();
  }

  saveStock(): void {
    if (this.stockForm.invalid) {
      this.stockForm.markAllAsTouched();
      return;
    }

    const user = this.authService.user();
    if (!user) return;

    this.isSubmitting.set(true);
    const data = this.stockForm.getRawValue();
    const editing = this.editingStock();

    if (editing) {
      // Update existing stock
      this.api
        .patch<Stock>(
          `/restaurants/${user.restaurantId}/stocks/${editing.id}`,
          data,
        )
        .subscribe({
          next: (updated) => {
            this.stocks.update((stocks) =>
              stocks.map((s) =>
                s.id === editing.id ? { ...s, ...updated } : s,
              ),
            );
            this.closeModal();
            this.notificationService.showSuccess('Stock modifié');
          },
          error: () => {
            this.isSubmitting.set(false);
            this.notificationService.showError(
              'Erreur lors de la modification',
            );
          },
        });
    } else {
      // Create new stock
      this.api
        .post<Stock>(`/restaurants/${user.restaurantId}/stocks`, data)
        .subscribe({
          next: (stock) => {
            this.stocks.update((stocks) => [...stocks, stock]);
            this.closeModal();
            this.notificationService.showSuccess('Stock ajouté');
          },
          error: () => {
            this.isSubmitting.set(false);
            this.notificationService.showError("Erreur lors de l'ajout");
          },
        });
    }
  }

  // Delete confirmation
  confirmDelete(stock: Stock): void {
    this.stockToDelete.set(stock);
    this.showDeleteConfirm.set(true);
    this.appRef.tick();
  }

  cancelDelete(): void {
    this.stockToDelete.set(null);
    this.showDeleteConfirm.set(false);
    this.appRef.tick();
  }

  deleteStock(): void {
    const user = this.authService.user();
    const stock = this.stockToDelete();
    if (!user || !stock) return;

    this.api
      .delete(`/restaurants/${user.restaurantId}/stocks/${stock.id}`)
      .subscribe({
        next: () => {
          this.stocks.update((stocks) =>
            stocks.filter((s) => s.id !== stock.id),
          );
          this.cancelDelete();
          this.notificationService.showSuccess('Stock supprimé');
        },
        error: () => {
          this.notificationService.showError('Erreur lors de la suppression');
        },
      });
  }

  getTypeLabel(type: StockType): string {
    const labels: Record<StockType, string> = {
      kitchen: 'Cuisine',
      bar: 'Bar',
      other: 'Autre',
    };
    return labels[type] || type;
  }

  getTypeIcon(type: StockType): string {
    return `type-${type}`;
  }

  get modalTitle(): string {
    return this.editingStock() ? 'Modifier le stock' : 'Ajouter un stock';
  }
}
