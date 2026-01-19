import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  OnInit,
  ChangeDetectorRef,
} from '@angular/core';
import { ApiService } from '../../../../core/services/api.service';
import { AuthService } from '../../../../core/services/auth.service';
import { NotificationService } from '../../../../shared/services/notification.service';
import { StaffMember, UserRole } from '../../../../core/models';
import { AdminLayoutComponent } from '../../components/admin-layout/admin-layout';
import {
  StaffFormModalComponent,
  CreateStaffData,
} from '../../components/staff-form-modal/staff-form-modal';

@Component({
  selector: 'app-staff',
  templateUrl: './staff.html',
  styleUrl: './staff.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AdminLayoutComponent, StaffFormModalComponent],
})
export class StaffComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly authService = inject(AuthService);
  private readonly notificationService = inject(NotificationService);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly staff = signal<StaffMember[]>([]);
  readonly isLoading = signal(false);
  readonly showModal = signal(false);
  readonly editingStaff = signal<StaffMember | null>(null);
  readonly isSubmitting = signal(false);
  readonly showDeleteConfirm = signal(false);
  readonly staffToDelete = signal<StaffMember | null>(null);

  ngOnInit(): void {
    this.loadStaff();
  }

  private loadStaff(): void {
    const user = this.authService.user();
    if (!user) return;

    this.isLoading.set(true);
    this.api
      .get<StaffMember[]>(`/restaurants/${user.restaurantId}/staff`)
      .subscribe({
        next: (staff) => {
          this.staff.set(staff);
          this.isLoading.set(false);
        },
        error: () => {
          this.isLoading.set(false);
        },
      });
  }

  openAddModal(): void {
    this.editingStaff.set(null);
    this.showModal.set(true);
    this.cdr.markForCheck();
  }

  openEditModal(member: StaffMember): void {
    this.editingStaff.set(member);
    this.showModal.set(true);
    this.cdr.markForCheck();
  }

  closeModal(): void {
    this.showModal.set(false);
    this.editingStaff.set(null);
    this.isSubmitting.set(false);
    this.cdr.markForCheck();
  }

  saveStaff(data: CreateStaffData): void {
    const user = this.authService.user();
    if (!user) return;

    this.isSubmitting.set(true);
    const editing = this.editingStaff();

    if (editing) {
      this.api
        .patch<StaffMember>(
          `/restaurants/${user.restaurantId}/staff/${editing.id}`,
          data,
        )
        .subscribe({
          next: (updated) => {
            this.staff.update((staff) =>
              staff.map((s) =>
                s.id === editing.id ? { ...s, ...updated } : s,
              ),
            );
            this.closeModal();
            this.notificationService.showSuccess('Membre modifié');
          },
          error: () => {
            this.isSubmitting.set(false);
            this.notificationService.showError(
              'Erreur lors de la modification',
            );
          },
        });
    } else {
      this.api
        .post<StaffMember>(`/restaurants/${user.restaurantId}/staff`, data)
        .subscribe({
          next: (member) => {
            this.staff.update((staff) => [...staff, member]);
            this.closeModal();
            this.notificationService.showSuccess('Membre ajouté');
          },
          error: () => {
            this.isSubmitting.set(false);
            this.notificationService.showError("Erreur lors de l'ajout");
          },
        });
    }
  }

  confirmDelete(member: StaffMember): void {
    this.staffToDelete.set(member);
    this.showDeleteConfirm.set(true);
    this.cdr.markForCheck();
  }

  cancelDelete(): void {
    this.staffToDelete.set(null);
    this.showDeleteConfirm.set(false);
    this.cdr.markForCheck();
  }

  deleteStaff(): void {
    const user = this.authService.user();
    const member = this.staffToDelete();
    if (!user || !member) return;

    this.api
      .delete(`/restaurants/${user.restaurantId}/staff/${member.id}`)
      .subscribe({
        next: () => {
          this.staff.update((staff) => staff.filter((s) => s.id !== member.id));
          this.cancelDelete();
          this.notificationService.showSuccess('Membre supprimé');
        },
        error: () => {
          this.notificationService.showError('Erreur lors de la suppression');
        },
      });
  }

  toggleStaffStatus(staffId: string, isActive: boolean): void {
    const user = this.authService.user();
    if (!user) return;

    this.api
      .patch(`/restaurants/${user.restaurantId}/staff/${staffId}`, {
        isActive: !isActive,
      })
      .subscribe({
        next: () => {
          this.staff.update((staff) =>
            staff.map((s) =>
              s.id === staffId ? { ...s, isActive: !isActive } : s,
            ),
          );
          this.notificationService.showSuccess(
            isActive ? 'Compte désactivé' : 'Compte activé',
          );
        },
        error: () => {
          this.notificationService.showError('Erreur lors de la mise à jour');
        },
      });
  }

  getRoleLabel(role: UserRole): string {
    const labels: Record<UserRole, string> = {
      admin: 'Administrateur',
      waiter: 'Serveur',
      stock_manager: 'Responsable stock',
    };
    return labels[role] || role;
  }

  getRoleClass(role: UserRole): string {
    return `role-${role}`;
  }
}
