import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  OnInit,
  computed,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ApiService } from '../../../../core/services/api.service';
import { AuthService } from '../../../../core/services/auth.service';
import { NotificationService } from '../../../../shared/services/notification.service';
import { Order, PaymentMethod } from '../../../../core/models';
import { WaiterLayoutComponent } from '../../components/waiter-layout/waiter-layout';

@Component({
  selector: 'app-payment',
  templateUrl: './payment.html',
  styleUrl: './payment.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, DecimalPipe, ReactiveFormsModule, WaiterLayoutComponent],
})
export class PaymentComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly api = inject(ApiService);
  private readonly authService = inject(AuthService);
  private readonly notificationService = inject(NotificationService);

  readonly order = signal<Order | null>(null);
  readonly isLoading = signal(false);
  readonly isProcessing = signal(false);
  readonly paymentSuccess = signal(false);

  readonly paymentMethods: {
    value: PaymentMethod;
    label: string;
    icon: string;
  }[] = [
    { value: 'cash', label: 'Espèces', icon: '💵' },
    { value: 'card', label: 'Carte bancaire', icon: '💳' },
    { value: 'online', label: 'Paiement en ligne', icon: '📱' },
  ];

  readonly paymentForm = this.fb.nonNullable.group({
    method: ['cash' as PaymentMethod, [Validators.required]],
    amountReceived: [0, [Validators.required, Validators.min(0)]],
    tip: [0, [Validators.min(0)]],
  });

  readonly changeToGive = computed(() => {
    const order = this.order();
    const received = this.paymentForm.controls.amountReceived.value;
    const tip = this.paymentForm.controls.tip.value;
    if (!order) return 0;
    const totalDue = order.total + tip;
    return Math.max(0, received - totalDue);
  });

  ngOnInit(): void {
    const orderId = this.route.snapshot.params['id'];
    if (orderId) {
      this.loadOrder(orderId);
    }
  }

  private loadOrder(orderId: string): void {
    const user = this.authService.user();
    if (!user) return;

    this.isLoading.set(true);
    this.api
      .get<Order>(`/restaurants/${user.restaurantId}/orders/${orderId}`)
      .subscribe({
        next: (order) => {
          this.order.set(order);
          this.paymentForm.controls.amountReceived.setValue(order.total);
          this.isLoading.set(false);
        },
        error: () => {
          this.isLoading.set(false);
          this.notificationService.showError('Commande non trouvée');
          this.router.navigate(['/waiter/orders']);
        },
      });
  }

  selectMethod(method: PaymentMethod): void {
    this.paymentForm.controls.method.setValue(method);
    // For card/online, received amount equals total
    if (method !== 'cash') {
      const order = this.order();
      if (order) {
        this.paymentForm.controls.amountReceived.setValue(
          order.total + this.paymentForm.controls.tip.value,
        );
      }
    }
  }

  processPayment(): void {
    const order = this.order();
    if (!order || this.paymentForm.invalid) return;

    const formValue = this.paymentForm.getRawValue();
    const totalDue = order.total + formValue.tip;

    // Validate received amount for cash
    if (formValue.method === 'cash' && formValue.amountReceived < totalDue) {
      this.notificationService.showError('Montant reçu insuffisant');
      return;
    }

    this.isProcessing.set(true);

    this.api
      .post(`/orders/${order.id}/payment`, {
        method: formValue.method,
        amount: order.total,
        tip: formValue.tip,
      })
      .subscribe({
        next: () => {
          this.isProcessing.set(false);
          this.paymentSuccess.set(true);
          this.notificationService.showSuccess('Paiement enregistré');
        },
        error: () => {
          this.isProcessing.set(false);
          this.notificationService.showError('Erreur lors du paiement');
        },
      });
  }

  goBack(): void {
    const order = this.order();
    if (order) {
      this.router.navigate(['/waiter/orders', order.id]);
    } else {
      this.router.navigate(['/waiter/orders']);
    }
  }

  goToOrders(): void {
    this.router.navigate(['/waiter/orders']);
  }

  getMethodLabel(method: PaymentMethod): string {
    return this.paymentMethods.find((m) => m.value === method)?.label ?? method;
  }
}
