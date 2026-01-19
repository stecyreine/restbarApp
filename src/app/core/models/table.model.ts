/**
 * Table status
 */
export type TableStatus = 'available' | 'occupied' | 'reserved';

/**
 * Table entity
 */
export interface Table {
  id: string;
  number: number;
  name?: string;
  capacity: number;
  status: TableStatus;
  qrCodeUrl: string;
  restaurantId: string;
  currentOrderId?: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Create table request
 */
export interface CreateTableRequest {
  number: number;
  name?: string;
  capacity: number;
}

/**
 * Update table request
 */
export interface UpdateTableRequest {
  number?: number;
  name?: string;
  capacity?: number;
  status?: TableStatus;
}

/**
 * Table with active order info (for waiter dashboard)
 */
export interface TableWithOrder extends Table {
  activeOrder?: {
    id: string;
    total: number;
    itemsCount: number;
    status: string;
    createdAt: Date;
  };
}

/**
 * QR Code generation request
 */
export interface GenerateQRCodeRequest {
  tableId: string;
}

/**
 * QR Code response
 */
export interface QRCodeResponse {
  tableId: string;
  qrCodeUrl: string;
  qrCodeDataUrl: string; // Base64 encoded image for display
}
