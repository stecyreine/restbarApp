import {
  Component,
  ChangeDetectionStrategy,
  input,
  computed,
} from '@angular/core';
import { DecimalPipe } from '@angular/common';

export type StatColor = 'primary' | 'success' | 'warning' | 'info' | 'danger';
export type StatIcon = 'orders' | 'revenue' | 'tables' | 'pending' | 'users';

@Component({
  selector: 'app-stat-card',
  templateUrl: './stat-card.html',
  styleUrl: './stat-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe],
})
export class StatCardComponent {
  readonly title = input.required<string>();
  readonly value = input.required<number>();
  readonly isCurrency = input(false);
  readonly icon = input<StatIcon>('orders');
  readonly color = input<StatColor>('primary');

  readonly formattedValue = computed(() => {
    const val = this.value();
    if (this.isCurrency()) {
      return `${val.toFixed(2)} €`;
    }
    return val.toString();
  });

  readonly colorClass = computed(() => `stat-card--${this.color()}`);
}
