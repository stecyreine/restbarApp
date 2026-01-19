/**
 * Restaurant entity
 */
export interface Restaurant {
  id: string;
  name: string;
  logoUrl: string | null;
  primaryColor: string;
  address?: string;
  phone?: string;
  email?: string;
  currency: string;
  timezone: string;
  isOpen: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Restaurant settings update request
 */
export interface UpdateRestaurantRequest {
  name?: string;
  logoUrl?: string | null;
  primaryColor?: string;
  address?: string;
  phone?: string;
  email?: string;
  currency?: string;
  timezone?: string;
  isOpen?: boolean;
}

/**
 * Restaurant statistics
 */
export interface RestaurantStats {
  totalOrdersToday: number;
  totalRevenueToday: number;
  activeTablesCount: number;
  pendingOrdersCount: number;
  averageOrderValue: number;
  topSellingProducts: ProductStat[];
}

/**
 * Product statistics
 */
export interface ProductStat {
  productId: string;
  productName: string;
  quantity: number;
  revenue: number;
}

/**
 * Daily statistics
 */
export interface DailyStats {
  date: string;
  ordersCount: number;
  revenue: number;
  averageOrderValue: number;
}

/**
 * Restaurant opening hours
 */
export interface OpeningHours {
  dayOfWeek: number; // 0 = Sunday, 6 = Saturday
  openTime: string; // HH:mm format
  closeTime: string; // HH:mm format
  isClosed: boolean;
}
