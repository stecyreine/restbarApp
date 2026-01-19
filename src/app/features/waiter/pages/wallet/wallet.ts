import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  OnInit,
} from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ApiService } from '../../../../core/services/api.service';
import { AuthService } from '../../../../core/services/auth.service';
import { WalletSummary } from '../../../../core/models';
import { WaiterLayoutComponent } from '../../components/waiter-layout/waiter-layout';

@Component({
  selector: 'app-wallet',
  templateUrl: './wallet.html',
  styleUrl: './wallet.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, DecimalPipe, WaiterLayoutComponent],
})
export class WalletComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly authService = inject(AuthService);

  readonly walletSummary = signal<WalletSummary | null>(null);
  readonly isLoading = signal(false);

  ngOnInit(): void {
    this.loadWallet();
  }

  private loadWallet(): void {
    const user = this.authService.user();
    if (!user) return;

    this.isLoading.set(true);
    this.api.get<WalletSummary>(`/waiters/${user.id}/wallet`).subscribe({
      next: (summary) => {
        this.walletSummary.set(summary);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      },
    });
  }

  getTransactionIcon(type: string): string {
    const icons: Record<string, string> = {
      tip: '💰',
      collection: '💵',
      withdrawal: '📤',
      adjustment: '⚙️',
    };
    return icons[type] || '📋';
  }

  getTransactionLabel(type: string): string {
    const labels: Record<string, string> = {
      tip: 'Pourboire',
      collection: 'Encaissement',
      withdrawal: 'Retrait',
      adjustment: 'Ajustement',
    };
    return labels[type] || type;
  }
}
