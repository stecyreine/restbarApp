import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CartService, CartItem } from '../../services/cart.service';
import { ClientLayoutComponent } from '../../components/client-layout/client-layout';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.html',
  styleUrl: './cart.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, DecimalPipe, FormsModule, ClientLayoutComponent],
})
export class CartComponent {
  private readonly router = inject(Router);
  readonly cartService = inject(CartService);

  readonly items = this.cartService.items;
  readonly tableId = this.cartService.tableId;
  readonly subtotal = this.cartService.subtotal;
  readonly tax = this.cartService.tax;
  readonly total = this.cartService.total;

  readonly expandedNotes = signal<Set<string>>(new Set());

  updateQuantity(productId: string, change: number): void {
    const item = this.cartService.getItem(productId);
    if (item) {
      this.cartService.updateQuantity(productId, item.quantity + change);
    }
  }

  removeItem(productId: string): void {
    this.cartService.removeItem(productId);
  }

  toggleNotes(productId: string): void {
    this.expandedNotes.update((set) => {
      const newSet = new Set(set);
      if (newSet.has(productId)) {
        newSet.delete(productId);
      } else {
        newSet.add(productId);
      }
      return newSet;
    });
  }

  isNotesExpanded(productId: string): boolean {
    return this.expandedNotes().has(productId);
  }

  updateNotes(productId: string, notes: string): void {
    this.cartService.updateNotes(productId, notes);
  }

  hasNotes(item: CartItem): boolean {
    return !!item.notes && item.notes.trim().length > 0;
  }

  proceedToCheckout(): void {
    this.router.navigate(['/table', this.tableId(), 'checkout']);
  }
}
