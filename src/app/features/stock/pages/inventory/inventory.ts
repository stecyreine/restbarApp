import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  OnInit,
} from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ApiService } from '../../../../core/services/api.service';
import { NotificationService } from '../../../../shared/services/notification.service';
import { StockItem, LowStockAlert } from '../../../../core/models';
import { StockLayoutComponent } from '../../components/stock-layout/stock-layout';

@Component({
  selector: 'app-inventory',
  templateUrl: './inventory.html',
  styleUrl: './inventory.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [StockLayoutComponent, ReactiveFormsModule],
})
export class InventoryComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService);
  private readonly notificationService = inject(NotificationService);

  readonly items = signal<StockItem[]>([]);
  readonly alerts = signal<LowStockAlert[]>([]);
  readonly isLoading = signal(false);
  readonly showRestockModal = signal(false);
  readonly selectedItem = signal<StockItem | null>(null);
  readonly isSubmitting = signal(false);

  readonly restockForm = this.fb.nonNullable.group({
    quantity: [0, [Validators.required, Validators.min(1)]],
    notes: [''],
  });

  ngOnInit(): void {
    this.loadInventory();
  }

  private loadInventory(): void {
    this.isLoading.set(true);

    this.api.get<LowStockAlert[]>(`/stocks/my/alerts`).subscribe({
      next: (alerts) => this.alerts.set(alerts),
    });

    this.api.get<StockItem[]>(`/stocks/my/items`).subscribe({
      next: (items) => {
        this.items.set(items);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false),
    });
  }

  isLowStock(item: StockItem): boolean {
    return item.quantity <= item.minQuantity;
  }

  // Quick quantity update
  adjustQuantity(item: StockItem, delta: number): void {
    const newQty = Math.max(0, item.quantity + delta);
    this.updateItemQuantity(item, newQty);
  }

  private updateItemQuantity(item: StockItem, newQuantity: number): void {
    this.api
      .patch(`/stocks/my/items/${item.id}`, { quantity: newQuantity })
      .subscribe({
        next: () => {
          this.items.update((items) =>
            items.map((i) =>
              i.id === item.id ? { ...i, quantity: newQuantity } : i,
            ),
          );
          this.notificationService.showSuccess('Quantité mise à jour');
        },
        error: () => {
          this.notificationService.showError('Erreur lors de la mise à jour');
        },
      });
  }

  // Restock modal
  openRestockModal(item: StockItem): void {
    this.selectedItem.set(item);
    this.restockForm.reset({ quantity: 0, notes: '' });
    this.showRestockModal.set(true);
  }

  closeRestockModal(): void {
    this.selectedItem.set(null);
    this.showRestockModal.set(false);
    this.isSubmitting.set(false);
  }

  submitRestock(): void {
    const item = this.selectedItem();
    if (!item || this.restockForm.invalid) return;

    this.isSubmitting.set(true);
    const formValue = this.restockForm.getRawValue();
    const newQuantity = item.quantity + formValue.quantity;

    this.api
      .post(`/stocks/my/items/${item.id}/restock`, {
        quantity: formValue.quantity,
        notes: formValue.notes,
      })
      .subscribe({
        next: () => {
          this.items.update((items) =>
            items.map((i) =>
              i.id === item.id
                ? { ...i, quantity: newQuantity, lastRestocked: new Date() }
                : i,
            ),
          );
          // Also update alerts
          this.alerts.update((alerts) =>
            alerts.filter(
              (a) =>
                a.stockItemId !== item.id || newQuantity <= item.minQuantity,
            ),
          );
          this.closeRestockModal();
          this.notificationService.showSuccess(
            `+${formValue.quantity} ${item.unit} ajoutés`,
          );
        },
        error: () => {
          this.isSubmitting.set(false);
          this.notificationService.showError(
            'Erreur lors du réapprovisionnement',
          );
        },
      });
  }
}
