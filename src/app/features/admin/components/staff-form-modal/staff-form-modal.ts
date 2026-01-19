import {
  Component,
  ChangeDetectionStrategy,
  inject,
  input,
  output,
  OnInit,
  OnChanges,
} from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { StaffMember, UserRole } from '../../../../core/models';

export interface CreateStaffData {
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  password?: string;
}

@Component({
  selector: 'app-staff-form-modal',
  templateUrl: './staff-form-modal.html',
  styleUrl: './staff-form-modal.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule],
})
export class StaffFormModalComponent implements OnInit, OnChanges {
  private readonly fb = inject(FormBuilder);

  readonly isOpen = input.required<boolean>();
  readonly staff = input<StaffMember | null>(null);
  readonly isSubmitting = input(false);

  readonly closed = output<void>();
  readonly save = output<CreateStaffData>();

  readonly roles: { value: UserRole; label: string }[] = [
    { value: 'waiter', label: 'Serveur' },
    { value: 'stock_manager', label: 'Responsable stock' },
    { value: 'admin', label: 'Administrateur' },
  ];

  readonly staffForm = this.fb.nonNullable.group({
    firstName: ['', [Validators.required, Validators.minLength(2)]],
    lastName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    role: ['waiter' as UserRole, [Validators.required]],
    password: [''],
  });

  get isEditMode(): boolean {
    return !!this.staff();
  }

  get modalTitle(): string {
    return this.isEditMode ? 'Modifier le membre' : 'Ajouter un membre';
  }

  ngOnInit(): void {
    this.updateFormFromStaff();
  }

  ngOnChanges(): void {
    this.updateFormFromStaff();
  }

  private updateFormFromStaff(): void {
    const staffData = this.staff();
    if (staffData) {
      this.staffForm.patchValue({
        firstName: staffData.firstName,
        lastName: staffData.lastName,
        email: staffData.email,
        role: staffData.role,
        password: '',
      });
      // Password not required for edit
      this.staffForm.controls.password.clearValidators();
    } else {
      this.staffForm.reset({
        firstName: '',
        lastName: '',
        email: '',
        role: 'waiter',
        password: '',
      });
      // Password required for new staff
      this.staffForm.controls.password.setValidators([
        Validators.required,
        Validators.minLength(6),
      ]);
    }
    this.staffForm.controls.password.updateValueAndValidity();
  }

  onSubmit(): void {
    if (this.staffForm.invalid) {
      this.staffForm.markAllAsTouched();
      return;
    }

    const formValue = this.staffForm.getRawValue();
    this.save.emit({
      firstName: formValue.firstName,
      lastName: formValue.lastName,
      email: formValue.email,
      role: formValue.role,
      password: formValue.password || undefined,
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
