/**
 * Stock type (kitchen, bar, etc.)
 */
export type StockType = 'kitchen' | 'bar' | 'other';

/**
 * Stock entity
 */
export interface Stock {
  id: string;
  name: string;
  type: StockType;
  managerId?: string;
  managerName?: string;
  restaurantId: string;
  productsCount: number;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Create stock request
 */
export interface CreateStockRequest {
  name: string;
  type: StockType;
  managerId?: string;
}

/**
 * Update stock request
 */
export interface UpdateStockRequest {
  name?: string;
  type?: StockType;
  managerId?: string;
}

/**
 * Stock item (inventory)
 */
export interface StockItem {
  id: string;
  stockId: string;
  productId: string;
  productName: string;
  quantity: number;
  minQuantity: number;
  unit: string;
  lastRestocked?: Date;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Update stock item quantity request
 */
export interface UpdateStockQuantityRequest {
  quantity: number;
  reason?: string;
}

/**
 * Stock movement for tracking
 */
export interface StockMovement {
  id: string;
  stockItemId: string;
  productName: string;
  quantityChange: number;
  reason: string;
  performedBy: string;
  performedAt: Date;
}

/**
 * Low stock alert
 */
export interface LowStockAlert {
  stockItemId: string;
  productId: string;
  productName: string;
  currentQuantity: number;
  minQuantity: number;
  stockName: string;
}

/**
 * Orders for a specific stock (for stock manager dashboard)
 */
export interface StockOrder {
  orderId: string;
  orderItemId: string;
  tableNumber: number;
  productName: string;
  quantity: number;
  notes?: string;
  status: string;
  createdAt: Date;
}

/**
 * Stock dashboard stats
 */
export interface StockDashboardStats {
  pendingItemsCount: number;
  preparingItemsCount: number;
  readyItemsCount: number;
  lowStockAlertsCount: number;
}

/**
 * Confirm item ready request
 */
export interface ConfirmItemReadyRequest {
  orderItemId: string;
}

/**
 * Cancel item request (return to stock or defective)
 */
export interface CancelItemRequest {
  orderItemId: string;
  reason: 'returned' | 'defective' | 'other';
  notes?: string;
}
