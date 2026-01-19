/**
 * Waiter wallet entity
 */
export interface Wallet {
  id: string;
  waiterId: string;
  balance: number;
  totalEarnings: number;
  currency: string;
  lastUpdated: Date;
}

/**
 * Wallet transaction type
 */
export type TransactionType =
  | 'tip'
  | 'collection'
  | 'withdrawal'
  | 'adjustment';

/**
 * Wallet transaction
 */
export interface WalletTransaction {
  id: string;
  walletId: string;
  type: TransactionType;
  amount: number;
  orderId?: string;
  tableNumber?: number;
  description?: string;
  createdAt: Date;
}

/**
 * Wallet summary (for waiter dashboard)
 */
export interface WalletSummary {
  todayEarnings: number;
  weekEarnings: number;
  monthEarnings: number;
  pendingCollections: number;
  recentTransactions: WalletTransaction[];
}

/**
 * Record tip request
 */
export interface RecordTipRequest {
  orderId: string;
  amount: number;
}

/**
 * Record collection request (cash from table)
 */
export interface RecordCollectionRequest {
  orderId: string;
  amount: number;
  paymentMethod: 'cash' | 'card';
}

/**
 * Withdrawal request
 */
export interface WithdrawalRequest {
  amount: number;
  notes?: string;
}
