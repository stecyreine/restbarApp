/**
 * Order status
 */
export type OrderStatus =
  | 'pending'
  | 'preparing'
  | 'ready'
  | 'served'
  | 'cancelled';

/**
 * Order item status
 */
export type OrderItemStatus =
  | 'pending'
  | 'preparing'
  | 'ready'
  | 'served'
  | 'cancelled';

/**
 * Payment status
 */
export type PaymentStatus = 'pending' | 'partial' | 'paid' | 'refunded';

/**
 * Payment method
 */
export type PaymentMethod = 'cash' | 'card' | 'online';

/**
 * Order item
 */
export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  productPrice: number;
  quantity: number;
  notes?: string;
  status: OrderItemStatus;
  stockId: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Order entity
 */
export interface Order {
  id: string;
  tableId: string;
  tableNumber: number;
  items: OrderItem[];
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethod;
  subtotal: number;
  tax: number;
  total: number;
  notes?: string;
  waiterId?: string;
  waiterName?: string;
  restaurantId: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Create order request (from client)
 */
export interface CreateOrderRequest {
  tableId: string;
  items: CreateOrderItemRequest[];
  notes?: string;
}

/**
 * Create order item request
 */
export interface CreateOrderItemRequest {
  productId: string;
  quantity: number;
  notes?: string;
}

/**
 * Add items to order request
 */
export interface AddOrderItemsRequest {
  items: CreateOrderItemRequest[];
}

/**
 * Update order status request
 */
export interface UpdateOrderStatusRequest {
  status: OrderStatus;
}

/**
 * Update order item status request
 */
export interface UpdateOrderItemStatusRequest {
  status: OrderItemStatus;
}

/**
 * Process payment request
 */
export interface ProcessPaymentRequest {
  orderId: string;
  method: PaymentMethod;
  amount: number;
  tip?: number;
}

/**
 * Payment response
 */
export interface PaymentResponse {
  orderId: string;
  transactionId: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  paidAt: Date;
}

/**
 * Order summary (for lists)
 */
export interface OrderSummary {
  id: string;
  tableNumber: number;
  itemsCount: number;
  total: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: Date;
}

/**
 * Orders grouped by status (for waiter dashboard)
 */
export interface OrdersByStatus {
  pending: OrderSummary[];
  preparing: OrderSummary[];
  ready: OrderSummary[];
  served: OrderSummary[];
}

/**
 * Bill request
 */
export interface BillRequest {
  orderId: string;
  splitBy?: number; // Number of ways to split the bill
}

/**
 * Bill response
 */
export interface Bill {
  orderId: string;
  tableNumber: number;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  total: number;
  splitAmount?: number;
  restaurantName: string;
  restaurantAddress?: string;
  generatedAt: Date;
}
