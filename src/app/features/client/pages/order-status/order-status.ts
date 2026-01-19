import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  OnInit,
  OnDestroy,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { Subscription, interval } from 'rxjs';
import { ApiService } from '../../../../core/services/api.service';
import { Order, OrderStatus } from '../../../../core/models';
import { ClientLayoutComponent } from '../../components/client-layout/client-layout';

const POLLING_INTERVAL = 10000; // 10 seconds - more frequent for client tracking

@Component({
  selector: 'app-order-status',
  templateUrl: './order-status.html',
  styleUrl: './order-status.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, RouterLink, ClientLayoutComponent],
})
export class OrderStatusComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly api = inject(ApiService);
  private pollingSubscription?: Subscription;

  readonly tableId = signal<string>('');
  readonly order = signal<Order | null>(null);
  readonly isLoading = signal(false);

  readonly statusSteps: { status: OrderStatus; label: string; icon: string }[] =
    [
      { status: 'pending', label: 'Commande reçue', icon: '📝' },
      { status: 'preparing', label: 'En préparation', icon: '👨‍🍳' },
      { status: 'ready', label: 'Prête à servir', icon: '✅' },
      { status: 'served', label: 'Servie', icon: '🍽️' },
    ];

  ngOnInit(): void {
    const tableId = this.route.snapshot.params['tableId'];
    const orderId = this.route.snapshot.params['orderId'];
    this.tableId.set(tableId);

    if (orderId) {
      this.loadOrder(orderId);
      this.startPolling(orderId);
    }
  }

  ngOnDestroy(): void {
    this.stopPolling();
  }

  private loadOrder(orderId: string): void {
    this.isLoading.set(true);
    this.api.get<Order>(`/orders/${orderId}`).subscribe({
      next: (order) => {
        this.order.set(order);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
        this.router.navigate(['/table', this.tableId(), 'menu']);
      },
    });
  }

  private startPolling(orderId: string): void {
    this.pollingSubscription = interval(POLLING_INTERVAL).subscribe(() => {
      this.api.get<Order>(`/orders/${orderId}`).subscribe({
        next: (order) => {
          this.order.set(order);
          // Stop polling if order is served or cancelled
          if (order.status === 'served' || order.status === 'cancelled') {
            this.stopPolling();
          }
        },
      });
    });
  }

  private stopPolling(): void {
    this.pollingSubscription?.unsubscribe();
  }

  getStepIndex(): number {
    const order = this.order();
    if (!order || order.status === 'cancelled') return -1;
    return this.statusSteps.findIndex((s) => s.status === order.status);
  }

  isStepActive(stepIndex: number): boolean {
    const currentIndex = this.getStepIndex();
    return stepIndex <= currentIndex;
  }

  isStepCurrent(stepIndex: number): boolean {
    const currentIndex = this.getStepIndex();
    return stepIndex === currentIndex;
  }

  getStatusMessage(): string {
    const order = this.order();
    if (!order) return '';

    switch (order.status) {
      case 'pending':
        return 'Votre commande a été reçue et sera bientôt préparée.';
      case 'preparing':
        return 'Nos cuisiniers préparent votre commande avec soin.';
      case 'ready':
        return 'Votre commande est prête ! Un serveur arrive.';
      case 'served':
        return 'Bon appétit ! Votre commande a été servie.';
      case 'cancelled':
        return 'Cette commande a été annulée.';
      default:
        return '';
    }
  }

  goToMenu(): void {
    this.router.navigate(['/table', this.tableId(), 'menu']);
  }

  goToBill(): void {
    this.router.navigate(['/table', this.tableId(), 'bill']);
  }
}
