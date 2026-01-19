import {
  Component,
  ChangeDetectionStrategy,
  inject,
  input,
  output,
  effect,
  ChangeDetectorRef,
} from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Table, CreateTableRequest } from '../../../../core/models';

@Component({
  selector: 'app-table-form-modal',
  templateUrl: './table-form-modal.html',
  styleUrl: './table-form-modal.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule],
})
export class TableFormModalComponent {
  private readonly fb = inject(FormBuilder);
  private readonly cd = inject(ChangeDetectorRef);

  readonly isOpen = input.required<boolean>();
  readonly table = input<Table | null>(null);
  readonly isSubmitting = input(false);

  readonly closed = output<void>();
  readonly save = output<CreateTableRequest>();

  readonly tableForm = this.fb.nonNullable.group({
    number: [1, [Validators.required, Validators.min(1)]],
    name: [''],
    capacity: [2, [Validators.required, Validators.min(1), Validators.max(20)]],
  });

  constructor() {
    // Effect pour réagir aux changements de isOpen et table
    effect(() => {
      const open = this.isOpen();
      const tableData = this.table();

      if (open) {
        this.updateFormFromTable(tableData);
      }

      // Force la détection de changement en mode zoneless
      this.cd.markForCheck();
    });
  }

  get isEditMode(): boolean {
    return !!this.table();
  }

  get modalTitle(): string {
    return this.isEditMode ? 'Modifier la table' : 'Ajouter une table';
  }

  private updateFormFromTable(tableData: Table | null): void {
    if (tableData) {
      this.tableForm.patchValue({
        number: tableData.number,
        name: tableData.name || '',
        capacity: tableData.capacity,
      });
    } else {
      this.tableForm.reset({ number: 1, name: '', capacity: 2 });
    }
  }

  onSubmit(): void {
    if (this.tableForm.invalid) {
      this.tableForm.markAllAsTouched();
      return;
    }

    const formValue = this.tableForm.getRawValue();
    this.save.emit({
      number: formValue.number,
      name: formValue.name || undefined,
      capacity: formValue.capacity,
    });
  }

  onClose(): void {
    this.closed.emit();
  }

  onBackdropClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('modal-overlay')) {
      this.onClose();
    }
  }
}
