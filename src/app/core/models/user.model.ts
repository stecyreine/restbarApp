/**
 * User roles in the application
 */
export type UserRole = 'waiter' | 'stock_manager' | 'admin';

/**
 * User entity
 */
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  restaurantId: string;
  avatarUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Login credentials
 */
export interface LoginCredentials {
  email: string;
  password: string;
}

/**
 * Authentication response from API
 */
export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

/**
 * Token payload (decoded JWT)
 */
export interface TokenPayload {
  sub: string;
  email: string;
  role: UserRole;
  restaurantId: string;
  iat: number;
  exp: number;
}

/**
 * Staff member for admin management
 */
export interface StaffMember extends User {
  isActive: boolean;
  hiredAt: Date;
}

/**
 * Create staff request
 */
export interface CreateStaffRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: UserRole;
}

/**
 * Update staff request
 */
export interface UpdateStaffRequest {
  firstName?: string;
  lastName?: string;
  role?: UserRole;
  isActive?: boolean;
}
