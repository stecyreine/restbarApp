import {
  Component,
  ChangeDetectionStrategy,
  input,
  output,
} from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Product } from '../../../../core/models';

@Component({
  selector: 'app-product-card',
  templateUrl: './product-card.html',
  styleUrl: './product-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe],
})
export class ProductCardComponent {
  readonly product = input.required<Product>();
  readonly cartQuantity = input(0);

  readonly addToCart = output<void>();

  onAddClick(): void {
    this.addToCart.emit();
  }
}
