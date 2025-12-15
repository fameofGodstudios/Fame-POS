
// Enums for strongly typed roles and tenant types
export enum UserRole {
  SUPER_ADMIN = 'Super Admin',
  TENANT_ADMIN = 'Tenant Admin',
  MANAGER = 'Manager',
  CASHIER = 'Cashier'
}

export enum TenantType {
  HARDWARE = 'Hardware Store',
  RETAIL = 'Fashion Retail',
  SUPERMARKET = 'Supermarket',
  SYSTEM = 'System Control'
}

export type SubscriptionStatus = 'active' | 'trial' | 'past_due' | 'cancelled';

export interface SubscriptionDetails {
  planId: 'basic' | 'pro' | 'enterprise';
  status: SubscriptionStatus;
  startDate: string;
  currentPeriodEnd: string; // Renewal date
  trialEndsAt?: string;
  paymentMethod?: 'card' | 'mobile_money' | 'manual';
  lastPaymentStatus?: 'succeeded' | 'failed';
}

// Domain Interfaces
export interface ReceiptConfig {
  businessName: string;
  address: string;
  phone: string;
  email: string;
  footerMessage: string;
  logoUrl?: string;
  showTaxId: boolean;
  taxId?: string;
}

export interface Tenant {
  id: string;
  name: string;
  type: TenantType;
  subscriptionPlan: 'Basic' | 'Pro' | 'Enterprise';
  subscription: SubscriptionDetails; // Added full subscription object
  logoUrl?: string;
  currency: string;
  receiptConfig?: ReceiptConfig;
}

export interface Branch {
  id: string;
  tenantId: string;
  name: string;
  location: string;
  managerId?: string;
  phone: string;
  status?: 'active' | 'inactive';
}

export interface Supplier {
  id: string;
  tenantId: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  category: string;
}

export interface Notification {
  id: string;
  tenantId: string;
  type: 'info' | 'warning' | 'success' | 'error';
  message: string;
  date: string;
  read: boolean;
}

export interface User {
  id: string;
  tenantId: string;
  name: string;
  email: string;
  role: UserRole;
  branchId?: string;
}

export interface Customer {
  id: string;
  tenantId: string;
  name: string;
  phone: string;
  email?: string;
  loyaltyPoints: number;
}

export interface ProductVariant {
  id: string;
  productId: string;
  name: string; // e.g. "Size: L, Color: Red"
  sku: string;
  priceModifier?: number;
}

export interface Product {
  id: string;
  tenantId: string;
  name: string;
  category: string;
  price: number;
  cost?: number; // Added for P&L calculations
  stock: number; // Global or default stock (for simple views)
  sku: string;
  imageUrl?: string;
  supplierId?: string;
  minStockLevel?: number; // For alerts
  hasVariants?: boolean;
}

// Detailed Inventory Tracking per Branch
export interface InventoryLevel {
  id: string;
  tenantId: string;
  branchId: string;
  productId: string;
  variantId?: string;
  quantity: number;
  minStockLevel: number;
  lastRestocked?: string;
}

export interface PurchaseOrder {
  id: string;
  tenantId: string;
  supplierId: string;
  status: 'draft' | 'ordered' | 'received' | 'cancelled';
  totalCost: number;
  dateCreated: string;
  expectedDelivery?: string;
  notes?: string; // Added field
  items: { productId: string; quantity: number; cost: number }[];
}

export interface StockTransfer {
  id: string;
  tenantId: string;
  fromBranchId: string;
  toBranchId: string;
  status: 'pending' | 'in_transit' | 'completed' | 'rejected';
  dateCreated: string;
  items: { productId: string; quantity: number }[];
}

export interface StockAdjustment {
  id: string;
  tenantId: string;
  branchId: string;
  productId: string;
  reason: 'damage' | 'theft' | 'audit_correction' | 'promotion';
  quantity: number; // positive or negative
  date: string;
}

export interface CartItem extends Product {
  quantity: number;
  discount?: number;
  discountType?: 'percent' | 'amount';
  isDiscountOpen?: boolean;
}

export interface Sale {
  id: string;
  tenantId: string;
  branchId: string;
  customerId?: string;
  total: number;
  date: string;
  items: number;
  paymentMethod: 'Cash' | 'Card' | 'Digital';
}

export interface Shift {
  id: string;
  userId: string;
  tenantId: string;
  branchId: string;
  startTime: string;
  endTime?: string;
  startCash: number;
  endCash?: number;
  expectedCash?: number;
  status: 'open' | 'closed';
  totalSales: number;
  cashSales: number;
  cardSales: number;
  digitalSales: number;
}

// Manager Specific Types
export interface StockRequest {
  id: string;
  tenantId: string;
  branchId: string;
  productId: string;
  productName: string;
  quantity: number;
  status: 'pending' | 'approved' | 'rejected';
  requestedBy: string;
  date: string;
}

export interface RefundRequest {
  id: string;
  tenantId: string;
  branchId: string;
  saleId: string;
  amount: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedBy: string;
  date: string;
}

export interface Expense {
  id: string;
  tenantId: string;
  branchId: string;
  category: string;
  amount: number;
  description: string;
  date: string;
  recordedBy: string;
}

export interface Attendance {
  id: string;
  tenantId: string;
  branchId: string;
  userId: string;
  userName: string;
  date: string;
  status: 'present' | 'absent' | 'late';
  checkIn: string;
  checkOut?: string;
}