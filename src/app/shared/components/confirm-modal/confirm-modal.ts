import {
  Component,
  ChangeDetectionStrategy,
  input,
  output,
} from '@angular/core';

@Component({
  selector: 'app-confirm-modal',
  templateUrl: './confirm-modal.html',
  styleUrl: './confirm-modal.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmModalComponent {
  readonly isOpen = input(false);
  readonly title = input('Confirmer');
  readonly message = input('Êtes-vous sûr de vouloir continuer ?');
  readonly confirmText = input('Confirmer');
  readonly cancelText = input('Annuler');
  readonly variant = input<'primary' | 'danger'>('primary');

  readonly confirm = output<void>();
  readonly cancelled = output<void>();

  onConfirm(): void {
    this.confirm.emit();
  }

  onCancel(): void {
    this.cancelled.emit();
  }

  onBackdropClick(event: Event): void {
    if (event.target === event.currentTarget) {
      this.onCancel();
    }
  }
}
