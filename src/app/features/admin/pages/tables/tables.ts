import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  OnInit,
  ApplicationRef,
} from '@angular/core';
import { ApiService } from '../../../../core/services/api.service';
import { AuthService } from '../../../../core/services/auth.service';
import { NotificationService } from '../../../../shared/services/notification.service';
import { Table, CreateTableRequest } from '../../../../core/models';
import { AdminLayoutComponent } from '../../components/admin-layout/admin-layout';
import { TableFormModalComponent } from '../../components/table-form-modal/table-form-modal';

@Component({
  selector: 'app-tables',
  templateUrl: './tables.html',
  styleUrl: './tables.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AdminLayoutComponent, TableFormModalComponent],
})
export class TablesComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly authService = inject(AuthService);
  private readonly notificationService = inject(NotificationService);
  private readonly appRef = inject(ApplicationRef);

  readonly tables = signal<Table[]>([]);
  readonly isLoading = signal(false);
  readonly showModal = signal(false);
  readonly editingTable = signal<Table | null>(null);
  readonly isSubmitting = signal(false);
  readonly showDeleteConfirm = signal(false);
  readonly tableToDelete = signal<Table | null>(null);

  // QR Code modal
  readonly showQRCodeModal = signal(false);
  readonly selectedTableForQR = signal<Table | null>(null);
  readonly qrCodeDataUrl = signal<string>('');

  ngOnInit(): void {
    this.loadTables();
  }

  private loadTables(): void {
    const user = this.authService.user();
    if (!user) return;

    this.isLoading.set(true);
    this.api
      .get<Table[]>(`/restaurants/${user.restaurantId}/tables`)
      .subscribe({
        next: (tables) => {
          this.tables.set(tables);
          this.isLoading.set(false);
        },
        error: () => {
          this.isLoading.set(false);
        },
      });
  }

  openAddModal(): void {
    this.editingTable.set(null);
    this.showModal.set(true);
    this.appRef.tick();
  }

  openEditModal(table: Table): void {
    this.editingTable.set(table);
    this.showModal.set(true);
    this.appRef.tick();
  }

  closeModal(): void {
    this.showModal.set(false);
    this.editingTable.set(null);
    this.isSubmitting.set(false);
    this.appRef.tick();
  }

  saveTable(data: CreateTableRequest): void {
    const user = this.authService.user();
    if (!user) return;

    this.isSubmitting.set(true);
    const editing = this.editingTable();

    if (editing) {
      // Update existing table
      this.api
        .patch<Table>(
          `/restaurants/${user.restaurantId}/tables/${editing.id}`,
          data,
        )
        .subscribe({
          next: (updated) => {
            this.tables.update((tables) =>
              tables.map((t) =>
                t.id === editing.id ? { ...t, ...updated } : t,
              ),
            );
            this.closeModal();
            this.notificationService.showSuccess('Table modifiée');
          },
          error: () => {
            this.isSubmitting.set(false);
            this.notificationService.showError(
              'Erreur lors de la modification',
            );
          },
        });
    } else {
      // Create new table
      this.api
        .post<Table>(`/restaurants/${user.restaurantId}/tables`, data)
        .subscribe({
          next: (table) => {
            this.tables.update((tables) => [...tables, table]);
            this.closeModal();
            this.notificationService.showSuccess('Table ajoutée');
          },
          error: () => {
            this.isSubmitting.set(false);
            this.notificationService.showError("Erreur lors de l'ajout");
          },
        });
    }
  }

  confirmDelete(table: Table): void {
    this.tableToDelete.set(table);
    this.showDeleteConfirm.set(true);
    this.appRef.tick();
  }

  cancelDelete(): void {
    this.tableToDelete.set(null);
    this.showDeleteConfirm.set(false);
    this.appRef.tick();
  }

  deleteTable(): void {
    const user = this.authService.user();
    const table = this.tableToDelete();
    if (!user || !table) return;

    this.api
      .delete(`/restaurants/${user.restaurantId}/tables/${table.id}`)
      .subscribe({
        next: () => {
          this.tables.update((tables) =>
            tables.filter((t) => t.id !== table.id),
          );
          this.cancelDelete();
          this.notificationService.showSuccess('Table supprimée');
        },
        error: () => {
          this.notificationService.showError('Erreur lors de la suppression');
        },
      });
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      available: 'Disponible',
      occupied: 'Occupée',
      reserved: 'Réservée',
    };
    return labels[status] || status;
  }

  getStatusClass(status: string): string {
    return `status-${status}`;
  }

  // QR Code methods
  openQRCodeModal(table: Table): void {
    this.selectedTableForQR.set(table);
    // Generate QR Code URL for client menu access
    const baseUrl = window.location.origin;
    const clientUrl = `${baseUrl}/client/table/${table.id}`;
    // Use QR Server API to generate QR code
    const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(clientUrl)}`;
    this.qrCodeDataUrl.set(qrApiUrl);
    this.showQRCodeModal.set(true);
    this.appRef.tick();
  }

  closeQRCodeModal(): void {
    this.showQRCodeModal.set(false);
    this.selectedTableForQR.set(null);
    this.qrCodeDataUrl.set('');
    this.appRef.tick();
  }

  downloadQRCode(): void {
    const table = this.selectedTableForQR();
    const qrUrl = this.qrCodeDataUrl();
    if (!table || !qrUrl) return;

    // Fetch the QR code image and download it
    fetch(qrUrl)
      .then((response) => response.blob())
      .then((blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `qrcode-table-${table.number}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        this.notificationService.showSuccess('QR Code téléchargé');
      })
      .catch(() => {
        this.notificationService.showError('Erreur lors du téléchargement');
      });
  }

  printQRCode(): void {
    const table = this.selectedTableForQR();
    const qrUrl = this.qrCodeDataUrl();
    if (!table || !qrUrl) return;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>QR Code - Table ${table.number}</title>
            <style>
              body {
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                min-height: 100vh;
                margin: 0;
                font-family: Arial, sans-serif;
              }
              .container {
                text-align: center;
                padding: 20px;
              }
              h1 { margin-bottom: 10px; }
              p { color: #666; margin-bottom: 20px; }
              img { max-width: 300px; }
            </style>
          </head>
          <body>
            <div class="container">
              <h1>Table ${table.number}</h1>
              ${table.name ? `<p>${table.name}</p>` : ''}
              <img src="${qrUrl}" alt="QR Code" onload="window.print(); window.close();" />
              <p style="margin-top: 20px;">Scannez pour accéder au menu</p>
            </div>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  }
}
