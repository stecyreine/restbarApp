/**
 * Mock API Interceptor
 * Intercepts HTTP requests and returns mock data for testing
 *
 * To enable: Add this interceptor to the app.config.ts providers
 * To disable: Remove it from providers
 */

import {
  HttpInterceptorFn,
  HttpResponse,
  HttpErrorResponse,
} from '@angular/common/http';
import { delay, of, throwError } from 'rxjs';

import {
  MOCK_RESTAURANT,
  MOCK_RESTAURANT_STATS,
  MOCK_ADMIN,
  MOCK_WAITER,
  MOCK_STOCK_MANAGER,
  MOCK_STAFF,
  MOCK_CATEGORIES,
  MOCK_PRODUCTS,
  MOCK_TABLES,
  MOCK_STOCKS,
  MOCK_STOCK_ITEMS,
  MOCK_STOCK_DASHBOARD_STATS,
  MOCK_STOCK_ORDERS,
  MOCK_LOW_STOCK_ALERTS,
  MOCK_ORDERS,
  MOCK_ORDER_SUMMARIES,
  MOCK_ORDERS_BY_STATUS,
  MOCK_WALLET,
  MOCK_WALLET_SUMMARY,
  MOCK_WALLET_TRANSACTIONS,
  MOCK_CREDENTIALS,
  generateMockToken,
  generateMockBill,
} from './mock-data';

import { AuthResponse, User, ApiResponse } from '../models';

/**
 * Simulate network delay (ms)
 */
const MOCK_DELAY = 300;

/**
 * Wrap data in ApiResponse format
 */
function wrapResponse<T>(data: T): ApiResponse<T> {
  return {
    success: true,
    data,
    timestamp: new Date(),
  };
}

/**
 * Match URL patterns and return mock data
 */
export const mockApiInterceptor: HttpInterceptorFn = (req, next) => {
  const url = req.url;
  const method = req.method;

  // Skip non-API requests
  if (!url.includes('/api/')) {
    return next(req);
  }

  // Extract endpoint from URL (remove /api/v1 prefix)
  const endpoint = url.replace(/.*\/api\/v1/, '');

  console.log(`[MockAPI] ${method} ${endpoint}`);

  // Route to appropriate mock handler
  const mockResponse = handleMockRequest(method, endpoint, req.body);

  if (mockResponse) {
    return of(
      new HttpResponse({
        status: mockResponse.status,
        body: mockResponse.body,
      }),
    ).pipe(delay(MOCK_DELAY));
  }

  if (mockResponse === null) {
    // Explicitly return 404
    return throwError(
      () =>
        new HttpErrorResponse({
          status: 404,
          statusText: 'Not Found',
          error: { message: 'Endpoint not found' },
        }),
    ).pipe(delay(MOCK_DELAY));
  }

  // Pass through to real API if not mocked
  return next(req);
};

interface MockResponse {
  status: number;
  body: unknown;
}

/**
 * Handle mock request and return appropriate response
 */
function handleMockRequest(
  method: string,
  endpoint: string,
  body: unknown,
): MockResponse | null {
  // ============================================================================
  // AUTH
  // ============================================================================

  if (endpoint === '/auth/login' && method === 'POST') {
    const credentials = body as { email: string; password: string };
    return handleLogin(credentials);
  }

  if (endpoint === '/auth/logout' && method === 'POST') {
    return { status: 200, body: wrapResponse({ success: true }) };
  }

  if (endpoint === '/auth/refresh' && method === 'POST') {
    // Return same token (mock doesn't really refresh)
    const mockUser = MOCK_ADMIN;
    return {
      status: 200,
      body: wrapResponse({
        user: mockUser,
        accessToken: generateMockToken(mockUser),
        refreshToken: 'mock-refresh-token',
        expiresIn: 3600,
      } as AuthResponse),
    };
  }

  // ============================================================================
  // RESTAURANT
  // ============================================================================

  if (endpoint.match(/^\/restaurants\/[\w-]+$/) && method === 'GET') {
    return { status: 200, body: wrapResponse(MOCK_RESTAURANT) };
  }

  if (endpoint.match(/^\/restaurants\/[\w-]+$/) && method === 'PATCH') {
    const updates = body as Record<string, unknown>;
    return {
      status: 200,
      body: wrapResponse({
        ...MOCK_RESTAURANT,
        ...updates,
        updatedAt: new Date(),
      }),
    };
  }

  // Upload restaurant logo
  if (endpoint.match(/^\/restaurants\/[\w-]+\/logo$/) && method === 'POST') {
    // Simulate logo upload - return a fake URL
    const logoUrl = `/assets/uploads/logo-${Date.now()}.png`;
    return {
      status: 200,
      body: wrapResponse({ logoUrl }),
    };
  }

  if (endpoint.match(/^\/restaurants\/[\w-]+\/stats$/) && method === 'GET') {
    return { status: 200, body: wrapResponse(MOCK_RESTAURANT_STATS) };
  }

  // ============================================================================
  // TABLES
  // ============================================================================

  if (endpoint.match(/^\/tables$/) && method === 'GET') {
    return { status: 200, body: wrapResponse(MOCK_TABLES) };
  }

  if (endpoint.match(/^\/restaurants\/[\w-]+\/tables$/) && method === 'GET') {
    return { status: 200, body: wrapResponse(MOCK_TABLES) };
  }

  // Admin: Create table
  if (endpoint.match(/^\/restaurants\/[\w-]+\/tables$/) && method === 'POST') {
    const tableData = body as {
      number: number;
      name?: string;
      capacity: number;
    };
    const newTable = {
      id: `table-${Date.now()}`,
      number: tableData.number,
      name: tableData.name || `Table ${tableData.number}`,
      capacity: tableData.capacity,
      status: 'available' as const,
      qrCodeUrl: `/qr/table-${Date.now()}`,
      restaurantId: 'rest-001',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    return { status: 201, body: wrapResponse(newTable) };
  }

  // Admin: Update table
  if (
    endpoint.match(/^\/restaurants\/[\w-]+\/tables\/[\w-]+$/) &&
    method === 'PATCH'
  ) {
    const tableId = endpoint.split('/')[4];
    const table = MOCK_TABLES.find((t) => t.id === tableId);
    if (table) {
      const updates = body as Record<string, unknown>;
      return {
        status: 200,
        body: wrapResponse({ ...table, ...updates, updatedAt: new Date() }),
      };
    }
    return {
      status: 404,
      body: {
        success: false,
        message: 'Table not found',
        timestamp: new Date(),
      },
    };
  }

  // Admin: Delete table
  if (
    endpoint.match(/^\/restaurants\/[\w-]+\/tables\/[\w-]+$/) &&
    method === 'DELETE'
  ) {
    const tableId = endpoint.split('/')[4];
    const table = MOCK_TABLES.find((t) => t.id === tableId);
    if (table) {
      return {
        status: 200,
        body: wrapResponse({ success: true, message: 'Table supprimée' }),
      };
    }
    return {
      status: 404,
      body: {
        success: false,
        message: 'Table not found',
        timestamp: new Date(),
      },
    };
  }

  if (endpoint.match(/^\/restaurants\/[\w-]+\/stocks$/) && method === 'GET') {
    return { status: 200, body: wrapResponse(MOCK_STOCKS) };
  }

  // Admin: Create stock
  if (endpoint.match(/^\/restaurants\/[\w-]+\/stocks$/) && method === 'POST') {
    const restaurantId = endpoint.split('/')[2];
    const stockData = body as {
      name: string;
      type: string;
      managerId?: string;
    };

    // Find manager name if managerId is provided
    let managerName: string | null = null;
    if (stockData.managerId) {
      const manager = MOCK_STAFF.find((s) => s.id === stockData.managerId);
      if (manager) {
        managerName = `${manager.firstName} ${manager.lastName}`;
      }
    }

    const newStock = {
      id: `stock-${Date.now()}`,
      name: stockData.name,
      type: stockData.type as 'kitchen' | 'bar' | 'other',
      restaurantId,
      productsCount: 0,
      managerId: stockData.managerId || null,
      managerName,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    return { status: 201, body: wrapResponse(newStock) };
  }

  // Admin: Update stock
  if (
    endpoint.match(/^\/restaurants\/[\w-]+\/stocks\/[\w-]+$/) &&
    method === 'PATCH'
  ) {
    const stockId = endpoint.split('/')[4];
    const stock = MOCK_STOCKS.find((s) => s.id === stockId);
    const updates = body as Partial<{
      name: string;
      type: string;
      managerId?: string;
    }>;
    if (stock) {
      // Find manager name if managerId is provided
      let managerName = stock.managerName;
      if (updates.managerId !== undefined) {
        if (updates.managerId) {
          const manager = MOCK_STAFF.find((s) => s.id === updates.managerId);
          managerName = manager
            ? `${manager.firstName} ${manager.lastName}`
            : undefined;
        } else {
          managerName = undefined;
        }
      }

      const updated = {
        ...stock,
        ...updates,
        managerName,
        updatedAt: new Date(),
      };
      return { status: 200, body: wrapResponse(updated) };
    }
    return {
      status: 404,
      body: {
        success: false,
        message: 'Stock not found',
        timestamp: new Date(),
      },
    };
  }

  // Admin: Delete stock
  if (
    endpoint.match(/^\/restaurants\/[\w-]+\/stocks\/[\w-]+$/) &&
    method === 'DELETE'
  ) {
    const stockId = endpoint.split('/')[4];
    const stock = MOCK_STOCKS.find((s) => s.id === stockId);
    if (stock) {
      return {
        status: 200,
        body: wrapResponse({ success: true, message: 'Stock supprimé' }),
      };
    }
    return {
      status: 404,
      body: {
        success: false,
        message: 'Stock not found',
        timestamp: new Date(),
      },
    };
  }

  if (endpoint.match(/^\/tables\/[\w-]+$/) && method === 'GET') {
    const tableId = endpoint.split('/')[2];
    const table = MOCK_TABLES.find((t) => t.id === tableId);
    if (table) {
      return { status: 200, body: wrapResponse(table) };
    }
    return {
      status: 404,
      body: {
        success: false,
        message: 'Table not found',
        timestamp: new Date(),
      },
    };
  }

  if (endpoint.match(/^\/tables\/[\w-]+\/restaurant$/) && method === 'GET') {
    return { status: 200, body: wrapResponse(MOCK_RESTAURANT) };
  }

  if (endpoint.match(/^\/tables$/) && method === 'POST') {
    const newTable = {
      id: `table-${Date.now()}`,
      ...(body as Record<string, unknown>),
      status: 'available',
      qrCodeUrl: `/qr/table-${Date.now()}`,
      restaurantId: 'rest-001',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    return { status: 201, body: wrapResponse(newTable) };
  }

  // ============================================================================
  // PRODUCTS & CATEGORIES
  // ============================================================================

  if (endpoint.match(/^\/categories$/) && method === 'GET') {
    return { status: 200, body: wrapResponse(MOCK_CATEGORIES) };
  }

  if (endpoint.match(/^\/products$/) && method === 'GET') {
    return { status: 200, body: wrapResponse(MOCK_PRODUCTS) };
  }

  if (endpoint.match(/^\/products\/[\w-]+$/) && method === 'GET') {
    const productId = endpoint.split('/')[2];
    const product = MOCK_PRODUCTS.find((p) => p.id === productId);
    if (product) {
      return { status: 200, body: wrapResponse(product) };
    }
    return {
      status: 404,
      body: {
        success: false,
        message: 'Product not found',
        timestamp: new Date(),
      },
    };
  }

  if (endpoint.match(/^\/restaurants\/[\w-]+\/products$/) && method === 'GET') {
    return { status: 200, body: wrapResponse(MOCK_PRODUCTS) };
  }

  // Admin: Create product
  if (
    endpoint.match(/^\/restaurants\/[\w-]+\/products$/) &&
    method === 'POST'
  ) {
    const productData = body as Record<string, unknown>;
    const newProduct = {
      id: `prod-${Date.now()}`,
      ...productData,
      restaurantId: 'rest-001',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    return { status: 201, body: wrapResponse(newProduct) };
  }

  // Admin: Update product
  if (
    endpoint.match(/^\/restaurants\/[\w-]+\/products\/[\w-]+$/) &&
    method === 'PATCH'
  ) {
    const productId = endpoint.split('/')[4];
    const product = MOCK_PRODUCTS.find((p) => p.id === productId);
    if (product) {
      const updates = body as Record<string, unknown>;
      return {
        status: 200,
        body: wrapResponse({ ...product, ...updates, updatedAt: new Date() }),
      };
    }
    return {
      status: 404,
      body: {
        success: false,
        message: 'Product not found',
        timestamp: new Date(),
      },
    };
  }

  // Admin: Delete product
  if (
    endpoint.match(/^\/restaurants\/[\w-]+\/products\/[\w-]+$/) &&
    method === 'DELETE'
  ) {
    const productId = endpoint.split('/')[4];
    const product = MOCK_PRODUCTS.find((p) => p.id === productId);
    if (product) {
      return {
        status: 200,
        body: wrapResponse({ success: true, message: 'Produit supprimé' }),
      };
    }
    return {
      status: 404,
      body: {
        success: false,
        message: 'Product not found',
        timestamp: new Date(),
      },
    };
  }

  if (
    endpoint.match(/^\/restaurants\/[\w-]+\/categories$/) &&
    method === 'GET'
  ) {
    return { status: 200, body: wrapResponse(MOCK_CATEGORIES) };
  }

  // Admin: Create category
  if (
    endpoint.match(/^\/restaurants\/[\w-]+\/categories$/) &&
    method === 'POST'
  ) {
    const categoryData = body as Record<string, unknown>;

    // Find stock name if stockId is provided
    let stockName: string | null = null;
    if (categoryData['stockId']) {
      const stock = MOCK_STOCKS.find((s) => s.id === categoryData['stockId']);
      stockName = stock?.name || null;
    }

    const newCategory = {
      id: `cat-${Date.now()}`,
      ...categoryData,
      stockName,
      restaurantId: 'rest-001',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    return { status: 201, body: wrapResponse(newCategory) };
  }

  // Admin: Update category
  if (
    endpoint.match(/^\/restaurants\/[\w-]+\/categories\/[\w-]+$/) &&
    method === 'PATCH'
  ) {
    const categoryId = endpoint.split('/')[4];
    const category = MOCK_CATEGORIES.find((c) => c.id === categoryId);
    if (category) {
      const updates = body as Record<string, unknown>;

      // Find stock name if stockId is updated
      let stockName = category.stockName;
      if (updates['stockId'] !== undefined) {
        if (updates['stockId']) {
          const stock = MOCK_STOCKS.find((s) => s.id === updates['stockId']);
          stockName = stock?.name || undefined;
        } else {
          stockName = undefined;
        }
      }

      return {
        status: 200,
        body: wrapResponse({
          ...category,
          ...updates,
          stockName,
          updatedAt: new Date(),
        }),
      };
    }
    return {
      status: 404,
      body: {
        success: false,
        message: 'Category not found',
        timestamp: new Date(),
      },
    };
  }

  // Admin: Delete category
  if (
    endpoint.match(/^\/restaurants\/[\w-]+\/categories\/[\w-]+$/) &&
    method === 'DELETE'
  ) {
    const categoryId = endpoint.split('/')[4];
    const category = MOCK_CATEGORIES.find((c) => c.id === categoryId);
    if (category) {
      return {
        status: 200,
        body: wrapResponse({ success: true, message: 'Catégorie supprimée' }),
      };
    }
    return {
      status: 404,
      body: {
        success: false,
        message: 'Category not found',
        timestamp: new Date(),
      },
    };
  }

  // ============================================================================
  // ORDERS
  // ============================================================================

  if (endpoint.match(/^\/orders$/) && method === 'GET') {
    return { status: 200, body: wrapResponse(MOCK_ORDERS) };
  }

  if (endpoint.match(/^\/orders\/[\w-]+$/) && method === 'GET') {
    const orderId = endpoint.split('/')[2];
    const order = MOCK_ORDERS.find((o) => o.id === orderId);
    if (order) {
      return { status: 200, body: wrapResponse(order) };
    }
    return {
      status: 404,
      body: {
        success: false,
        message: 'Order not found',
        timestamp: new Date(),
      },
    };
  }

  if (endpoint.match(/^\/orders\/summary$/) && method === 'GET') {
    return { status: 200, body: wrapResponse(MOCK_ORDER_SUMMARIES) };
  }

  if (endpoint.match(/^\/orders\/by-status$/) && method === 'GET') {
    return { status: 200, body: wrapResponse(MOCK_ORDERS_BY_STATUS) };
  }

  if (
    endpoint.match(/^\/restaurants\/[\w-]+\/orders\/by-status$/) &&
    method === 'GET'
  ) {
    return { status: 200, body: wrapResponse(MOCK_ORDERS_BY_STATUS) };
  }

  if (endpoint.match(/^\/restaurants\/[\w-]+\/orders$/) && method === 'GET') {
    return { status: 200, body: wrapResponse(MOCK_ORDER_SUMMARIES) };
  }

  if (
    endpoint.match(/^\/restaurants\/[\w-]+\/orders\/summary$/) &&
    method === 'GET'
  ) {
    return { status: 200, body: wrapResponse(MOCK_ORDER_SUMMARIES) };
  }

  if (
    endpoint.match(/^\/restaurants\/[\w-]+\/orders\/[\w-]+$/) &&
    method === 'GET'
  ) {
    const orderId = endpoint.split('/')[4];
    const order = MOCK_ORDERS.find((o) => o.id === orderId);
    if (order) {
      return { status: 200, body: wrapResponse(order) };
    }
    return {
      status: 404,
      body: {
        success: false,
        message: 'Order not found',
        timestamp: new Date(),
      },
    };
  }

  if (
    endpoint.match(/^\/restaurants\/[\w-]+\/orders\/[\w-]+\/status$/) &&
    method === 'PATCH'
  ) {
    const orderId = endpoint.split('/')[4];
    const order = MOCK_ORDERS.find((o) => o.id === orderId);
    if (order) {
      const updates = body as { status: string };
      const updatedOrder = {
        ...order,
        status: updates.status,
        updatedAt: new Date(),
      };
      return { status: 200, body: wrapResponse(updatedOrder) };
    }
    return {
      status: 404,
      body: {
        success: false,
        message: 'Order not found',
        timestamp: new Date(),
      },
    };
  }

  if (endpoint.match(/^\/tables\/[\w-]+\/orders$/) && method === 'GET') {
    const tableId = endpoint.split('/')[2];
    const orders = MOCK_ORDERS.filter((o) => o.tableId === tableId);
    return { status: 200, body: wrapResponse(orders) };
  }

  // Client: Create order from table
  if (endpoint.match(/^\/tables\/[\w-]+\/orders$/) && method === 'POST') {
    const tableId = endpoint.split('/')[2];
    const table = MOCK_TABLES.find((t) => t.id === tableId);
    const orderData = body as {
      items: { productId: string; quantity: number; notes?: string }[];
    };

    const newOrderId = `order-${Date.now()}`;
    const orderItems = orderData.items.map((item, index) => {
      const product = MOCK_PRODUCTS.find((p) => p.id === item.productId);
      return {
        id: `item-${Date.now()}-${index}`,
        orderId: newOrderId,
        productId: item.productId,
        productName: product?.name ?? 'Produit',
        productPrice: product?.price ?? 0,
        quantity: item.quantity,
        notes: item.notes,
        status: 'pending' as const,
        stockId: product?.stockId ?? 'stock-001',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    });

    const subtotal = orderItems.reduce(
      (sum, item) => sum + item.productPrice * item.quantity,
      0,
    );
    const tax = subtotal * 0.1;

    const newOrder = {
      id: newOrderId,
      tableId,
      tableNumber: table?.number ?? 1,
      items: orderItems,
      status: 'pending',
      paymentStatus: 'pending',
      subtotal,
      tax,
      total: subtotal + tax,
      restaurantId: 'rest-001',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    return { status: 201, body: wrapResponse(newOrder) };
  }

  // Client: Get bill for table
  if (endpoint.match(/^\/tables\/[\w-]+\/bill$/) && method === 'GET') {
    const tableId = endpoint.split('/')[2];
    const bill = generateMockBill(tableId);
    return { status: 200, body: wrapResponse(bill) };
  }

  // Client: Request payment
  if (
    endpoint.match(/^\/tables\/[\w-]+\/request-payment$/) &&
    method === 'POST'
  ) {
    return {
      status: 200,
      body: wrapResponse({ success: true, message: 'Serveur notifié' }),
    };
  }

  // Client: Call waiter
  if (endpoint.match(/^\/tables\/[\w-]+\/call-waiter$/) && method === 'POST') {
    return {
      status: 200,
      body: wrapResponse({ success: true, message: 'Serveur appelé' }),
    };
  }

  if (endpoint.match(/^\/orders$/) && method === 'POST') {
    const orderData = body as Record<string, unknown>;
    const newOrder = {
      id: `order-${Date.now()}`,
      ...orderData,
      status: 'pending',
      paymentStatus: 'pending',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    return { status: 201, body: wrapResponse(newOrder) };
  }

  // Waiter: Create order (manual)
  if (endpoint.match(/^\/restaurants\/[\w-]+\/orders$/) && method === 'POST') {
    const orderData = body as {
      tableId: string;
      items: { productId: string; quantity: number; notes?: string }[];
    };
    const table = MOCK_TABLES.find((t) => t.id === orderData.tableId);

    const newOrderId = `order-${Date.now()}`;
    const orderItems = orderData.items.map((item, index) => {
      const product = MOCK_PRODUCTS.find((p) => p.id === item.productId);
      return {
        id: `item-${Date.now()}-${index}`,
        orderId: newOrderId,
        productId: item.productId,
        productName: product?.name ?? 'Produit',
        productPrice: product?.price ?? 0,
        quantity: item.quantity,
        notes: item.notes,
        status: 'pending' as const,
        stockId: product?.stockId ?? 'stock-001',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    });

    const subtotal = orderItems.reduce(
      (sum, item) => sum + item.productPrice * item.quantity,
      0,
    );
    const tax = subtotal * 0.1;

    const newOrder = {
      id: newOrderId,
      tableId: orderData.tableId,
      tableNumber: table?.number ?? 1,
      items: orderItems,
      status: 'pending',
      paymentStatus: 'pending',
      subtotal,
      tax,
      total: subtotal + tax,
      restaurantId: 'rest-001',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    return { status: 201, body: wrapResponse(newOrder) };
  }

  // Waiter: Add items to existing order
  if (endpoint.match(/^\/orders\/[\w-]+\/items$/) && method === 'POST') {
    const orderId = endpoint.split('/')[2];
    const order = MOCK_ORDERS.find((o) => o.id === orderId);
    const itemsData = body as {
      items: { productId: string; quantity: number; notes?: string }[];
    };

    if (order) {
      const newItems = itemsData.items.map((item, index) => {
        const product = MOCK_PRODUCTS.find((p) => p.id === item.productId);
        return {
          id: `item-${Date.now()}-${index}`,
          orderId,
          productId: item.productId,
          productName: product?.name ?? 'Produit',
          productPrice: product?.price ?? 0,
          quantity: item.quantity,
          notes: item.notes,
          status: 'pending' as const,
          stockId: product?.stockId ?? 'stock-001',
          createdAt: new Date(),
          updatedAt: new Date(),
        };
      });

      return { status: 201, body: wrapResponse(newItems) };
    }
    return {
      status: 404,
      body: {
        success: false,
        message: 'Order not found',
        timestamp: new Date(),
      },
    };
  }

  // Waiter: Delete item from order
  if (
    endpoint.match(/^\/orders\/[\w-]+\/items\/[\w-]+$/) &&
    method === 'DELETE'
  ) {
    const orderId = endpoint.split('/')[2];
    const itemId = endpoint.split('/')[4];
    const order = MOCK_ORDERS.find((o) => o.id === orderId);
    if (order) {
      const item = order.items.find((i) => i.id === itemId);
      if (item) {
        return {
          status: 200,
          body: wrapResponse({ success: true, message: 'Article supprimé' }),
        };
      }
    }
    return {
      status: 404,
      body: {
        success: false,
        message: 'Item not found',
        timestamp: new Date(),
      },
    };
  }

  // Waiter: Cancel order
  if (endpoint.match(/^\/orders\/[\w-]+\/cancel$/) && method === 'POST') {
    const orderId = endpoint.split('/')[2];
    const order = MOCK_ORDERS.find((o) => o.id === orderId);
    if (order) {
      return {
        status: 200,
        body: wrapResponse({
          ...order,
          status: 'cancelled',
          updatedAt: new Date(),
        }),
      };
    }
    return {
      status: 404,
      body: {
        success: false,
        message: 'Order not found',
        timestamp: new Date(),
      },
    };
  }

  // Waiter: Process payment
  if (endpoint.match(/^\/orders\/[\w-]+\/payment$/) && method === 'POST') {
    const orderId = endpoint.split('/')[2];
    const order = MOCK_ORDERS.find((o) => o.id === orderId);
    const paymentData = body as {
      method: string;
      amount: number;
      tip?: number;
    };

    if (order) {
      return {
        status: 200,
        body: wrapResponse({
          orderId,
          transactionId: `tx-${Date.now()}`,
          amount: paymentData.amount,
          method: paymentData.method,
          tip: paymentData.tip || 0,
          status: 'paid',
          paidAt: new Date(),
        }),
      };
    }
    return {
      status: 404,
      body: {
        success: false,
        message: 'Order not found',
        timestamp: new Date(),
      },
    };
  }

  // ============================================================================
  // STOCKS
  // ============================================================================

  if (endpoint.match(/^\/stocks$/) && method === 'GET') {
    return { status: 200, body: wrapResponse(MOCK_STOCKS) };
  }

  // Stock manager "my" endpoints
  if (endpoint.match(/^\/stocks\/my\/stats$/) && method === 'GET') {
    return { status: 200, body: wrapResponse(MOCK_STOCK_DASHBOARD_STATS) };
  }

  if (endpoint.match(/^\/stocks\/my\/orders(\?.*)?$/) && method === 'GET') {
    // Handle filtering by status if query param is present
    if (endpoint.includes('?status=')) {
      const statusMatch = endpoint.match(/status=(\w+)/);
      if (statusMatch) {
        const status = statusMatch[1];
        const filteredOrders = MOCK_STOCK_ORDERS.filter(
          (o) => o.status === status,
        );
        return { status: 200, body: wrapResponse(filteredOrders) };
      }
    }
    return { status: 200, body: wrapResponse(MOCK_STOCK_ORDERS) };
  }

  if (
    endpoint.match(/^\/stocks\/my\/orders\/[\w-]+\/status$/) &&
    method === 'PATCH'
  ) {
    const orderItemId = endpoint.split('/')[4];
    const updates = body as { status: string };
    const order = MOCK_STOCK_ORDERS.find((o) => o.orderItemId === orderItemId);
    if (order) {
      return {
        status: 200,
        body: wrapResponse({ ...order, status: updates.status }),
      };
    }
    return {
      status: 404,
      body: {
        success: false,
        message: 'Order item not found',
        timestamp: new Date(),
      },
    };
  }

  if (endpoint.match(/^\/stocks\/my\/alerts$/) && method === 'GET') {
    return { status: 200, body: wrapResponse(MOCK_LOW_STOCK_ALERTS) };
  }

  if (endpoint.match(/^\/stocks\/my\/items$/) && method === 'GET') {
    return { status: 200, body: wrapResponse(MOCK_STOCK_ITEMS) };
  }

  // Stock manager: Update item quantity
  if (endpoint.match(/^\/stocks\/my\/items\/[\w-]+$/) && method === 'PATCH') {
    const itemId = endpoint.split('/')[4];
    const updates = body as { quantity: number };
    const item = MOCK_STOCK_ITEMS.find((i) => i.id === itemId);
    if (item) {
      return {
        status: 200,
        body: wrapResponse({
          ...item,
          quantity: updates.quantity,
          updatedAt: new Date(),
        }),
      };
    }
    return {
      status: 404,
      body: {
        success: false,
        message: 'Stock item not found',
        timestamp: new Date(),
      },
    };
  }

  // Stock manager: Restock item
  if (
    endpoint.match(/^\/stocks\/my\/items\/[\w-]+\/restock$/) &&
    method === 'POST'
  ) {
    const itemId = endpoint.split('/')[4];
    const restockData = body as { quantity: number; notes?: string };
    const item = MOCK_STOCK_ITEMS.find((i) => i.id === itemId);
    if (item) {
      const newQuantity = item.quantity + restockData.quantity;
      return {
        status: 200,
        body: wrapResponse({
          ...item,
          quantity: newQuantity,
          lastRestocked: new Date(),
          updatedAt: new Date(),
        }),
      };
    }
    return {
      status: 404,
      body: {
        success: false,
        message: 'Stock item not found',
        timestamp: new Date(),
      },
    };
  }

  if (endpoint.match(/^\/stocks\/[\w-]+$/) && method === 'GET') {
    const stockId = endpoint.split('/')[2];
    const stock = MOCK_STOCKS.find((s) => s.id === stockId);
    if (stock) {
      return { status: 200, body: wrapResponse(stock) };
    }
    return {
      status: 404,
      body: {
        success: false,
        message: 'Stock not found',
        timestamp: new Date(),
      },
    };
  }

  if (endpoint.match(/^\/stocks\/[\w-]+\/items$/) && method === 'GET') {
    const stockId = endpoint.split('/')[2];
    const items = MOCK_STOCK_ITEMS.filter((i) => i.stockId === stockId);
    return { status: 200, body: wrapResponse(items) };
  }

  if (endpoint.match(/^\/stocks\/[\w-]+\/orders$/) && method === 'GET') {
    return { status: 200, body: wrapResponse(MOCK_STOCK_ORDERS) };
  }

  if (endpoint.match(/^\/stocks\/[\w-]+\/stats$/) && method === 'GET') {
    return { status: 200, body: wrapResponse(MOCK_STOCK_DASHBOARD_STATS) };
  }

  if (endpoint.match(/^\/stocks\/[\w-]+\/alerts$/) && method === 'GET') {
    return { status: 200, body: wrapResponse(MOCK_LOW_STOCK_ALERTS) };
  }

  // ============================================================================
  // STAFF
  // ============================================================================

  if (endpoint.match(/^\/staff$/) && method === 'GET') {
    return { status: 200, body: wrapResponse(MOCK_STAFF) };
  }

  if (endpoint.match(/^\/restaurants\/[\w-]+\/staff$/) && method === 'GET') {
    return { status: 200, body: wrapResponse(MOCK_STAFF) };
  }

  // Admin: Create staff member
  if (endpoint.match(/^\/restaurants\/[\w-]+\/staff$/) && method === 'POST') {
    const staffData = body as {
      firstName: string;
      lastName: string;
      email: string;
      role: string;
      password?: string;
    };
    const newStaff = {
      id: `user-${Date.now()}`,
      firstName: staffData.firstName,
      lastName: staffData.lastName,
      email: staffData.email,
      role: staffData.role,
      restaurantId: 'rest-001',
      isActive: true,
      hireDate: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    return { status: 201, body: wrapResponse(newStaff) };
  }

  // Admin: Update staff member
  if (
    endpoint.match(/^\/restaurants\/[\w-]+\/staff\/[\w-]+$/) &&
    method === 'PATCH'
  ) {
    const staffId = endpoint.split('/')[4];
    const staff = MOCK_STAFF.find((s) => s.id === staffId);
    if (staff) {
      const updates = body as Record<string, unknown>;
      return {
        status: 200,
        body: wrapResponse({ ...staff, ...updates, updatedAt: new Date() }),
      };
    }
    return {
      status: 404,
      body: {
        success: false,
        message: 'Staff member not found',
        timestamp: new Date(),
      },
    };
  }

  // Admin: Delete staff member
  if (
    endpoint.match(/^\/restaurants\/[\w-]+\/staff\/[\w-]+$/) &&
    method === 'DELETE'
  ) {
    const staffId = endpoint.split('/')[4];
    const staff = MOCK_STAFF.find((s) => s.id === staffId);
    if (staff) {
      return {
        status: 200,
        body: wrapResponse({ success: true, message: 'Membre supprimé' }),
      };
    }
    return {
      status: 404,
      body: {
        success: false,
        message: 'Staff member not found',
        timestamp: new Date(),
      },
    };
  }

  if (endpoint.match(/^\/staff\/[\w-]+$/) && method === 'GET') {
    const staffId = endpoint.split('/')[2];
    const staff = MOCK_STAFF.find((s) => s.id === staffId);
    if (staff) {
      return { status: 200, body: wrapResponse(staff) };
    }
    return {
      status: 404,
      body: {
        success: false,
        message: 'Staff member not found',
        timestamp: new Date(),
      },
    };
  }

  // ============================================================================
  // WALLET
  // ============================================================================

  if (endpoint.match(/^\/wallet$/) && method === 'GET') {
    return { status: 200, body: wrapResponse(MOCK_WALLET) };
  }

  if (endpoint.match(/^\/wallet\/summary$/) && method === 'GET') {
    return { status: 200, body: wrapResponse(MOCK_WALLET_SUMMARY) };
  }

  if (endpoint.match(/^\/wallet\/transactions$/) && method === 'GET') {
    return { status: 200, body: wrapResponse(MOCK_WALLET_TRANSACTIONS) };
  }

  if (endpoint.match(/^\/waiters\/[\w-]+\/wallet$/) && method === 'GET') {
    return { status: 200, body: wrapResponse(MOCK_WALLET_SUMMARY) };
  }

  // Return null for unhandled endpoints
  return null;
}

/**
 * Handle login request
 */
function handleLogin(credentials: {
  email: string;
  password: string;
}): MockResponse {
  let user: User | null = null;

  if (
    credentials.email === MOCK_CREDENTIALS.admin.email &&
    credentials.password === MOCK_CREDENTIALS.admin.password
  ) {
    user = MOCK_ADMIN;
  } else if (
    credentials.email === MOCK_CREDENTIALS.waiter.email &&
    credentials.password === MOCK_CREDENTIALS.waiter.password
  ) {
    user = MOCK_WAITER;
  } else if (
    credentials.email === MOCK_CREDENTIALS.stock.email &&
    credentials.password === MOCK_CREDENTIALS.stock.password
  ) {
    user = MOCK_STOCK_MANAGER;
  }

  if (user) {
    const response: AuthResponse = {
      user,
      accessToken: generateMockToken(user),
      refreshToken: 'mock-refresh-token',
      expiresIn: 3600,
    };
    return { status: 200, body: wrapResponse(response) };
  }

  return {
    status: 401,
    body: {
      success: false,
      code: 'INVALID_CREDENTIALS',
      message: 'Email ou mot de passe incorrect',
      timestamp: new Date(),
    },
  };
}
