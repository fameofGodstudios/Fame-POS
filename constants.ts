

import { Tenant, TenantType, User, UserRole, Product, Sale, Branch, Supplier, Notification, StockRequest, RefundRequest, Expense, Attendance, Customer, InventoryLevel, PurchaseOrder, StockTransfer, ProductVariant } from './types';

export const SAMPLE_TENANTS: Tenant[] = [
  {
    id: 'tenant_001',
    name: 'TechHaven Hardware',
    type: TenantType.HARDWARE,
    subscriptionPlan: 'Pro',
    currency: 'UGX',
    subscription: {
      planId: 'pro',
      status: 'active',
      startDate: '2023-01-01',
      currentPeriodEnd: '2024-01-01',
      paymentMethod: 'card',
      lastPaymentStatus: 'succeeded'
    },
    receiptConfig: {
      businessName: 'TechHaven Hardware',
      address: 'Plot 12, Kampala Road',
      phone: '+256 772 123 456',
      email: 'support@techhaven.com',
      footerMessage: 'Webale kujja!',
      showTaxId: true,
      taxId: 'TIN-100200300'
    }
  },
  {
    id: 'tenant_002',
    name: 'FreshDaily Market',
    type: TenantType.SUPERMARKET,
    subscriptionPlan: 'Enterprise',
    currency: 'UGX',
    subscription: {
      planId: 'enterprise',
      status: 'active',
      startDate: '2023-05-15',
      currentPeriodEnd: '2024-05-15',
      paymentMethod: 'manual',
      lastPaymentStatus: 'succeeded'
    }
  },
  {
    id: 'tenant_003',
    name: 'Urban Threads',
    type: TenantType.RETAIL,
    subscriptionPlan: 'Basic',
    currency: 'USD', // Keeping one international for testing
    subscription: {
      planId: 'basic',
      status: 'past_due',
      startDate: '2023-08-20',
      currentPeriodEnd: '2023-09-20',
      paymentMethod: 'card',
      lastPaymentStatus: 'failed'
    }
  }
];

export const MOCK_BRANCHES: Branch[] = [
  { id: 'b1', tenantId: 'tenant_001', name: 'Kampala HQ', location: 'Kampala Rd', phone: '0772-123456', managerId: 'user_001' },
  { id: 'b2', tenantId: 'tenant_001', name: 'Ntinda Branch', location: 'Ntinda Complex', phone: '0702-123456' },
  { id: 'b3', tenantId: 'tenant_002', name: 'Entebbe Outlet', location: 'Airport Rd', phone: '0752-123456' },
];

export const MOCK_SUPPLIERS: Supplier[] = [
  { id: 'sup1', tenantId: 'tenant_001', name: 'Global Tools Corp', contactPerson: 'Mike Ross', email: 'sales@globaltools.com', phone: '0772-999999', category: 'Tools' },
  { id: 'sup2', tenantId: 'tenant_001', name: 'ColorPaint Supplies', contactPerson: 'Jessica Day', email: 'orders@colorpaint.com', phone: '0772-888888', category: 'Paint' },
  { id: 'sup3', tenantId: 'tenant_002', name: 'Fresh Farms Ltd', contactPerson: 'Farmer Joe', email: 'joe@freshfarms.com', phone: '0772-777777', category: 'Produce' },
];

export const MOCK_NOTIFICATIONS: Notification[] = [
  { id: 'n1', tenantId: 'tenant_001', type: 'warning', message: 'Low stock alert: Power Drill 20V (5 remaining)', date: '2 hours ago', read: false },
  { id: 'n2', tenantId: 'tenant_001', type: 'info', message: 'Weekly sales report is ready for download', date: '5 hours ago', read: false },
  { id: 'n3', tenantId: 'tenant_001', type: 'success', message: 'New branch "Ntinda Branch" successfully registered', date: '1 day ago', read: true },
];

export const SAMPLE_USERS: User[] = [
  {
    id: 'user_000',
    tenantId: 'system',
    name: 'Alice System',
    email: 'admin@famepos.com',
    role: UserRole.SUPER_ADMIN
  },
  {
    id: 'user_001',
    tenantId: 'tenant_001',
    name: 'John Builder',
    email: 'john@techhaven.com',
    role: UserRole.TENANT_ADMIN
  },
  {
    id: 'user_002',
    tenantId: 'tenant_001',
    name: 'Sarah Clerk',
    email: 'sarah@techhaven.com',
    role: UserRole.CASHIER,
    branchId: 'b1'
  },
  {
    id: 'user_004',
    tenantId: 'tenant_001',
    name: 'Mike Manager',
    email: 'mike@techhaven.com',
    role: UserRole.MANAGER,
    branchId: 'b1' // Assigned to Branch 1
  },
  {
    id: 'user_003',
    tenantId: 'tenant_002',
    name: 'Maria Fresh',
    email: 'maria@freshdaily.com',
    role: UserRole.TENANT_ADMIN
  }
];

export const MOCK_CUSTOMERS: Customer[] = [
    { id: 'c1', tenantId: 'tenant_001', name: 'James Okello', phone: '0772-123456', email: 'james@example.com', loyaltyPoints: 120 },
    { id: 'c2', tenantId: 'tenant_001', name: 'Jane Namukasa', phone: '0702-567890', email: 'jane@example.com', loyaltyPoints: 450 },
    { id: 'c3', tenantId: 'tenant_001', name: 'Bob Construction', phone: '0752-901234', loyaltyPoints: 0 },
];

// Prices updated to approx UGX (1 USD = 3700 UGX)
export const MOCK_PRODUCTS: Product[] = [
  // Hardware Products (with Cost)
  { id: 'p1', tenantId: 'tenant_001', name: 'Power Drill 20V', category: 'Tools', price: 330000, cost: 240000, stock: 4, sku: 'HW-001', imageUrl: 'https://picsum.photos/200/200?random=1', supplierId: 'sup1', minStockLevel: 10 },
  { id: 'p2', tenantId: 'tenant_001', name: 'Hammer Claw', category: 'Tools', price: 45000, cost: 26000, stock: 50, sku: 'HW-002', imageUrl: 'https://picsum.photos/200/200?random=2', supplierId: 'sup1', minStockLevel: 5 },
  { id: 'p3', tenantId: 'tenant_001', name: 'Paint Gallon White', category: 'Paint', price: 129000, cost: 68000, stock: 20, sku: 'HW-003', imageUrl: 'https://picsum.photos/200/200?random=3', supplierId: 'sup2', minStockLevel: 8 },
  { id: 'p4', tenantId: 'tenant_001', name: 'Screwdriver Set', category: 'Tools', price: 74000, cost: 40000, stock: 30, sku: 'HW-004', imageUrl: 'https://picsum.photos/200/200?random=4', supplierId: 'sup1', minStockLevel: 5 },
  { id: 'p5', tenantId: 'tenant_001', name: 'Extension Cord 50ft', category: 'Electrical', price: 92000, cost: 53000, stock: 12, sku: 'HW-005', imageUrl: 'https://picsum.photos/200/200?random=5', supplierId: 'sup1', minStockLevel: 5 },
  
  // Supermarket Products
  { id: 'p6', tenantId: 'tenant_002', name: 'Organic Bananas (Kg)', category: 'Produce', price: 4500, cost: 2200, stock: 200, sku: 'SM-001', imageUrl: 'https://picsum.photos/200/200?random=6', supplierId: 'sup3', minStockLevel: 50 },
  { id: 'p7', tenantId: 'tenant_002', name: 'Fresh Milk (Ltr)', category: 'Dairy', price: 3000, cost: 2000, stock: 40, sku: 'SM-002', imageUrl: 'https://picsum.photos/200/200?random=7', supplierId: 'sup3', minStockLevel: 20 },
  { id: 'p8', tenantId: 'tenant_002', name: 'Sourdough Bread', category: 'Bakery', price: 8000, cost: 4500, stock: 15, sku: 'SM-003', imageUrl: 'https://picsum.photos/200/200?random=8', supplierId: 'sup3', minStockLevel: 10 },
];

export const MOCK_VARIANTS: ProductVariant[] = [
    { id: 'v1', productId: 'p3', name: 'White - Matte', sku: 'HW-003-M', priceModifier: 0 },
    { id: 'v2', productId: 'p3', name: 'White - Gloss', sku: 'HW-003-G', priceModifier: 15000 },
];

export const MOCK_INVENTORY_LEVELS: InventoryLevel[] = [
    { id: 'inv1', tenantId: 'tenant_001', branchId: 'b1', productId: 'p1', quantity: 2, minStockLevel: 5 },
    { id: 'inv2', tenantId: 'tenant_001', branchId: 'b2', productId: 'p1', quantity: 2, minStockLevel: 5 },
    { id: 'inv3', tenantId: 'tenant_001', branchId: 'b1', productId: 'p2', quantity: 30, minStockLevel: 10 },
    { id: 'inv4', tenantId: 'tenant_001', branchId: 'b2', productId: 'p2', quantity: 20, minStockLevel: 10 },
    { id: 'inv5', tenantId: 'tenant_001', branchId: 'b1', productId: 'p3', quantity: 15, minStockLevel: 8 },
];

export const MOCK_PURCHASE_ORDERS: PurchaseOrder[] = [
    { 
        id: 'PO-1001', 
        tenantId: 'tenant_001', 
        supplierId: 'sup1', 
        status: 'ordered', 
        totalCost: 5500000, 
        dateCreated: '2023-10-20', 
        items: [{ productId: 'p1', quantity: 20, cost: 275000 }] 
    },
    { 
        id: 'PO-1002', 
        tenantId: 'tenant_001', 
        supplierId: 'sup2', 
        status: 'received', 
        totalCost: 1800000, 
        dateCreated: '2023-10-15', 
        items: [{ productId: 'p3', quantity: 20, cost: 90000 }] 
    }
];

export const MOCK_TRANSFERS: StockTransfer[] = [
    {
        id: 'TR-500',
        tenantId: 'tenant_001', 
        fromBranchId: 'b1',
        toBranchId: 'b2',
        status: 'completed',
        dateCreated: '2023-10-22',
        items: [{ productId: 'p2', quantity: 10 }]
    },
    {
        id: 'TR-501',
        tenantId: 'tenant_001', 
        fromBranchId: 'b2',
        toBranchId: 'b1',
        status: 'in_transit',
        dateCreated: '2023-10-26',
        items: [{ productId: 'p4', quantity: 5 }]
    }
];

export const MOCK_SALES: Sale[] = [
  { id: 's1', tenantId: 'tenant_001', branchId: 'b1', total: 450000, date: '2023-10-24', items: 3, paymentMethod: 'Card' },
  { id: 's2', tenantId: 'tenant_001', branchId: 'b1', total: 160000, date: '2023-10-24', items: 2, paymentMethod: 'Cash' },
  { id: 's3', tenantId: 'tenant_001', branchId: 'b1', total: 3200000, date: '2023-10-23', items: 12, paymentMethod: 'Digital' },
  { id: 's4', tenantId: 'tenant_001', branchId: 'b1', total: 45000, date: '2023-10-23', items: 1, paymentMethod: 'Cash' },
  { id: 's5', tenantId: 'tenant_001', branchId: 'b1', total: 850000, date: '2023-10-22', items: 5, paymentMethod: 'Card' },
];

// Super Admin Mock Data

export const MOCK_ADMIN_LOGS = [
  { id: 1, action: 'TENANT_CREATED', user: 'admin@famepos.com', details: 'Created tenant Urban Threads', time: '2 mins ago', severity: 'info' },
  { id: 2, action: 'LOGIN_FAILED', user: 'unknown', details: 'Failed login attempt from IP 192.168.1.5', time: '15 mins ago', severity: 'warning' },
  { id: 3, action: 'BILLING_FAILED', user: 'system', details: 'Payment failed for tenant_002', time: '1 hour ago', severity: 'error' },
  { id: 4, action: 'SETTINGS_UPDATE', user: 'admin@famepos.com', details: 'Updated global email template', time: '3 hours ago', severity: 'info' },
  { id: 5, action: 'SYSTEM_BACKUP', user: 'system', details: 'Daily database backup completed', time: '5 hours ago', severity: 'info' },
];

export const MOCK_SUBSCRIPTION_PLANS = [
  { id: 'basic', name: 'Basic Starter', price: 100000, tenants: 124, features: ['1 Branch', '2 Users', 'Basic Support'] },
  { id: 'pro', name: 'Professional', price: 280000, tenants: 58, features: ['5 Branches', '10 Users', 'Priority Support', 'Analytics'] },
  { id: 'enterprise', name: 'Enterprise', price: 750000, tenants: 12, features: ['Unlimited Branches', 'Unlimited Users', 'Dedicated Mgr', 'API Access'] },
];

export const MOCK_INVOICES = [
  { id: 'INV-2024-001', tenant: 'TechHaven Hardware', amount: 280000, status: 'Paid', date: '2024-02-01' },
  { id: 'INV-2024-002', tenant: 'FreshDaily Market', amount: 750000, status: 'Paid', date: '2024-02-01' },
  { id: 'INV-2024-003', tenant: 'Urban Threads', amount: 100000, status: 'Failed', date: '2024-02-01' },
  { id: 'INV-2024-004', tenant: 'TechHaven Hardware', amount: 280000, status: 'Paid', date: '2024-01-01' },
];

// Manager Mock Data
export const MOCK_STOCK_REQUESTS: StockRequest[] = [
  { id: 'req_1', tenantId: 'tenant_001', branchId: 'b1', productId: 'p1', productName: 'Power Drill 20V', quantity: 20, status: 'pending', requestedBy: 'Sarah Clerk', date: '2023-10-25' },
  { id: 'req_2', tenantId: 'tenant_001', branchId: 'b1', productId: 'p3', productName: 'Paint Gallon White', quantity: 10, status: 'approved', requestedBy: 'Sarah Clerk', date: '2023-10-24' },
];

export const MOCK_REFUNDS: RefundRequest[] = [
  { id: 'ref_1', tenantId: 'tenant_001', branchId: 'b1', saleId: 's2', amount: 45000, reason: 'Defective item returned', status: 'pending', requestedBy: 'Sarah Clerk', date: '2023-10-25' },
  { id: 'ref_2', tenantId: 'tenant_001', branchId: 'b1', saleId: 's4', amount: 18000, reason: 'Customer changed mind', status: 'approved', requestedBy: 'Sarah Clerk', date: '2023-10-23' },
];

export const MOCK_EXPENSES: Expense[] = [
  { id: 'exp_1', tenantId: 'tenant_001', branchId: 'b1', category: 'Utilities', amount: 500000, description: 'October Internet Bill', date: '2023-10-01', recordedBy: 'Mike Manager' },
  { id: 'exp_2', tenantId: 'tenant_001', branchId: 'b1', category: 'Maintenance', amount: 150000, description: 'Fixing A/C Unit', date: '2023-10-15', recordedBy: 'Mike Manager' },
];

export const MOCK_ATTENDANCE: Attendance[] = [
  { id: 'att_1', tenantId: 'tenant_001', branchId: 'b1', userId: 'user_002', userName: 'Sarah Clerk', date: '2023-10-25', status: 'present', checkIn: '08:00 AM', checkOut: '05:00 PM' },
  { id: 'att_2', tenantId: 'tenant_001', branchId: 'b1', userId: 'user_002', userName: 'Sarah Clerk', date: '2023-10-26', status: 'late', checkIn: '08:45 AM', checkOut: '' },
  { id: 'att_3', tenantId: 'tenant_001', branchId: 'b1', userId: 'user_004', userName: 'Mike Manager', date: '2023-10-26', status: 'present', checkIn: '07:30 AM', checkOut: '' },
];

export const DEFAULT_CMS_CONTENT = {
  hero: {
    badge: "New: AI-Powered Inventory Analytics",
    headline: "The POS System that runs your shop for you",
    subheadline: "Manage inventory, sales, and staff across multiple branches in real-time. Designed specifically for hardware stores, supermarkets, and retail chains in East Africa.",
    ctaPrimary: "Start Free Trial",
    ctaSecondary: "Watch Demo",
    demoVideoLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" // Default placeholder
  },
  features: [
    { title: "Multi-Branch Management", desc: "Control all your store locations from a single dashboard. View real-time sales and transfer stock between branches instantly.", icon: "Layers" },
    { title: "Lightning Fast POS", desc: "Process transactions in seconds. Works with barcode scanners, receipt printers, and cash drawers. Supports offline mode.", icon: "Zap" },
    { title: "Works Offline", desc: "Internet down? No problem. Continue selling and the system will automatically sync when you're back online.", icon: "Globe" },
    { title: "Mobile Dashboard", desc: "Monitor your business from anywhere using your phone. Get push notifications for low stock or end-of-day reports.", icon: "Smartphone" },
    { title: "Enterprise Security", desc: "Role-based access control keeps your data safe. Set specific permissions for cashiers, managers, and admins.", icon: "ShieldCheck" },
    { title: "CRM & Loyalty", desc: "Build a loyal customer base. Track purchase history, offer discounts, and manage customer credit accounts.", icon: "Users" }
  ],
  whyUs: {
    imageUrl: "https://images.unsplash.com/photo-1556742049-0cfed4f7a07d?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80"
  },
  testimonials: [
    { quote: "Fame POS saved my hardware store. Inventory tracking used to be a nightmare, now it's automated. I can see what's happening in my shop even when I'm traveling.", author: "Mike Stevenson", role: "Owner, BuildIt Hardware" },
    { quote: "The ability to manage multiple fashion outlets from my phone is a game changer. The interface is so simple my staff learned it in 10 minutes.", author: "Sarah Jenkins", role: "CEO, Chic Boutique" },
    { quote: "Best support team I've ever dealt with. They helped us migrate 50,000 products in one day. The system is fast and reliable.", author: "David Chen", role: "Manager, Fresh Mart" }
  ],
  pricing: [
    { title: "Starter", price: "Free", period: "Forever", features: ["1 Branch", "1 User", "100 Products", "Community Support"], recommended: false },
    { title: "Professional", price: "USh 100,000", period: "/month", features: ["5 Branches", "5 Users", "Unlimited Products", "Advanced Analytics", "Email Support", "Inventory Alerts"], recommended: true },
    { title: "Enterprise", price: "USh 350,000", period: "/month", features: ["Unlimited Branches", "Unlimited Users", "Dedicated Manager", "API Access", "Custom Integrations", "Priority Phone Support"], recommended: false }
  ]
};