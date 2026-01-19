/**
 * Mock data for testing the application
 * This file provides realistic test data for all modules
 */

import {
  User,
  Restaurant,
  Table,
  Product,
  Category,
  Order,
  OrderItem,
  Stock,
  StockItem,
  Wallet,
  WalletTransaction,
  RestaurantStats,
  StockDashboardStats,
  StockOrder,
  LowStockAlert,
  OrderSummary,
  OrdersByStatus,
  WalletSummary,
  StaffMember,
  Bill,
} from '../models';

// ============================================================================
// RESTAURANT
// ============================================================================

export const MOCK_RESTAURANT: Restaurant = {
  id: 'rest-001',
  name: 'Le Petit Bistro',
  logoUrl: null,
  primaryColor: '#c4704f',
  address: '12 Rue de la Paix, 75002 Paris',
  phone: '+33 1 42 65 15 15',
  email: 'contact@lepetitbistro.fr',
  currency: 'EUR',
  timezone: 'Europe/Paris',
  isOpen: true,
  createdAt: new Date('2024-01-15'),
  updatedAt: new Date(),
};

export const MOCK_RESTAURANT_STATS: RestaurantStats = {
  totalOrdersToday: 47,
  totalRevenueToday: 1892.5,
  activeTablesCount: 8,
  pendingOrdersCount: 5,
  averageOrderValue: 40.27,
  topSellingProducts: [
    {
      productId: 'prod-001',
      productName: 'Burger Classic',
      quantity: 23,
      revenue: 345.0,
    },
    {
      productId: 'prod-003',
      productName: 'Côte de Bœuf',
      quantity: 12,
      revenue: 456.0,
    },
    {
      productId: 'prod-008',
      productName: 'Mojito',
      quantity: 31,
      revenue: 279.0,
    },
    {
      productId: 'prod-005',
      productName: 'Salade César',
      quantity: 18,
      revenue: 234.0,
    },
    {
      productId: 'prod-010',
      productName: 'Tiramisu',
      quantity: 15,
      revenue: 135.0,
    },
  ],
};

// ============================================================================
// USERS
// ============================================================================

export const MOCK_ADMIN: User = {
  id: 'user-001',
  email: 'admin@lepetitbistro.fr',
  firstName: 'Pierre',
  lastName: 'Dupont',
  role: 'admin',
  restaurantId: 'rest-001',
  avatarUrl: undefined,
  createdAt: new Date('2024-01-15'),
  updatedAt: new Date(),
};

export const MOCK_WAITER: User = {
  id: 'user-002',
  email: 'marie@lepetitbistro.fr',
  firstName: 'Marie',
  lastName: 'Martin',
  role: 'waiter',
  restaurantId: 'rest-001',
  avatarUrl: undefined,
  createdAt: new Date('2024-02-01'),
  updatedAt: new Date(),
};

export const MOCK_STOCK_MANAGER: User = {
  id: 'user-003',
  email: 'chef@lepetitbistro.fr',
  firstName: 'Jean',
  lastName: 'Bernard',
  role: 'stock_manager',
  restaurantId: 'rest-001',
  avatarUrl: undefined,
  createdAt: new Date('2024-02-01'),
  updatedAt: new Date(),
};

export const MOCK_STAFF: StaffMember[] = [
  {
    ...MOCK_ADMIN,
    isActive: true,
    hiredAt: new Date('2024-01-15'),
  },
  {
    ...MOCK_WAITER,
    isActive: true,
    hiredAt: new Date('2024-02-01'),
  },
  {
    id: 'user-004',
    email: 'lucas@lepetitbistro.fr',
    firstName: 'Lucas',
    lastName: 'Petit',
    role: 'waiter',
    restaurantId: 'rest-001',
    createdAt: new Date('2024-03-01'),
    updatedAt: new Date(),
    isActive: true,
    hiredAt: new Date('2024-03-01'),
  },
  {
    ...MOCK_STOCK_MANAGER,
    isActive: true,
    hiredAt: new Date('2024-02-01'),
  },
  {
    id: 'user-005',
    email: 'bar@lepetitbistro.fr',
    firstName: 'Sophie',
    lastName: 'Leroy',
    role: 'stock_manager',
    restaurantId: 'rest-001',
    createdAt: new Date('2024-03-15'),
    updatedAt: new Date(),
    isActive: true,
    hiredAt: new Date('2024-03-15'),
  },
];

// ============================================================================
// CATEGORIES
// ============================================================================

export const MOCK_CATEGORIES: Category[] = [
  {
    id: 'cat-001',
    name: 'Entrées',
    description: 'Nos entrées fraîches et savoureuses',
    order: 1,
    isActive: true,
    restaurantId: 'rest-001',
    stockId: 'stock-001',
    stockName: 'Cuisine',
  },
  {
    id: 'cat-002',
    name: 'Plats',
    description: 'Nos plats signature',
    order: 2,
    isActive: true,
    restaurantId: 'rest-001',
    stockId: 'stock-001',
    stockName: 'Cuisine',
  },
  {
    id: 'cat-003',
    name: 'Desserts',
    description: 'Pour terminer en douceur',
    order: 3,
    isActive: true,
    restaurantId: 'rest-001',
    stockId: 'stock-001',
    stockName: 'Cuisine',
  },
  {
    id: 'cat-004',
    name: 'Boissons',
    description: 'Cocktails, vins et boissons fraîches',
    order: 4,
    isActive: true,
    restaurantId: 'rest-001',
    stockId: 'stock-002',
    stockName: 'Bar',
  },
  {
    id: 'cat-005',
    name: 'Vins',
    description: 'Notre sélection de vins',
    order: 5,
    isActive: true,
    restaurantId: 'rest-001',
    stockId: 'stock-002',
    stockName: 'Bar',
  },
];

// ============================================================================
// PRODUCTS
// ============================================================================

export const MOCK_PRODUCTS: Product[] = [
  // Entrées
  {
    id: 'prod-001',
    name: "Soupe à l'oignon",
    description: 'Soupe traditionnelle gratinée au fromage',
    price: 8.5,
    categoryId: 'cat-001',
    category: MOCK_CATEGORIES[0],
    stockId: 'stock-001',
    available: true,
    preparationTime: 10,
    allergens: ['gluten', 'lactose'],
    isPopular: true,
    restaurantId: 'rest-001',
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
  {
    id: 'prod-002',
    name: 'Salade César',
    description: 'Laitue romaine, parmesan, croûtons, sauce césar maison',
    price: 13.0,
    categoryId: 'cat-001',
    category: MOCK_CATEGORIES[0],
    stockId: 'stock-001',
    available: true,
    preparationTime: 8,
    allergens: ['gluten', 'œufs', 'lactose'],
    isPopular: true,
    restaurantId: 'rest-001',
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
  {
    id: 'prod-003',
    name: 'Foie gras maison',
    description: 'Foie gras de canard, chutney de figues, brioche toastée',
    price: 18.0,
    categoryId: 'cat-001',
    category: MOCK_CATEGORIES[0],
    stockId: 'stock-001',
    available: true,
    preparationTime: 5,
    allergens: ['gluten'],
    isPopular: false,
    restaurantId: 'rest-001',
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
  // Plats
  {
    id: 'prod-004',
    name: 'Burger Classic',
    description:
      'Steak haché 180g, cheddar, bacon, oignons caramélisés, frites maison',
    price: 15.0,
    categoryId: 'cat-002',
    category: MOCK_CATEGORIES[1],
    stockId: 'stock-001',
    available: true,
    preparationTime: 15,
    allergens: ['gluten', 'lactose', 'œufs'],
    isPopular: true,
    restaurantId: 'rest-001',
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
  {
    id: 'prod-005',
    name: 'Côte de Bœuf 500g',
    description:
      "Côte de bœuf maturée, beurre maître d'hôtel, légumes de saison",
    price: 38.0,
    categoryId: 'cat-002',
    category: MOCK_CATEGORIES[1],
    stockId: 'stock-001',
    available: true,
    preparationTime: 25,
    allergens: ['lactose'],
    isPopular: true,
    restaurantId: 'rest-001',
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
  {
    id: 'prod-006',
    name: 'Risotto aux champignons',
    description: 'Risotto crémeux aux cèpes et champignons de Paris',
    price: 16.0,
    categoryId: 'cat-002',
    category: MOCK_CATEGORIES[1],
    stockId: 'stock-001',
    available: true,
    preparationTime: 20,
    allergens: ['lactose'],
    isPopular: false,
    restaurantId: 'rest-001',
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
  {
    id: 'prod-007',
    name: 'Pavé de saumon',
    description: 'Saumon grillé, écrasé de pommes de terre, sauce vierge',
    price: 22.0,
    categoryId: 'cat-002',
    category: MOCK_CATEGORIES[1],
    stockId: 'stock-001',
    available: true,
    preparationTime: 18,
    allergens: ['poisson'],
    isPopular: false,
    restaurantId: 'rest-001',
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
  // Desserts
  {
    id: 'prod-008',
    name: 'Tiramisu',
    description: 'Tiramisu traditionnel au mascarpone et café',
    price: 9.0,
    categoryId: 'cat-003',
    category: MOCK_CATEGORIES[2],
    stockId: 'stock-001',
    available: true,
    preparationTime: 0,
    allergens: ['œufs', 'lactose', 'gluten'],
    isPopular: true,
    restaurantId: 'rest-001',
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
  {
    id: 'prod-009',
    name: 'Crème brûlée',
    description: 'Crème brûlée à la vanille de Madagascar',
    price: 8.0,
    categoryId: 'cat-003',
    category: MOCK_CATEGORIES[2],
    stockId: 'stock-001',
    available: true,
    preparationTime: 0,
    allergens: ['œufs', 'lactose'],
    isPopular: true,
    restaurantId: 'rest-001',
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
  {
    id: 'prod-010',
    name: 'Fondant au chocolat',
    description: 'Fondant au chocolat noir, cœur coulant, glace vanille',
    price: 10.0,
    categoryId: 'cat-003',
    category: MOCK_CATEGORIES[2],
    stockId: 'stock-001',
    available: true,
    preparationTime: 12,
    allergens: ['œufs', 'lactose', 'gluten'],
    isPopular: true,
    restaurantId: 'rest-001',
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
  // Boissons
  {
    id: 'prod-011',
    name: 'Mojito',
    description: 'Rhum blanc, menthe fraîche, citron vert, eau gazeuse',
    price: 9.0,
    categoryId: 'cat-004',
    category: MOCK_CATEGORIES[3],
    stockId: 'stock-002',
    available: true,
    preparationTime: 3,
    isPopular: true,
    restaurantId: 'rest-001',
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
  {
    id: 'prod-012',
    name: 'Spritz Aperol',
    description: 'Aperol, prosecco, eau gazeuse, orange',
    price: 10.0,
    categoryId: 'cat-004',
    category: MOCK_CATEGORIES[3],
    stockId: 'stock-002',
    available: true,
    preparationTime: 2,
    isPopular: true,
    restaurantId: 'rest-001',
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
  {
    id: 'prod-013',
    name: 'Coca-Cola',
    description: 'Coca-Cola 33cl',
    price: 4.0,
    categoryId: 'cat-004',
    category: MOCK_CATEGORIES[3],
    stockId: 'stock-002',
    available: true,
    preparationTime: 0,
    isPopular: false,
    restaurantId: 'rest-001',
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
  {
    id: 'prod-014',
    name: 'Eau minérale 75cl',
    description: 'Eau minérale naturelle',
    price: 5.0,
    categoryId: 'cat-004',
    category: MOCK_CATEGORIES[3],
    stockId: 'stock-002',
    available: true,
    preparationTime: 0,
    isPopular: false,
    restaurantId: 'rest-001',
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
  // Vins
  {
    id: 'prod-015',
    name: 'Côtes du Rhône Rouge',
    description: 'Domaine de la Janasse, 2021',
    price: 28.0,
    categoryId: 'cat-005',
    category: MOCK_CATEGORIES[4],
    stockId: 'stock-002',
    available: true,
    preparationTime: 0,
    allergens: ['sulfites'],
    isPopular: true,
    restaurantId: 'rest-001',
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
  {
    id: 'prod-016',
    name: 'Chablis Blanc',
    description: 'Domaine William Fèvre, 2022',
    price: 35.0,
    categoryId: 'cat-005',
    category: MOCK_CATEGORIES[4],
    stockId: 'stock-002',
    available: true,
    preparationTime: 0,
    allergens: ['sulfites'],
    isPopular: false,
    restaurantId: 'rest-001',
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
];

// ============================================================================
// TABLES
// ============================================================================

export const MOCK_TABLES: Table[] = [
  {
    id: 'table-001',
    number: 1,
    name: 'Terrasse 1',
    capacity: 2,
    status: 'available',
    qrCodeUrl: '/qr/table-001',
    restaurantId: 'rest-001',
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
  {
    id: 'table-002',
    number: 2,
    name: 'Terrasse 2',
    capacity: 4,
    status: 'occupied',
    qrCodeUrl: '/qr/table-002',
    restaurantId: 'rest-001',
    currentOrderId: 'order-001',
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
  {
    id: 'table-003',
    number: 3,
    name: 'Intérieur 1',
    capacity: 4,
    status: 'occupied',
    qrCodeUrl: '/qr/table-003',
    restaurantId: 'rest-001',
    currentOrderId: 'order-002',
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
  {
    id: 'table-004',
    number: 4,
    name: 'Intérieur 2',
    capacity: 6,
    status: 'available',
    qrCodeUrl: '/qr/table-004',
    restaurantId: 'rest-001',
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
  {
    id: 'table-005',
    number: 5,
    name: 'Intérieur 3',
    capacity: 2,
    status: 'reserved',
    qrCodeUrl: '/qr/table-005',
    restaurantId: 'rest-001',
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
  {
    id: 'table-006',
    number: 6,
    name: 'Bar 1',
    capacity: 2,
    status: 'occupied',
    qrCodeUrl: '/qr/table-006',
    restaurantId: 'rest-001',
    currentOrderId: 'order-003',
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
  {
    id: 'table-007',
    number: 7,
    name: 'Salon privé',
    capacity: 8,
    status: 'available',
    qrCodeUrl: '/qr/table-007',
    restaurantId: 'rest-001',
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
  {
    id: 'table-008',
    number: 8,
    name: 'Terrasse 3',
    capacity: 4,
    status: 'occupied',
    qrCodeUrl: '/qr/table-008',
    restaurantId: 'rest-001',
    currentOrderId: 'order-004',
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
];

// ============================================================================
// STOCKS
// ============================================================================

export const MOCK_STOCKS: Stock[] = [
  {
    id: 'stock-001',
    name: 'Cuisine',
    type: 'kitchen',
    managerId: 'user-003',
    managerName: 'Jean Bernard',
    restaurantId: 'rest-001',
    productsCount: 10,
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
  {
    id: 'stock-002',
    name: 'Bar',
    type: 'bar',
    managerId: 'user-005',
    managerName: 'Sophie Leroy',
    restaurantId: 'rest-001',
    productsCount: 6,
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
];

export const MOCK_STOCK_ITEMS: StockItem[] = [
  // Cuisine (stock-001)
  {
    id: 'si-001',
    stockId: 'stock-001',
    productId: 'prod-004',
    productName: 'Burger Classic',
    quantity: 45,
    minQuantity: 20,
    unit: 'portions',
    lastRestocked: new Date('2024-01-14'),
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
  {
    id: 'si-002',
    stockId: 'stock-001',
    productId: 'prod-005',
    productName: 'Côte de Bœuf 500g',
    quantity: 8,
    minQuantity: 10,
    unit: 'pièces',
    lastRestocked: new Date('2024-01-13'),
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
  {
    id: 'si-004',
    stockId: 'stock-001',
    productId: 'prod-001',
    productName: "Soupe à l'oignon",
    quantity: 25,
    minQuantity: 10,
    unit: 'portions',
    lastRestocked: new Date('2024-01-15'),
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
  {
    id: 'si-005',
    stockId: 'stock-001',
    productId: 'prod-002',
    productName: 'Salade César',
    quantity: 30,
    minQuantity: 15,
    unit: 'portions',
    lastRestocked: new Date('2024-01-15'),
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
  {
    id: 'si-006',
    stockId: 'stock-001',
    productId: 'prod-006',
    productName: 'Risotto aux champignons',
    quantity: 18,
    minQuantity: 10,
    unit: 'portions',
    lastRestocked: new Date('2024-01-14'),
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
  {
    id: 'si-007',
    stockId: 'stock-001',
    productId: 'prod-007',
    productName: 'Pavé de saumon',
    quantity: 12,
    minQuantity: 8,
    unit: 'pièces',
    lastRestocked: new Date('2024-01-14'),
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
  {
    id: 'si-008',
    stockId: 'stock-001',
    productId: 'prod-008',
    productName: 'Tiramisu',
    quantity: 15,
    minQuantity: 10,
    unit: 'portions',
    lastRestocked: new Date('2024-01-15'),
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
  {
    id: 'si-009',
    stockId: 'stock-001',
    productId: 'prod-009',
    productName: 'Crème brûlée',
    quantity: 20,
    minQuantity: 10,
    unit: 'portions',
    lastRestocked: new Date('2024-01-15'),
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
  {
    id: 'si-010',
    stockId: 'stock-001',
    productId: 'prod-010',
    productName: 'Fondant au chocolat',
    quantity: 14,
    minQuantity: 10,
    unit: 'portions',
    lastRestocked: new Date('2024-01-15'),
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
  // Bar (stock-002)
  {
    id: 'si-003',
    stockId: 'stock-002',
    productId: 'prod-011',
    productName: 'Rhum blanc (Mojito)',
    quantity: 3,
    minQuantity: 5,
    unit: 'bouteilles',
    lastRestocked: new Date('2024-01-10'),
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
  {
    id: 'si-011',
    stockId: 'stock-002',
    productId: 'prod-012',
    productName: 'Aperol (Spritz)',
    quantity: 6,
    minQuantity: 4,
    unit: 'bouteilles',
    lastRestocked: new Date('2024-01-12'),
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
  {
    id: 'si-012',
    stockId: 'stock-002',
    productId: 'prod-013',
    productName: 'Coca-Cola',
    quantity: 48,
    minQuantity: 24,
    unit: 'canettes',
    lastRestocked: new Date('2024-01-14'),
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
  {
    id: 'si-013',
    stockId: 'stock-002',
    productId: 'prod-015',
    productName: 'Côtes du Rhône Rouge',
    quantity: 8,
    minQuantity: 6,
    unit: 'bouteilles',
    lastRestocked: new Date('2024-01-13'),
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
  {
    id: 'si-014',
    stockId: 'stock-002',
    productId: 'prod-016',
    productName: 'Chablis Blanc',
    quantity: 5,
    minQuantity: 4,
    unit: 'bouteilles',
    lastRestocked: new Date('2024-01-13'),
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date(),
  },
];

export const MOCK_LOW_STOCK_ALERTS: LowStockAlert[] = [
  {
    stockItemId: 'si-002',
    productId: 'prod-005',
    productName: 'Côte de Bœuf 500g',
    currentQuantity: 8,
    minQuantity: 10,
    stockName: 'Cuisine',
  },
  {
    stockItemId: 'si-003',
    productId: 'prod-011',
    productName: 'Rhum blanc (Mojito)',
    currentQuantity: 3,
    minQuantity: 5,
    stockName: 'Bar',
  },
];

export const MOCK_STOCK_DASHBOARD_STATS: StockDashboardStats = {
  pendingItemsCount: 5,
  preparingItemsCount: 3,
  readyItemsCount: 2,
  lowStockAlertsCount: 2,
};

// ============================================================================
// ORDERS
// ============================================================================

const now = new Date();
const tenMinutesAgo = new Date(now.getTime() - 10 * 60 * 1000);
const twentyMinutesAgo = new Date(now.getTime() - 20 * 60 * 1000);
const thirtyMinutesAgo = new Date(now.getTime() - 30 * 60 * 1000);
const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);

export const MOCK_ORDER_ITEMS: OrderItem[] = [
  // Order 1 items
  {
    id: 'item-001',
    orderId: 'order-001',
    productId: 'prod-004',
    productName: 'Burger Classic',
    productPrice: 15.0,
    quantity: 2,
    status: 'preparing',
    stockId: 'stock-001',
    createdAt: twentyMinutesAgo,
    updatedAt: new Date(),
  },
  {
    id: 'item-002',
    orderId: 'order-001',
    productId: 'prod-002',
    productName: 'Salade César',
    productPrice: 13.0,
    quantity: 1,
    status: 'ready',
    stockId: 'stock-001',
    createdAt: twentyMinutesAgo,
    updatedAt: new Date(),
  },
  {
    id: 'item-003',
    orderId: 'order-001',
    productId: 'prod-011',
    productName: 'Mojito',
    productPrice: 9.0,
    quantity: 2,
    status: 'served',
    stockId: 'stock-002',
    createdAt: twentyMinutesAgo,
    updatedAt: new Date(),
  },
  // Order 2 items
  {
    id: 'item-004',
    orderId: 'order-002',
    productId: 'prod-005',
    productName: 'Côte de Bœuf 500g',
    productPrice: 38.0,
    quantity: 1,
    status: 'pending',
    stockId: 'stock-001',
    createdAt: tenMinutesAgo,
    updatedAt: new Date(),
  },
  {
    id: 'item-005',
    orderId: 'order-002',
    productId: 'prod-015',
    productName: 'Côtes du Rhône Rouge',
    productPrice: 28.0,
    quantity: 1,
    status: 'served',
    stockId: 'stock-002',
    createdAt: tenMinutesAgo,
    updatedAt: new Date(),
  },
  // Order 3 items
  {
    id: 'item-006',
    orderId: 'order-003',
    productId: 'prod-012',
    productName: 'Spritz Aperol',
    productPrice: 10.0,
    quantity: 2,
    status: 'served',
    stockId: 'stock-002',
    createdAt: thirtyMinutesAgo,
    updatedAt: new Date(),
  },
  {
    id: 'item-007',
    orderId: 'order-003',
    productId: 'prod-008',
    productName: 'Tiramisu',
    productPrice: 9.0,
    quantity: 2,
    notes: 'Sans cacao sur le dessus',
    status: 'preparing',
    stockId: 'stock-001',
    createdAt: tenMinutesAgo,
    updatedAt: new Date(),
  },
  // Order 4 items
  {
    id: 'item-008',
    orderId: 'order-004',
    productId: 'prod-001',
    productName: "Soupe à l'oignon",
    productPrice: 8.5,
    quantity: 2,
    status: 'pending',
    stockId: 'stock-001',
    createdAt: now,
    updatedAt: new Date(),
  },
  {
    id: 'item-009',
    orderId: 'order-004',
    productId: 'prod-006',
    productName: 'Risotto aux champignons',
    productPrice: 16.0,
    quantity: 2,
    status: 'pending',
    stockId: 'stock-001',
    createdAt: now,
    updatedAt: new Date(),
  },
];

export const MOCK_ORDERS: Order[] = [
  {
    id: 'order-001',
    tableId: 'table-002',
    tableNumber: 2,
    items: MOCK_ORDER_ITEMS.filter((item) => item.orderId === 'order-001'),
    status: 'preparing',
    paymentStatus: 'pending',
    subtotal: 61.0,
    tax: 6.1,
    total: 67.1,
    waiterId: 'user-002',
    waiterName: 'Marie Martin',
    restaurantId: 'rest-001',
    createdAt: twentyMinutesAgo,
    updatedAt: new Date(),
  },
  {
    id: 'order-002',
    tableId: 'table-003',
    tableNumber: 3,
    items: MOCK_ORDER_ITEMS.filter((item) => item.orderId === 'order-002'),
    status: 'pending',
    paymentStatus: 'pending',
    subtotal: 66.0,
    tax: 6.6,
    total: 72.6,
    waiterId: 'user-002',
    waiterName: 'Marie Martin',
    restaurantId: 'rest-001',
    createdAt: tenMinutesAgo,
    updatedAt: new Date(),
  },
  {
    id: 'order-003',
    tableId: 'table-006',
    tableNumber: 6,
    items: MOCK_ORDER_ITEMS.filter((item) => item.orderId === 'order-003'),
    status: 'preparing',
    paymentStatus: 'pending',
    subtotal: 38.0,
    tax: 3.8,
    total: 41.8,
    waiterId: 'user-004',
    waiterName: 'Lucas Petit',
    restaurantId: 'rest-001',
    createdAt: thirtyMinutesAgo,
    updatedAt: new Date(),
  },
  {
    id: 'order-004',
    tableId: 'table-008',
    tableNumber: 8,
    items: MOCK_ORDER_ITEMS.filter((item) => item.orderId === 'order-004'),
    status: 'pending',
    paymentStatus: 'pending',
    subtotal: 49.0,
    tax: 4.9,
    total: 53.9,
    restaurantId: 'rest-001',
    createdAt: now,
    updatedAt: new Date(),
  },
  // Past orders (served/paid)
  {
    id: 'order-005',
    tableId: 'table-001',
    tableNumber: 1,
    items: [],
    status: 'served',
    paymentStatus: 'paid',
    paymentMethod: 'card',
    subtotal: 45.0,
    tax: 4.5,
    total: 49.5,
    waiterId: 'user-002',
    waiterName: 'Marie Martin',
    restaurantId: 'rest-001',
    createdAt: oneHourAgo,
    updatedAt: new Date(),
  },
];

export const MOCK_ORDER_SUMMARIES: OrderSummary[] = MOCK_ORDERS.map(
  (order) => ({
    id: order.id,
    tableNumber: order.tableNumber,
    itemsCount: order.items.length,
    total: order.total,
    status: order.status,
    paymentStatus: order.paymentStatus,
    createdAt: order.createdAt,
  }),
);

export const MOCK_ORDERS_BY_STATUS: OrdersByStatus = {
  pending: MOCK_ORDER_SUMMARIES.filter((o) => o.status === 'pending'),
  preparing: MOCK_ORDER_SUMMARIES.filter((o) => o.status === 'preparing'),
  ready: MOCK_ORDER_SUMMARIES.filter((o) => o.status === 'ready'),
  served: MOCK_ORDER_SUMMARIES.filter((o) => o.status === 'served'),
};

export const MOCK_STOCK_ORDERS: StockOrder[] = [
  // Pending orders (5)
  {
    orderId: 'order-002',
    orderItemId: 'item-004',
    tableNumber: 3,
    productName: 'Côte de Bœuf 500g',
    quantity: 1,
    status: 'pending',
    createdAt: tenMinutesAgo,
  },
  {
    orderId: 'order-004',
    orderItemId: 'item-008',
    tableNumber: 8,
    productName: "Soupe à l'oignon",
    quantity: 2,
    status: 'pending',
    createdAt: now,
  },
  {
    orderId: 'order-004',
    orderItemId: 'item-009',
    tableNumber: 8,
    productName: 'Risotto aux champignons',
    quantity: 2,
    status: 'pending',
    createdAt: now,
  },
  {
    orderId: 'order-006',
    orderItemId: 'item-010',
    tableNumber: 4,
    productName: 'Pavé de saumon',
    quantity: 1,
    status: 'pending',
    createdAt: now,
  },
  {
    orderId: 'order-006',
    orderItemId: 'item-011',
    tableNumber: 4,
    productName: 'Crème brûlée',
    quantity: 2,
    status: 'pending',
    createdAt: now,
  },
  // Preparing orders (3)
  {
    orderId: 'order-001',
    orderItemId: 'item-001',
    tableNumber: 2,
    productName: 'Burger Classic',
    quantity: 2,
    status: 'preparing',
    createdAt: twentyMinutesAgo,
  },
  {
    orderId: 'order-003',
    orderItemId: 'item-007',
    tableNumber: 6,
    productName: 'Tiramisu',
    quantity: 2,
    notes: 'Sans cacao sur le dessus',
    status: 'preparing',
    createdAt: tenMinutesAgo,
  },
  {
    orderId: 'order-001',
    orderItemId: 'item-012',
    tableNumber: 2,
    productName: 'Foie gras maison',
    quantity: 1,
    status: 'preparing',
    createdAt: twentyMinutesAgo,
  },
  // Ready orders (2)
  {
    orderId: 'order-001',
    orderItemId: 'item-002',
    tableNumber: 2,
    productName: 'Salade César',
    quantity: 1,
    status: 'ready',
    createdAt: twentyMinutesAgo,
  },
  {
    orderId: 'order-003',
    orderItemId: 'item-013',
    tableNumber: 6,
    productName: 'Fondant au chocolat',
    quantity: 1,
    status: 'ready',
    createdAt: thirtyMinutesAgo,
  },
];

// ============================================================================
// WALLET
// ============================================================================

export const MOCK_WALLET: Wallet = {
  id: 'wallet-001',
  waiterId: 'user-002',
  balance: 245.5,
  totalEarnings: 1892.0,
  currency: 'EUR',
  lastUpdated: new Date(),
};

export const MOCK_WALLET_TRANSACTIONS: WalletTransaction[] = [
  {
    id: 'tx-001',
    walletId: 'wallet-001',
    type: 'tip',
    amount: 10.0,
    orderId: 'order-005',
    tableNumber: 1,
    description: 'Pourboire table 1',
    createdAt: oneHourAgo,
  },
  {
    id: 'tx-002',
    walletId: 'wallet-001',
    type: 'collection',
    amount: 49.5,
    orderId: 'order-005',
    tableNumber: 1,
    description: 'Encaissement table 1',
    createdAt: oneHourAgo,
  },
  {
    id: 'tx-003',
    walletId: 'wallet-001',
    type: 'tip',
    amount: 15.0,
    tableNumber: 4,
    description: 'Pourboire table 4',
    createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000),
  },
  {
    id: 'tx-004',
    walletId: 'wallet-001',
    type: 'withdrawal',
    amount: -100.0,
    description: 'Retrait espèces',
    createdAt: new Date(now.getTime() - 24 * 60 * 60 * 1000),
  },
];

export const MOCK_WALLET_SUMMARY: WalletSummary = {
  todayEarnings: 74.5,
  weekEarnings: 345.0,
  monthEarnings: 1245.5,
  pendingCollections: 2,
  recentTransactions: MOCK_WALLET_TRANSACTIONS.slice(0, 5),
};

// ============================================================================
// BILL (Client addition)
// ============================================================================

export function generateMockBill(tableId: string): Bill {
  const table = MOCK_TABLES.find((t) => t.id === tableId);
  const order = MOCK_ORDERS.find((o) => o.tableId === tableId);

  if (!order || !table) {
    // Default bill for testing
    return {
      orderId: 'order-001',
      tableNumber: 1,
      items: MOCK_ORDER_ITEMS.slice(0, 3),
      subtotal: 56.5,
      tax: 5.65,
      total: 62.15,
      restaurantName: MOCK_RESTAURANT.name,
      restaurantAddress: MOCK_RESTAURANT.address,
      generatedAt: new Date(),
    };
  }

  return {
    orderId: order.id,
    tableNumber: table.number,
    items: order.items,
    subtotal: order.subtotal,
    tax: order.tax,
    total: order.total,
    restaurantName: MOCK_RESTAURANT.name,
    restaurantAddress: MOCK_RESTAURANT.address,
    generatedAt: new Date(),
  };
}

// ============================================================================
// AUTH TOKENS (Mock JWT)
// ============================================================================

/**
 * Generate a mock JWT token (not a real secure token)
 * In a real app, tokens come from the backend
 */
export function generateMockToken(user: User): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(
    JSON.stringify({
      sub: user.id,
      email: user.email,
      role: user.role,
      restaurantId: user.restaurantId,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 3600, // 1 hour
    }),
  );
  const signature = btoa('mock-signature');
  return `${header}.${payload}.${signature}`;
}

/**
 * Mock credentials for testing
 */
export const MOCK_CREDENTIALS = {
  admin: { email: 'admin@lepetitbistro.fr', password: 'admin123' },
  waiter: { email: 'marie@lepetitbistro.fr', password: 'waiter123' },
  stock: { email: 'chef@lepetitbistro.fr', password: 'stock123' },
};
