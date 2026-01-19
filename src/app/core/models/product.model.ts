/**
 * Product category
 */
export interface Category {
  id: string;
  name: string;
  description?: string;
  imageUrl?: string;
  icon?: string;
  order: number;
  sortOrder?: number;
  isActive: boolean;
  restaurantId: string;
  stockId?: string; // Associated stock (kitchen, bar, etc.)
  stockName?: string; // Stock name for display
}

/**
 * Product entity
 */
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl?: string;
  categoryId: string;
  category?: Category;
  stockId: string;
  available: boolean;
  preparationTime?: number; // in minutes
  allergens?: string[];
  isPopular: boolean;
  restaurantId: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Create product request
 */
export interface CreateProductRequest {
  name: string;
  description: string;
  price: number;
  imageUrl?: string;
  categoryId: string;
  stockId: string;
  preparationTime?: number;
  allergens?: string[];
}

/**
 * Update product request
 */
export interface UpdateProductRequest {
  name?: string;
  description?: string;
  price?: number;
  imageUrl?: string;
  categoryId?: string;
  stockId?: string;
  available?: boolean;
  preparationTime?: number;
  allergens?: string[];
  isPopular?: boolean;
}

/**
 * Product with stock info
 */
export interface ProductWithStock extends Product {
  stockName: string;
  stockQuantity: number;
}

/**
 * Create category request
 */
export interface CreateCategoryRequest {
  name: string;
  description?: string;
  imageUrl?: string;
  order: number;
  stockId?: string;
}

/**
 * Update category request
 */
export interface UpdateCategoryRequest {
  name?: string;
  description?: string;
  imageUrl?: string;
  order?: number;
  isActive?: boolean;
  stockId?: string;
}
