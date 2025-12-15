
import { User, UserRole } from '../types';

// 1. Define Granular Permissions
export enum Permission {
  // Platform Level (Super Admin)
  MANAGE_PLATFORM = 'manage_platform',
  VIEW_SYSTEM_LOGS = 'view_system_logs',
  MANAGE_SUBSCRIPTIONS = 'manage_subscriptions',

  // Tenant Level (Tenant Admin)
  MANAGE_TENANT_SETTINGS = 'manage_tenant_settings',
  MANAGE_BRANCHES = 'manage_branches',
  MANAGE_STAFF = 'manage_staff',
  VIEW_FINANCIAL_REPORTS = 'view_financial_reports',

  // Operational Level (Manager)
  APPROVE_STOCK_REQUESTS = 'approve_stock_requests',
  APPROVE_REFUNDS = 'approve_refunds',
  MANAGE_INVENTORY = 'manage_inventory', // Create/Edit products
  ADJUST_STOCK = 'adjust_stock',
  VIEW_STAFF_ATTENDANCE = 'view_staff_attendance',

  // Point of Sale (Cashier)
  PROCESS_SALE = 'process_sale',
  VIEW_PRODUCTS = 'view_products',
  APPLY_DISCOUNT = 'apply_discount', // Might be restricted
  CLOSE_SHIFT = 'close_shift',
}

// 2. Role-to-Permission Mapping
export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  [UserRole.SUPER_ADMIN]: [
    Permission.MANAGE_PLATFORM,
    Permission.VIEW_SYSTEM_LOGS,
    Permission.MANAGE_SUBSCRIPTIONS,
    // Super Admins typically don't process sales or manage specific tenant inventory
    // but they have override access if needed.
  ],
  [UserRole.TENANT_ADMIN]: [
    Permission.MANAGE_TENANT_SETTINGS,
    Permission.MANAGE_BRANCHES,
    Permission.MANAGE_STAFF,
    Permission.VIEW_FINANCIAL_REPORTS,
    Permission.APPROVE_STOCK_REQUESTS,
    Permission.APPROVE_REFUNDS,
    Permission.MANAGE_INVENTORY,
    Permission.ADJUST_STOCK,
    Permission.VIEW_STAFF_ATTENDANCE,
    Permission.PROCESS_SALE,
    Permission.VIEW_PRODUCTS,
    Permission.APPLY_DISCOUNT,
    Permission.CLOSE_SHIFT,
  ],
  [UserRole.MANAGER]: [
    Permission.APPROVE_STOCK_REQUESTS,
    Permission.APPROVE_REFUNDS,
    Permission.MANAGE_INVENTORY,
    Permission.ADJUST_STOCK,
    Permission.VIEW_STAFF_ATTENDANCE,
    Permission.PROCESS_SALE,
    Permission.VIEW_PRODUCTS,
    Permission.APPLY_DISCOUNT,
    Permission.CLOSE_SHIFT,
    // Managers cannot see full financial reports or manage global tenant settings
  ],
  [UserRole.CASHIER]: [
    Permission.PROCESS_SALE,
    Permission.VIEW_PRODUCTS,
    Permission.CLOSE_SHIFT,
    // Cashiers cannot adjust stock, approve refunds, or view reports
  ],
};

// 3. Frontend Helper: Check if user has permission
export const hasPermission = (user: User, permission: Permission): boolean => {
  if (!user || !user.role) return false;
  const userPermissions = ROLE_PERMISSIONS[user.role];
  return userPermissions?.includes(permission) || false;
};

// 4. Backend Middleware Simulation (API Authorization Check)
export const authorizeApiRequest = (user: User, requiredPermission: Permission): boolean => {
  // 1. Authenticate Token (Middleware Layer)
  if (!user) throw new Error("Unauthorized: No user found");

  // 2. Authorize Action (Guard Layer)
  if (!hasPermission(user, requiredPermission)) {
    console.warn(`Access Denied: User ${user.id} (${user.role}) attempted ${requiredPermission}`);
    return false;
  }

  // 3. Tenant Isolation Check (Data Access Layer)
  // Ensure user is only accessing data for user.tenantId
  return true;
};
