import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  OnInit,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ApiService } from '../../../../core/services/api.service';
import { Bill } from '../../../../core/models';
import { ClientLayoutComponent } from '../../components/client-layout/client-layout';

@Component({
  selector: 'app-bill',
  templateUrl: './bill.html',
  styleUrl: './bill.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, DecimalPipe, ClientLayoutComponent],
})
export class BillComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(ApiService);

  readonly bill = signal<Bill | null>(null);
  readonly isLoading = signal(false);

  ngOnInit(): void {
    const tableId = this.route.snapshot.params['tableId'];
    if (tableId) {
      this.loadBill(tableId);
    }
  }

  private loadBill(tableId: string): void {
    this.isLoading.set(true);
    this.api.get<Bill>(`/tables/${tableId}/bill`).subscribe({
      next: (bill) => {
        this.bill.set(bill);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      },
    });
  }

  requestPayment(): void {
    // Notify waiter for payment
    const tableId = this.route.snapshot.params['tableId'];
    this.api.post(`/tables/${tableId}/request-payment`, {}).subscribe();
  }
}
